import { resolve } from "path";
import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  main: {
    resolve: {
      alias: {
        "@database": resolve("src/main/database"),
      },
    },
    plugins: [externalizeDepsPlugin()],
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
  },
  renderer: {
    resolve: {
      alias: {
        "@renderer": resolve("src/renderer/src"),
        "@resources": resolve("src/resources"),
      },
    },
    plugins: [react()],
    assetsInclude: [
      "**/*.JPG",
      "**/*.jpg",
      "**/*.PNG",
      "**/*.png",
      "**/*.JPEG",
      "**/*.jpeg",
    ],
  },
});
