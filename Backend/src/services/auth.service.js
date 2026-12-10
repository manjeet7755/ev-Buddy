import { supabaseAuth, supabaseAdmin } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

export async function registerUser({ name, email, phone, password }) {
  if (!name || !email || !password) {
    throw new ApiError(400, "Name, email, and password are required");
  }
  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }

  // Create user in Supabase Auth (email_confirm: true for smooth local dev; switch to false for email verification)
  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, phone },
  });

  if (createError) {
    throw new ApiError(400, createError.message);
  }

  const userId = created.user.id;

  // Insert unified profile row in PostgreSQL with default ['ev_user'] role
  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .insert({
      id: userId,
      name,
      email,
      phone: phone || null,
      roles: ["ev_user"],
    })
    .select("id, name, email, phone, avatar_url, roles, is_verified_provider")
    .single();

  if (profileError) {
    await supabaseAdmin.auth.admin.deleteUser(userId);
    throw new ApiError(500, `Failed to create user profile: ${profileError.message}`);
  }

  // Sign in immediately to return a valid Supabase JWT
  const { data: sessionData, error: loginError } = await supabaseAuth.auth.signInWithPassword({
    email,
    password,
  });

  if (loginError) {
    throw new ApiError(500, "Account created, please log in manually");
  }

  return {
    token: sessionData.session.access_token,
    user: profile,
  };
}

export async function loginUser({ email, password }) {
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const { data: sessionData, error } = await supabaseAuth.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !sessionData?.session) {
    throw new ApiError(401, "Invalid email or password");
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("id, name, email, phone, avatar_url, roles, is_verified_provider")
    .eq("id", sessionData.user.id)
    .single();

  if (profileError || !profile) {
    throw new ApiError(404, "User profile not found");
  }

  return {
    token: sessionData.session.access_token,
    user: profile,
  };
}

export async function sendPasswordReset(email) {
  if (!email) {
    throw new ApiError(400, "Email is required");
  }
  const { error } = await supabaseAuth.auth.resetPasswordForEmail(email);
  if (error) {
    throw new ApiError(400, error.message);
  }
  return { sent: true };
}

export async function updateUserProfile(userId, { name, phone }) {
  const updates = { updated_at: new Date().toISOString() };
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select("id, name, email, phone, avatar_url, roles, is_verified_provider")
    .single();

  if (error) {
    throw new ApiError(400, error.message);
  }
  return data;
}

export async function activateProviderRole(userId, currentRoles = []) {
  const updatedRoles = Array.from(new Set([...currentRoles, "ev_user", "provider"]));

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update({
      roles: updatedRoles,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select("id, name, email, phone, avatar_url, roles, is_verified_provider")
    .single();

  if (error) {
    throw new ApiError(400, error.message);
  }
  return data;
}