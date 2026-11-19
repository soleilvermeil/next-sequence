import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Minimal server for the Docker image (see Dockerfile). Dev is unchanged.
  output: "standalone",
  // Dev assets and HMR are blocked for unknown hosts. ngrok serves the app
  // from one of these domains, so the dev server has to accept them.
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.app",
    "*.ngrok.dev",
    "*.ngrok.io",
  ],
};

export default nextConfig;
