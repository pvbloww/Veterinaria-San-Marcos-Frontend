import { Link, useLocation } from 'react-router-dom'
import { formatearPrecio } from '../data/productos.js'
import './ResultadoCompra.css'

export default function ResultadoCompra({ resultado }) {
  const { state } = useLocation()
  const compraExitosa = resultado === 'exitosa' && Boolean(state?.comprobante)

  return (
    <section className="v-pagina compra-resultado">
      <div className="compra-resultado-icono" aria-hidden="true">
        {compraExitosa ? '✓' : '×'}
      </div>
      <h1>{compraExitosa ? '¡Pedido confirmado!' : 'No se pudo confirmar el pedido'}</h1>
      <p role="status">
        {compraExitosa
          ? 'Compra registrada. El inventario se actualizó.'
          : 'Revisa los productos de tu carrito antes de volver a confirmar.'}
      </p>
      {compraExitosa && state && (
        <dl className="compra-resultado-resumen">
          <div><dt>Comprobante</dt><dd>{state.comprobante}</dd></div>
          <div><dt>Cliente</dt><dd>{state.nombre}</dd></div>
          <div><dt>Correo</dt><dd>{state.correo}</dd></div>
          <div><dt>Entrega</dt><dd>{state.entrega === 'retiro' ? 'Retiro en tienda' : 'Despacho'}</dd></div>
          <div><dt>Total del pedido</dt><dd>{formatearPrecio(state.total)}</dd></div>
        </dl>
      )}
      <div className="compra-resultado-acciones">
        {compraExitosa ? (
          <Link className="v-boton" to="/mis-compras">Ver mis compras</Link>
        ) : (
          <>
            <Link className="v-boton" to="/carrito">Volver al carrito</Link>
            <Link className="v-boton v-boton-secundario" to="/productos">Seguir comprando</Link>
          </>
        )}
      </div>
    </section>
  )
}
