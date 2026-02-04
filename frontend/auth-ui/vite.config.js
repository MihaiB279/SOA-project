// auth-ui/vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: "src/App.jsx", // your MFE entry point
      name: "AuthMFE",      // global name if needed
      fileName: "auth-mfe",  // output filename prefix
      formats: ["es"],
    },
    rollupOptions: {
      external: ["react", "react-dom"]
    }
  }
});
