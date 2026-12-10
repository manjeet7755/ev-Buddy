import dns from "dns";
dns.setDefaultResultOrder("ipv4first");

import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.port, () => {
  console.log(`EV Buddy Backend running at http://localhost:${env.port}`);
  console.log(`Health check: http://localhost:${env.port}/api/v1/health`);
});