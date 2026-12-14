import { productosApi, mensajeApi } from '../services/productos'
import { useState } from 'react'
import { useStore } from '../hooks/useStore.js'
import { formatearPrecio } from '../data/productos.js'
import { imagenes } from '../data/imagenes.js'
import Imagen from '../components/Imagen.jsx'
import './Admin.css'

const productoVacio = {
  id: '',
  nombre: '',
  categoria: '',
  imagen: '',
  precio: '',
  stock: '',
  descuento: 0,
  descripcion: '',
}

export default function Admin() {
  const { productos, actualizar } = useStore()
  const [formulario, setFormulario] = useState(productoVacio)
  const [mensaje, setMensaje] = useState('')
  const [mostrarErrores, setMostrarErrores] = useState(false)


  async function guardarProducto(evento) {
    evento.preventDefault()
    setMostrarErrores(true)
    setMensaje('')

    if (!evento.currentTarget.reportValidity()) {
      setMensaje('Revisa los campos del formulario.')
      return
    }

    const codigo = formulario.id.trim().toUpperCase()

    const codigoDuplicado = productos.some(
      (producto) =>
        producto.id === codigo &&
        producto.id !== formulario.idOriginal
    )

    if (codigoDuplicado) {
      setMensaje('Ese código ya está en uso.')
      return
    }

    const { idOriginal, ...campos } = formulario

    const nuevoProducto = {
      ...campos,
      id: codigo,
      nombre: formulario.nombre.trim(),
      categoria: formulario.categoria.trim().toUpperCase(),
      descripcion: formulario.descripcion.trim(),
      precio: Number(formulario.precio),
      stock: Number(formulario.stock),
      descuento: Number(formulario.descuento),
      stockCritico: Number(formulario.stockCritico ?? 5),
      imagen: formulario.imagen?.trim() || null
    }

    try {
      if (idOriginal) {
        await productosApi.editar(nuevoProducto)
      } else {
        await productosApi.crear(nuevoProducto)
      }

      await actualizar()
      setFormulario(productoVacio)
      setMostrarErrores(false)
      setMensaje('Producto guardado correctamente.')
    } catch (error) {
      setMensaje(mensajeApi(error))
    }
  }


  function editarProducto(producto) {
  setFormulario({
    ...producto,
    categoria: String(producto.categoria || '').toUpperCase(),
    imagen: producto.imagen || '',
    idOriginal: producto.id,
  })

  setMensaje('Editando: ' + producto.nombre)
  setMostrarErrores(false)

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

  async function eliminarProducto(id) {
    const confirmar = window.confirm('¿Eliminar este producto del catálogo?')
    if (!confirmar) return

    try {
      await productosApi.eliminar(id)
      await actualizar()
      setMensaje('Producto eliminado.')
    } catch (error) {
      setMensaje(mensajeApi(error))
    }
  }

  return (
    <div className="v-pagina admin-pagina">
      <header className="admin-cabecera">
        <div>
          <h1>Administrar productos</h1>
          <p>Catálogo e inventario de la tienda.</p>
        </div>

      </header>

      <form className="admin-form" noValidate onSubmit={guardarProducto}>
        <h2>{formulario.idOriginal ? 'Editar producto' : 'Agregar producto'}</h2>
        {/* Cada campo obligatorio muestra su error justo debajo del control. */}
        <div className="admin-campos">
          <label>
            Código
            {/* El código se exige al crear un producto. */}
            <input
              required
              pattern="[A-Z0-9_\-]{1,32}"
              maxLength={32}
              disabled={Boolean(formulario.idOriginal)}
              value={formulario.id}
              onChange={(evento) =>
                setFormulario({
                  ...formulario,
                  id: evento.target.value.toUpperCase(),
                })
              }
            />
            {mostrarErrores && !formulario.id && (
              <small className="form-error">Este campo es obligatorio.</small>
            )}
          </label>
          <label>
            Nombre
            {/* El nombre es obligatorio y tiene un máximo de 100 caracteres. */}
            <input
              required
              maxLength="100"
              value={formulario.nombre}
              onChange={(evento) =>
                setFormulario({ ...formulario, nombre: evento.target.value })
              }
            />
            {mostrarErrores && !formulario.nombre && (
              <small className="form-error">Este campo es obligatorio.</small>
            )}
          </label>
          <label>
            Categoría
            {/* La categoría se convierte a mayúsculas al escribirla. */}
            <input
              required
              maxLength={80}
              value={formulario.categoria}
              onChange={(evento) =>
                setFormulario({
                  ...formulario,
                  categoria: evento.target.value.toUpperCase(),
                })
              }
            />
            <small className="form-ayuda">
              La categoría se guardará en mayúsculas.
            </small>
            {mostrarErrores && !formulario.categoria && (
              <small className="form-error">Este campo es obligatorio.</small>
            )}
          </label>
          <label>
            Descuento (%)
            <input type="number" min="0" max="99" step="1" required
              value={formulario.descuento}
              onChange={evento => setFormulario({ ...formulario, descuento: evento.target.value })} />
            <small className="form-ayuda">Usa 0 para retirar la oferta.</small>
          </label>
          <label>
            Precio (CLP)
            {/* El precio debe ser un número entero mayor que cero. */}
            <input
              required
              type="number"
              step="1"
              min="1"
              value={formulario.precio}
              onChange={(evento) =>
                setFormulario({ ...formulario, precio: evento.target.value })
              }
            />
            {mostrarErrores && (!formulario.precio || Number(formulario.precio) < 1 || !Number.isInteger(Number(formulario.precio))) && (
              <small className="form-error">Escribe un precio mayor que 0.</small>
            )}
          </label>
          <label>
            Stock
            {/* El stock debe ser un número entero desde cero. */}
            <input
              required
              type="number"
              step="1"
              min="0"
              value={formulario.stock}
              onChange={(evento) =>
                setFormulario({ ...formulario, stock: evento.target.value })
              }
            />
            {mostrarErrores && (formulario.stock === '' || Number(formulario.stock) < 0 || !Number.isInteger(Number(formulario.stock))) && (
              <small className="form-error">Escribe un stock válido.</small>
            )}
          </label>
          <label className="admin-descripcion">
            Descripción
            {/* La descripción es obligatoria y permite hasta 300 caracteres. */}
            <textarea
              required
              maxLength="300"
              value={formulario.descripcion}
              onChange={(evento) =>
                setFormulario({
                  ...formulario,
                  descripcion: evento.target.value,
                })
              }
            />
            {mostrarErrores && !formulario.descripcion && (
              <small className="form-error">Este campo es obligatorio.</small>
            )}
          </label>
          <div className="admin-imagen-campo">
            <label htmlFor="imagen-producto">Dirección de la imagen (opcional)</label>
            {/* La dirección puede ser una ruta local o un enlace a una imagen. */}
            <input
              id="imagen-producto"
              type="text"
              maxLength="500"
              placeholder="/imagenes/producto.png"
              value={formulario.imagen}
              onChange={(evento) =>
                setFormulario({ ...formulario, imagen: evento.target.value })
              }
            />
            <small className="form-ayuda">
              Escribe una ruta como /imagenes/producto.png o un enlace https://.
            </small>
            {formulario.imagen && (
              <div className="admin-imagen-previa">
                <img src={formulario.imagen} alt="Vista previa del producto" />
                <button
                  className="v-boton v-boton-secundario"
                  type="button"
                  onClick={() =>
                    setFormulario((actual) => ({ ...actual, imagen: '' }))
                  }
                >
                  Quitar imagen
                </button>
              </div>
            )}
          </div>
        </div>
        {mensaje && <p role="status">{mensaje}</p>}
        <button className="v-boton" type="submit">
          Guardar producto
        </button>
        {formulario.idOriginal && (
          <button
            className="v-boton v-boton-secundario ms-2"
            type="button"
            onClick={() => setFormulario(productoVacio)}
          >
            Cancelar
          </button>
        )}
      </form>

      <h2>Catálogo ({productos.length})</h2>
      <div className="admin-lista">
        {productos.map((producto) => (
          <article className="admin-producto" key={producto.id}>
            <div className="admin-producto-info">
              <Imagen
                src={producto.imagen || imagenes.productos[producto.id]}
                alt={producto.nombre}
                className="admin-producto-imagen"
              />
              <div>
                <strong>{producto.nombre}</strong>
                <p>
                  {producto.id} · {producto.categoria} ·{' '}
                  {formatearPrecio(producto.precio)} · Stock {producto.stock}
                  {producto.descuento > 0 && ' · Oferta ' + producto.descuento + '%'}
                </p>
              </div>
            </div>
            <div className="admin-acciones">
              <button
                className="v-boton v-boton-secundario"
                onClick={() => editarProducto(producto)}
              >
                Editar
              </button>
              <button
                className="v-boton v-boton-secundario"
                onClick={() => eliminarProducto(producto.id)}
              >
                Eliminar
              </button>
            </div>
          </article>
        ))}
      </div>
      <p className="form-ayuda">

      </p>
    </div>
  )
}
