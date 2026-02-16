import { handleRoutes } from "./routes";

Bun.serve({
  port: process.env.PORT || 3000,
  fetch: handleRoutes, // Hands off everything to the Router
});

console.log(`🚀 Server running on port ${process.env.PORT || 3000}`);
