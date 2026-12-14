import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { productosApi, mensajeApi } from '../services/productos'
import { formatearPrecio } from '../data/productos.js'

export default function MisCompras({ todas = false }) {
  const [compras, setCompras] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const consultar = todas ? productosApi.todas : productosApi.historial
    consultar()
      .then(setCompras)
      .catch(err => setError(mensajeApi(err)))
      .finally(() => setCargando(false))
  }, [todas])

  return (
    <section className="v-pagina">
      <h1>{todas ? 'Todas las compras' : 'Mis compras'}</h1>
      <p>{todas ? 'Pedidos y comprobantes de todas las cuentas.' : 'Consulta tus pedidos y comprobantes de compra.'}</p>

      {cargando && <p>Cargando compras...</p>}
      {error && <p className="alert alert-danger">{error}</p>}

      {!cargando && !error && compras.length === 0 && (
        <div className="card p-4 text-center">
          <p>Aún no hay compras registradas.</p>
          <Link className="v-boton" to="/productos">Ver productos</Link>
        </div>
      )}

      {compras.map(compra => (
        <article className="card shadow-sm mb-3 p-4" key={compra.id}>
          <div className="d-flex justify-content-between flex-wrap">
            <h4>{todas ? compra.usuario : 'Pedido confirmado'}</h4>
            <span className="badge bg-success align-self-start">Exitosa</span>
          </div>

          <p className="text-muted">
            {compra.fecha
              ? new Date(compra.fecha).toLocaleString('es-CL')
              : 'Fecha no registrada'}
          </p>

          <p><strong>Total: {formatearPrecio(compra.total)}</strong></p>

          <details>
            <summary className="v-boton">Ver comprobante</summary>
            <div className="mt-3">
              <p className="text-break">Comprobante: {compra.id}</p>
              <p>Cliente: {compra.usuario}</p>
              <p>Entrega: {compra.entrega || 'No registrada'}</p>

              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Cantidad</th>
                      <th>Precio</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(compra.detalles || []).map((item, i) => (
                      <tr key={i}>
                        <td>{item.nombre}</td>
                        <td>{item.cantidad}</td>
                        <td>{formatearPrecio(item.precio)}</td>
                        <td>{formatearPrecio(item.precio * item.cantidad)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!compra.detalles?.length && <p>Detalle no registrado.</p>}
              {compra.entrega === 'despacho' && <p>Despacho: $2.990</p>}
              <h5>Total: {formatearPrecio(compra.total)}</h5>
              <small>Comprobante de compra simulada. Sin validez tributaria.</small>
            </div>
          </details>
        </article>
      ))}
    </section>
  )
}
