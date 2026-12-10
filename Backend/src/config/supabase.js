import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";

const serverOptions = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
};

// Public auth client (login, signup, password reset)
export const supabaseAuth = createClient(
  env.supabaseUrl,
  env.supabaseAnonKey,
  serverOptions
);

// Trusted backend client (database queries & JWT verification)
export const supabaseAdmin = createClient(
  env.supabaseUrl,
  env.supabaseServiceRoleKey,
  serverOptions
);