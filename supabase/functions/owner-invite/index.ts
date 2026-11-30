import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const allowedRoles = new Set(["owner", "manager", "kitchen_staff", "resident"]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  const token = req.headers.get("Authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return new Response("Unauthorized", { status: 401, headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const appUrl = Deno.env.get("MESSMATE_APP_URL");
  if (!appUrl) {
    console.error("[owner-invite] MESSMATE_APP_URL is not configured");
    return new Response("Invitation service configuration error: MESSMATE_APP_URL is missing", { status: 503, headers: corsHeaders });
  }
  if (!supabaseUrl || !serviceKey || !anonKey) {
    console.error("[owner-invite] Required Supabase server configuration is missing");
    return new Response("Invitation service is not configured", { status: 503, headers: corsHeaders });
  }

  let appOrigin: string;
  try {
    const configuredUrl = new URL(appUrl);
    if (configuredUrl.protocol !== "https:" || configuredUrl.username || configuredUrl.password || configuredUrl.hostname === "localhost" || configuredUrl.hostname === "127.0.0.1") {
      throw new Error("MESSMATE_APP_URL must be a public HTTPS application URL");
    }
    appOrigin = configuredUrl.origin;
  } catch {
    console.error("[owner-invite] MESSMATE_APP_URL is invalid");
    return new Response("Invitation service configuration error: MESSMATE_APP_URL must be a valid public HTTPS URL", { status: 503, headers: corsHeaders });
  }

  let auditId: string | null = null;
  let admin: ReturnType<typeof createClient> | null = null;
  const finishAudit = async (status: "sent" | "failed") => {
    if (!auditId || !admin) return;
    const { error } = await admin.from("hostel_invite_audit").update({ status }).eq("id", auditId);
    if (error) console.error("[owner-invite] Audit status update failed", { auditId, message: error.message });
  };

  try {
    admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return new Response("Unauthorized", { status: 401, headers: corsHeaders });

    const payload = await req.json();
    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    const role = typeof payload.role === "string" ? payload.role : "";
    const hostelId = typeof payload.hostelId === "string" ? payload.hostelId : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !allowedRoles.has(role) || !uuidPattern.test(hostelId)) {
      return new Response("Invalid invitation details", { status: 400, headers: corsHeaders });
    }

    const { data: ownerMembership, error: ownerError } = await admin
      .from("hostel_memberships")
      .select("id")
      .eq("hostel_id", hostelId)
      .eq("user_id", authData.user.id)
      .eq("role", "owner")
      .eq("status", "active")
      .maybeSingle();
    if (ownerError || !ownerMembership) return new Response("Only an active hostel owner may invite members", { status: 403, headers: corsHeaders });

    const { data: claimedAuditId, error: rateLimitError } = await admin.rpc("claim_hostel_invite_slot", {
      p_hostel_id: hostelId,
      p_inviter_user_id: authData.user.id,
      p_invitee_email: email,
      p_assigned_role: role,
    });
    if (rateLimitError) {
      console.error("[owner-invite] Could not claim invitation rate limit", { message: rateLimitError.message });
      return new Response("Invitation service is not ready", { status: 503, headers: corsHeaders });
    }
    if (!claimedAuditId) return new Response("Invitation limit reached; try again later", { status: 429, headers: corsHeaders });
    auditId = claimedAuditId;

    let existingUser: { id: string; email?: string } | null = null;
    for (let page = 1; ; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) {
        await finishAudit("failed");
        console.error("[owner-invite] Existing account lookup failed", { message: error.message });
        return new Response("Could not verify the invited account", { status: 500, headers: corsHeaders });
      }
      existingUser = data.users.find((item) => item.email?.toLowerCase() === email) ?? null;
      if (existingUser || data.users.length < 1000) break;
    }

    let userId: string;
    let redirectTo = new URL("/auth/callback", appOrigin);
    redirectTo.searchParams.set("hostel", hostelId);

    if (existingUser) {
      userId = existingUser.id;
      const { data: membership, error } = await admin
        .from("hostel_memberships")
        .select("id,status")
        .eq("hostel_id", hostelId)
        .eq("user_id", userId)
        .maybeSingle();
      if (error || membership) {
        await finishAudit("failed");
        return new Response(membership ? "This account already has a membership or pending invitation for this hostel" : "Could not verify existing membership", { status: membership ? 409 : 500, headers: corsHeaders });
      }

      redirectTo.searchParams.set("mode", "accept");
      const { error: insertError } = await admin.from("hostel_memberships").insert({
        hostel_id: hostelId,
        user_id: userId,
        role,
        status: "invited",
      });
      if (insertError) {
        await finishAudit("failed");
        console.error("[owner-invite] Pending membership insert failed", { auditId, message: insertError.message });
        return new Response("Could not create the pending hostel invitation", { status: 500, headers: corsHeaders });
      }

      const publicClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const { error: emailError } = await publicClient.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: redirectTo.href },
      });
      if (emailError) {
        const { error: rollbackError } = await admin.from("hostel_memberships").delete().eq("hostel_id", hostelId).eq("user_id", userId).eq("status", "invited");
        await finishAudit("failed");
        if (rollbackError) console.error("[owner-invite] Pending membership rollback failed", { auditId, message: rollbackError.message });
        console.error("[owner-invite] Existing-user sign-in link failed", { auditId, message: emailError.message });
        return new Response("Could not send the existing user's secure sign-in link", { status: 400, headers: corsHeaders });
      }
    } else {
      redirectTo.searchParams.set("mode", "setup");
      const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: redirectTo.href });
      if (error || !data.user) {
        await finishAudit("failed");
        console.error("[owner-invite] Auth invite failed", { auditId, message: error?.message });
        return new Response("Could not send invitation", { status: 400, headers: corsHeaders });
      }
      userId = data.user.id;

      const { error: insertError } = await admin.from("hostel_memberships").insert({
        hostel_id: hostelId,
        user_id: userId,
        role,
        status: "invited",
      });
      if (insertError) {
        const { error: cleanupError } = await admin.auth.admin.deleteUser(userId);
        await finishAudit("failed");
        console.error("[owner-invite] Pending membership insert failed", { auditId, message: insertError.message });
        if (cleanupError) console.error("[owner-invite] Failed to remove unassigned Auth user", { auditId, message: cleanupError.message });
        return new Response("Could not create the pending hostel invitation", { status: 500, headers: corsHeaders });
      }
    }

    await finishAudit("sent");
    return new Response(JSON.stringify({ invited: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    if (auditId) await finishAudit("failed");
    console.error("[owner-invite] Request failed", { message: error instanceof Error ? error.message : "Unknown error" });
    return new Response("Invitation request failed", { status: 500, headers: corsHeaders });
  }
});
