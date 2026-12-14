import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/pages/Productos.jsx', 'src/components/ProductoCard.jsx', 'src/components/Catalogo.jsx'],
    },
  },
})
