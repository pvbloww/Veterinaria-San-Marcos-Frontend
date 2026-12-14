import { useState, useEffect, useCallback } from 'react'
import { agregarArticulo, cambiarCantidadArticulo, calcularSubtotal } from '../data/carrito'
import { obtenerOferta } from '../data/ofertas'
import { productosApi, mensajeApi } from '../services/productos'
import { StoreContext } from './store'
import { useAuth } from '../hooks/useAuth'

export function StoreProvider({ children }) {
  const { usuario } = useAuth()
  return <Tienda key={usuario?.username || ''} usuario={usuario}>{children}</Tienda>
}

function Tienda({ usuario, children }) {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const clave = 'vsm-carrito:' + (usuario?.username || '')
  const [lineas, setLineas] = useState(() => {
    try { return JSON.parse(localStorage.getItem(clave)) || [] } catch { return [] }
  })
  const actualizar = useCallback(() => productosApi.listar()
    .then(lista => {
      setProductos(lista)
      setError('')
    })
    .catch(e => setError(mensajeApi(e)))
    .finally(() => setCargando(false)), [])

  useEffect(() => {
    void actualizar()
  }, [actualizar])
  useEffect(() => { localStorage.setItem(clave, JSON.stringify(lineas)) }, [clave, lineas])

  const carrito = lineas.flatMap(item => {
    const p = productos.find(p => p.id === item.id)
    return p ? [{ ...(obtenerOferta(p) || p), cantidad: item.cantidad }] : []
  })
  function agregar(p) {
    if (p.stock > 0) setLineas(agregarArticulo(carrito, p))
  }
  const valor = {
    visitante: !usuario, productos, actualizar, cargando, error, carrito, agregar,
    cambiarCantidad: (id, valor) => setLineas(cambiarCantidadArticulo(carrito, id, valor)),
    quitar: id => setLineas(lineas.filter(item => item.id !== id)),
    vaciar: () => setLineas([]),
    cantidad: carrito.reduce((n, p) => n + p.cantidad, 0),
    subtotal: calcularSubtotal(carrito),
  }
  return <StoreContext.Provider value={valor}>{children}</StoreContext.Provider>
}
