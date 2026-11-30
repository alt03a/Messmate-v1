import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  const token = req.headers.get("Authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return new Response("Unauthorized", { status: 401, headers: corsHeaders });
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return new Response("Invitation acceptance is not configured", { status: 503, headers: corsHeaders });

  try {
    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return new Response("Unauthorized", { status: 401, headers: corsHeaders });

    const payload = await req.json();
    const hostelId = typeof payload.hostelId === "string" ? payload.hostelId : "";
    if (!uuidPattern.test(hostelId)) return new Response("Invalid invitation", { status: 400, headers: corsHeaders });

    const { data: pending, error: pendingError } = await admin
      .from("hostel_memberships")
      .select("id")
      .eq("hostel_id", hostelId)
      .eq("user_id", authData.user.id)
      .eq("status", "invited")
      .maybeSingle();
    if (pendingError || !pending) return new Response("No pending invitation exists for this account and hostel", { status: 403, headers: corsHeaders });

    const { error: activationError } = await admin
      .from("hostel_memberships")
      .update({ status: "active", joined_at: new Date().toISOString() })
      .eq("id", pending.id)
      .eq("user_id", authData.user.id)
      .eq("status", "invited");
    if (activationError) {
      console.error("[accept-hostel-invite] Membership activation failed", { message: activationError.message });
      return new Response("Could not activate hostel membership", { status: 500, headers: corsHeaders });
    }

    const { error: auditError } = await admin
      .from("hostel_invite_audit")
      .update({ status: "accepted" })
      .eq("hostel_id", hostelId)
      .eq("invitee_email", authData.user.email?.toLowerCase() ?? "")
      .eq("status", "sent");
    if (auditError) console.error("[accept-hostel-invite] Audit status update failed", { message: auditError.message });

    return new Response(JSON.stringify({ accepted: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("[accept-hostel-invite] Request failed", { message: error instanceof Error ? error.message : "Unknown error" });
    return new Response("Invitation acceptance failed", { status: 500, headers: corsHeaders });
  }
});
