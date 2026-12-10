import { supabaseAdmin } from "../config/supabase.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export async function getHealthStatus(_req, res, next) {
  try {
    const { error } = await supabaseAdmin
      .from("profiles")
      .select("id", { count: "exact", head: true });

    const dbStatus = error ? "disconnected" : "connected";

    res.status(200).json(
      new ApiResponse(
        200,
        {
          server: "online",
          database: dbStatus,
          dbError: error?.message || null,
          timestamp: new Date().toISOString(),
        },
        "EV Buddy API is healthy"
      )
    );
  } catch (err) {
    next(err);
  }
}