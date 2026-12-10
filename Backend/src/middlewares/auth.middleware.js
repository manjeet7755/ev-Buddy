import { supabaseAdmin } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      return next(new ApiError(401, "Authorization token is required"));
    }

    const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !authData?.user) {
      return next(new ApiError(401, "Invalid or expired token"));
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("id, name, email, phone, avatar_url, roles, is_verified_provider")
      .eq("id", authData.user.id)
      .single();

    if (profileError || !profile) {
      return next(new ApiError(401, "User profile not found"));
    }

    req.user = profile;
    req.accessToken = token;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    const userRoles = req.user?.roles || [];
    const hasAccess = allowedRoles.some((role) => userRoles.includes(role));
    if (!hasAccess) {
      return next(new ApiError(403, "Forbidden: insufficient role permissions"));
    }
    next();
  };
}
