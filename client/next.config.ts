import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function config(phase: string): NextConfig {
  const dev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    experimental: {
      agentFeedback: true,
    },
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
    // Production is a static SPA in out/; the host must serve index.html for /{tableId}/{playerId}.
    // Rewrites can't be exported, so they only stand in for that fallback in development.
    ...(dev
      ? { rewrites: async () => [{ source: "/:tableId/:playerId", destination: "/" }] }
      : { output: "export" }),
  };
}
