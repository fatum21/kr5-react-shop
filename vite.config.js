import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// На GitHub Pages проект живёт по адресу /kr5-react-shop/,
// а локальный dev-сервер запускается с корня.
// У vite preview command === "serve", поэтому его проверяем отдельно:
// иначе preview отдавал бы сборку с другим base и не находил ассеты.
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === "build" || isPreview ? "/kr5-react-shop/" : "/",
}));
