export function obtenerOferta(producto) {
  if (!(producto.descuento > 0)) return null
  const precioOriginal = producto.precioOriginal ?? producto.precio
  return {
    ...producto,
    precioOriginal,
    precio: Math.max(1, Math.round(precioOriginal * (100 - producto.descuento) / 100)),
  }
}
