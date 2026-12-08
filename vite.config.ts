import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({base:'./',plugins:[react(),VitePWA({registerType:'prompt',manifest:{name:'株の学び場 — 投資判断トレーニング',short_name:'株の学び場',lang:'ja',start_url:'./',display:'standalone',background_color:'#070810',theme_color:'#181b33',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'}]},workbox:{globPatterns:['**/*.{js,css,html,png,json,svg}']}})],test:{include:['tests/**/*.test.ts']}});
