// auth-ui/vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: "src/App.jsx", // your MFE entry point
      name: "NotificationsMFE",      // global name if needed
      fileName: "notifications-mfe",
      formats: ["es"], 
    },
    rollupOptions: {
      external: ["react", "react-dom"]
    }
  }
});
