import api, { detalleErrorApi } from './api'

const ruta = '/api/v1/productos'
export const productosApi = {
  todas: () => api.get('/api/v1/admin/compras').then(r => r.data),
  historial: () => api.get(ruta + '/historial').then(r => r.data),
  listar: () => api.get(ruta).then(r => r.data),
  crear: producto => api.post(ruta, producto).then(r => r.data),
  editar: producto => api.put(ruta + '/' + encodeURIComponent(producto.id), producto).then(r => r.data),
  eliminar: id => api.delete(ruta + '/' + encodeURIComponent(id)),
  comprar: compra => api.post(ruta + '/compra', compra).then(r => r.data),
}

export function mensajeApi(error) {
  return detalleErrorApi(error) || ({
    400: 'Revisa los datos ingresados.',
    403: 'Tu cuenta no tiene permiso para esta acción.',
    404: 'El producto ya no está disponible.',
    409: 'El catálogo cambió. Revisa el código, el precio y el stock.',
  })[error.response?.status] || 'No se pudo completar la operación. Verifica tu conexión.'
}
