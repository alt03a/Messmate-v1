import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const allowedRoles = new Set(["owner", "manager", "kitchen_staff", "resident"]);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  const authorization = req.headers.get("Authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return new Response("Unauthorized", { status: 401, headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const appUrl = Deno.env.get("MESSMATE_APP_URL");
  if (!supabaseUrl || !serviceKey || !appUrl) {
    console.error("[owner-invite] Required server configuration is missing");
    return new Response("Invitation service is not configured", { status: 503, headers: corsHeaders });
  }

  try {
    const appOrigin = new URL(appUrl).origin;
    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return new Response("Unauthorized", { status: 401, headers: corsHeaders });

    const payload = await req.json();
    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    const role = typeof payload.role === "string" ? payload.role : "";
    const hostelId = typeof payload.hostelId === "string" ? payload.hostelId : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !allowedRoles.has(role) || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(hostelId)) {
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

    const redirectTo = new URL("/auth/callback", appOrigin).href;
    const { data: inviteData, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
    if (inviteError || !inviteData.user) {
      console.error("[owner-invite] Auth invite failed", { message: inviteError?.message });
      return new Response(inviteError?.message || "Could not send invitation", { status: 400, headers: corsHeaders });
    }

    const { error: membershipError } = await admin.from("hostel_memberships").insert({
      hostel_id: hostelId,
      user_id: inviteData.user.id,
      role,
      status: "active",
      joined_at: new Date().toISOString(),
    });
    if (membershipError) {
      console.error("[owner-invite] Membership insert failed", { message: membershipError.message });
      await admin.auth.admin.deleteUser(inviteData.user.id);
      return new Response("Could not create hostel membership", { status: 500, headers: corsHeaders });
    }

    return new Response(JSON.stringify({ invited: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("[owner-invite] Request failed", { message: error instanceof Error ? error.message : "Unknown error" });
    return new Response("Invitation request failed", { status: 500, headers: corsHeaders });
  }
});
