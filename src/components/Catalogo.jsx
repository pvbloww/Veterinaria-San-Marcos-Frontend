import { useStore } from '../hooks/useStore'
export default function Catalogo({ children }) {
  const { cargando, error, actualizar } = useStore()
  if (cargando) return <p role="status">Cargando catálogo…</p>
  if (error) return <div role="alert">{error} <button onClick={actualizar}>Reintentar</button></div>
  return children
}
