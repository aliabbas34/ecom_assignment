import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // The backend only accepts requests from port 5173, so show an error
    // instead of quietly moving to another port.
    strictPort: true,
  },
});
