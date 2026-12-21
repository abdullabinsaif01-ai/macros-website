import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};


async function removeStorageFolder(admin: ReturnType<typeof createClient>, bucket: string, prefix: string): Promise<void> {
  const storage = admin.storage.from(bucket);
  while (true) {
    const { data: items, error } = await storage.list(prefix, { limit: 1000, offset: 0 });
    if (error) throw error;
    if (!items?.length) return;
    const files = items.filter((item: { id?: string | null; name: string }) => Boolean(item.id))
      .map((item: { name: string }) => `${prefix}/${item.name}`);
    const folders = items.filter((item: { id?: string | null; name: string }) => !item.id);
    for (const folder of folders) await removeStorageFolder(admin, bucket, `${prefix}/${folder.name}`);
    if (files.length) {
      const { error: removeError } = await storage.remove(files);
      if (removeError) throw removeError;
    } else if (!folders.length) {
      return;
    }
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });

    const caller = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: userData, error: userError } = await caller.auth.getUser();
    if (userError || !userData.user) return new Response(JSON.stringify({ error: "Invalid session" }), { status: 401, headers: cors });
    const { data: isAdmin, error: adminError } = await caller.rpc("is_admin");
    if (adminError || isAdmin !== true) return new Response(JSON.stringify({ error: "Administrator access required" }), { status: 403, headers: cors });

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json();
    const action = String(body.action || "");

    if (action === "create") {
      const profile = body.profile || {};
      const fullName = String(profile.full_name || "").trim();
      const email = String(profile.email || "").trim().toLowerCase();
      const password = String(profile.password || "");
      if (!fullName) throw new Error("Customer name is required");
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) throw new Error("Enter a valid email address");
      if (password.length < 8) throw new Error("Initial password must be at least 8 characters");
      const metadata = {
        full_name: fullName,
        phone: String(profile.phone || "").trim(),
        date_of_birth: profile.date_of_birth || "",
        allergies: String(profile.allergies || "").trim(),
        delivery_area: String(profile.delivery_area || "").trim(),
        block: String(profile.block || "").trim(),
        road: String(profile.road || "").trim(),
        building: String(profile.building || "").trim(),
        apartment: String(profile.apartment || "").trim(),
        landmark: String(profile.landmark || "").trim(),
        delivery_notes: String(profile.delivery_notes || "").trim()
      };
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email, password, email_confirm: true, user_metadata: metadata
      });
      if (createError) throw createError;
      if (!created.user) throw new Error("The customer account could not be created");
      return new Response(JSON.stringify({
        success: true, user_id: created.user.id,
        message: "Customer account created. It is awaiting payment approval."
      }), { status: 200, headers: cors });
    }

    const userId = String(body.user_id || "");
    if (!userId) return new Response(JSON.stringify({ error: "User ID is required" }), { status: 400, headers: cors });

    const { data: roles, error: roleError } = await admin.from("user_roles").select("role").eq("user_id", userId);
    if (roleError) throw roleError;
    const targetIsAdmin = (roles || []).some((r: { role: string }) => ["admin", "manager"].includes(r.role));
    if (targetIsAdmin && action === "delete") {
      const { data: adminRoleRows, error: countError } = await admin.from("user_roles").select("user_id").in("role", ["admin", "manager"]);
      if (countError) throw countError;
      const adminUserCount = new Set((adminRoleRows || []).map((row: { user_id: string }) => row.user_id)).size;
      if (adminUserCount <= 1) return new Response(JSON.stringify({ error: "The last administrator cannot be deleted. Assign another administrator first." }), { status: 409, headers: cors });
    }

    if (action === "update") {
      const allowed = ["full_name","phone","email","delivery_area","block","road","building","apartment","landmark","delivery_notes","date_of_birth","allergies"];
      const profile: Record<string, unknown> = {};
      for (const key of allowed) if (Object.prototype.hasOwnProperty.call(body.profile || {}, key)) profile[key] = body.profile[key] === "" ? null : body.profile[key];
      if (typeof profile.full_name === "string" && !profile.full_name.trim()) throw new Error("Customer name is required");
      if (typeof profile.email === "string") {
        const email = profile.email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address");
        const { error } = await admin.auth.admin.updateUserById(userId, { email, email_confirm: true });
        if (error) throw error;
        profile.email = email;
      }
      if (typeof profile.full_name === "string") profile.full_name = profile.full_name.trim();
      const { error } = await admin.from("profiles").update(profile).eq("id", userId);
      if (error) throw error;
      return new Response(JSON.stringify({ success: true, message: "Customer details updated" }), { status: 200, headers: cors });
    }

    if (action === "deactivate" || action === "reactivate") {
      const deactivate = action === "deactivate";
      const { error: authUpdateError } = await admin.auth.admin.updateUserById(userId, { ban_duration: deactivate ? "876000h" : "none" });
      if (authUpdateError) throw authUpdateError;
      let restoredStatus = "pending_payment";
      if (!deactivate) {
        const { data: paidRows, error: paidError } = await admin.from("payments")
          .select("id,subscriptions!inner(status)")
          .eq("customer_id", userId).eq("status", "approved")
          .in("subscriptions.status", ["active", "paused", "completed"]).limit(1);
        if (paidError) throw paidError;
        if ((paidRows || []).length) restoredStatus = "active";
      }
      const { error: profileError } = await admin.from("profiles").update({
        account_status: deactivate ? "deactivated" : restoredStatus,
        deactivated_at: deactivate ? new Date().toISOString() : null
      }).eq("id", userId);
      if (profileError) {
        await admin.auth.admin.updateUserById(userId, { ban_duration: deactivate ? "none" : "876000h" });
        throw profileError;
      }
      return new Response(JSON.stringify({ success: true, message: deactivate ? "Customer deactivated" : "Customer reactivated" }), { status: 200, headers: cors });
    }

    if (action === "delete") {
      if (body.confirmation !== "PERMANENTLY DELETE") throw new Error("Permanent deletion confirmation is required");
      for (const bucket of ["payment-receipts", "student-verifications"]) {
        await removeStorageFolder(admin, bucket, userId);
      }
      const { error: cleanupError } = await admin.rpc("admin_purge_customer", { p_user_id: userId });
      if (cleanupError) throw cleanupError;
      const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
      if (deleteError) throw deleteError;
      return new Response(JSON.stringify({ success: true, message: "Customer account and linked records permanently deleted" }), { status: 200, headers: cors });
    }

    return new Response(JSON.stringify({ error: "Unsupported action" }), { status: 400, headers: cors });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected error" }), { status: 400, headers: cors });
  }
});