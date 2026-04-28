import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Impede que o Vite limpe a tela e esconda os erros do Rust
  clearScreen: false,
  // O Tauri espera uma porta fixa e falha se ela não estiver disponível
  server: {
    port: 1420,
    strictPort: true,
  },
  // Permite o uso de variáveis de ambiente do Tauri
  envPrefix: ['VITE_', 'TAURI_'],
})
