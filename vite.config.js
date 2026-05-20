import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 允許所有主機連線，解決 CodeSandbox / Vercel 雲端開發環境預覽被 Vite 阻擋的問題
    allowedHosts: true 
  }
})