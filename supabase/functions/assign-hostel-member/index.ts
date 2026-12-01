import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const roles = new Set(["manager", "kitchen_staff", "resident"]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  const token = req.headers.get("Authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return new Response("Unauthorized", { status: 401, headers: corsHeaders });
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return new Response("Member assignment is not configured", { status: 503, headers: corsHeaders });

  try {
    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return new Response("Unauthorized", { status: 401, headers: corsHeaders });
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const hostelId = typeof body.hostelId === "string" ? body.hostelId : "";
    const role = typeof body.role === "string" ? body.role : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !uuidPattern.test(hostelId) || !roles.has(role)) {
      return new Response("Select a valid registered account, hostel, and assignable role", { status: 400, headers: corsHeaders });
    }

    const { data: owner, error: ownerError } = await admin.from("hostel_memberships").select("id")
      .eq("hostel_id", hostelId).eq("user_id", authData.user.id).eq("role", "owner").eq("status", "active").maybeSingle();
    if (ownerError || !owner) return new Response("Only an active owner can assign hostel membership", { status: 403, headers: corsHeaders });

    let member: { id: string; email?: string; email_confirmed_at?: string | null } | null = null;
    for (let page = 1; ; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) return new Response("Could not look up the registered account", { status: 500, headers: corsHeaders });
      member = data.users.find((candidate) => candidate.email?.toLowerCase() === email) ?? null;
      if (member || data.users.length < 1000) break;
    }
    if (!member || !member.email_confirmed_at) return new Response("No confirmed account exists for that email. Ask them to sign up and confirm their email first.", { status: 404, headers: corsHeaders });
    if (member.id === authData.user.id && role !== "resident") return new Response("You cannot change your own owner role", { status: 400, headers: corsHeaders });

    const { error: insertError } = await admin.from("hostel_memberships").insert({
      hostel_id: hostelId,
      user_id: member.id,
      role,
      status: "active",
      joined_at: new Date().toISOString(),
    });
    if (insertError) {
      if (insertError.code === "23505") return new Response("This account already has a membership in this hostel", { status: 409, headers: corsHeaders });
      console.error("[assign-hostel-member] Membership assignment failed", { message: insertError.message });
      return new Response("Could not assign this membership", { status: 500, headers: corsHeaders });
    }

    return new Response(JSON.stringify({ assigned: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("[assign-hostel-member] Request failed", { message: error instanceof Error ? error.message : "Unknown error" });
    return new Response("Member assignment failed", { status: 500, headers: corsHeaders });
  }
});
