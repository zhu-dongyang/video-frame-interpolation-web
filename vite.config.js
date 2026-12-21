import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // 监听所有网卡，使局域网内的手机/其他设备可通过 IP 访问
    host: '0.0.0.0',
    port: 5173,
    // Vite 6 默认只允许 localhost，通过 IP 访问需放行
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
