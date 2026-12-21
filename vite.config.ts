import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import tailwindcss from "@tailwindcss/vite";

const srcDirectory = fileURLToPath(new URL("./src", import.meta.url));
const githubPagesBase = "/EquilibrioCoClub/";

export default defineConfig({
  base: githubPagesBase,
  plugins: [
    tailwindcss(),
    tanstackStart({
      server: {
        entry: "./src/server.ts",
      },
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: true,
        crawlLinks: true,
        failOnError: true,
      },
      spa: { enabled: false },
    }),
    react(),
  ],
  resolve: {
    tsconfigPaths: true,
    alias: {
      "@": srcDirectory,
    },
  },
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            codeSplitting: {
              groups: [
                {
                  name: "three-vendor",
                  test: /node_modules[\\/](three|@react-three|three-stdlib|camera-controls|maath|troika-|meshline|its-fine|suspend-react|zustand)/,
                },
              ],
            },
          },
        },
      },
    },
  },
  server: {
    port: 3000,
    strictPort: false,
  },
});
