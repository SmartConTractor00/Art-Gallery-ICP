import { defineConfig, type ServerOptions } from "vite";
import react from "@vitejs/plugin-react";
import { icpBindgen } from "@icp-sdk/bindgen/plugins/vite";
import { execSync } from "child_process";

const ENVIRONMENT = process.env.ICP_ENVIRONMENT || "local";
const CANISTER_NAME = "backend";

function icp(args: string): string {
  return execSync(`icp ${args} -e ${ENVIRONMENT}`, {
    encoding: "utf-8",
    stdio: "pipe",
  }).trim();
}

// Gives the dev server the same `ic_env` cookie that the frontend canister
// sets. The website also has to run without a local network, so a missing
// network or backend is only a warning.
function getBackendServerConfig(): ServerOptions {
  try {
    const network = JSON.parse(icp("network status --json"));
    const canisterId = icp(`canister status ${CANISTER_NAME} --id-only`);
    const env = `PUBLIC_CANISTER_ID:${CANISTER_NAME}=${canisterId}&ic_root_key=${network.root_key}`;
    return {
      headers: {
        "Set-Cookie": `ic_env=${encodeURIComponent(env)}; SameSite=Lax;`,
      },
      proxy: {
        "/api": { target: network.api_url, changeOrigin: true },
      },
    };
  } catch {
    console.warn(
      `Backend not found in "${ENVIRONMENT}": running the frontend without it.`
    );
    return {};
  }
}

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    icpBindgen({
      didFile: "../backend/backend.did",
      outDir: "./src/backend/api",
    }),
  ],
  ...(command === "serve" ? { server: getBackendServerConfig() } : {}),
}));
