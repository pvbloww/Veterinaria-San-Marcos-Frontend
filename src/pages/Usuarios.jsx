import { useEffect, useState } from 'react'
import api, { detalleErrorApi } from '../services/api'
import { useAuth } from '../hooks/useAuth'

const ruta = '/api/v1/admin/usuarios'

function Rol({ nombre, ...props }) {
  return (
    <select className="form-select" aria-label={nombre} {...props}>
      <option value="CLIENTE">Cliente</option>
      <option value="ADMIN">Administrador</option>
    </select>
  )
}

export default function Usuarios() {
  const { usuario } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [aviso, setAviso] = useState('')
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(true)

  useEffect(() => {
    const control = new AbortController()
    api.get(ruta, { signal: control.signal })
      .then(({ data }) => setUsuarios(data))
      .catch(err => {
        if (!control.signal.aborted) setError(detalleErrorApi(err) || 'Error al consultar usuarios.')
      })
      .finally(() => {
        if (!control.signal.aborted) setOcupado(false)
      })
    return () => control.abort()
  }, [])

  async function guardar(peticion, mensaje, formulario) {
    setOcupado(true)
    setError('')
    setAviso('')
    try {
      const { data } = await peticion()
      setUsuarios(lista => formulario
        ? [...lista, data]
        : lista.map(u => u.id === data.id ? data : u))
      formulario?.reset()
      setAviso(mensaje)
    } catch (err) {
      setError(detalleErrorApi(err) || 'No se pudo guardar la cuenta.')
    } finally {
      setOcupado(false)
    }
  }

  function crear(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const datos = Object.fromEntries(new FormData(formulario))
    datos.username = datos.username.trim()
    guardar(() => api.post(ruta, datos), 'Usuario creado.', formulario)
  }

  function cambiar(cuenta, rol, activo) {
    if (!activo && cuenta.activo && !window.confirm('¿Desactivar a ' + cuenta.username + '?')) return
    guardar(() => api.put(ruta + '/' + cuenta.id, { rol, activo }), 'Cuenta actualizada.')
  }

  return (
    <section>
      <h1>Usuarios</h1>
      <form onSubmit={crear} className="row g-3 align-items-end mb-4">
        <label className="col-md-4">Nombre de usuario
          <input className="form-control" name="username" required minLength={3} maxLength={50} />
        </label>
        <label className="col-md-3">Contraseña
          <input className="form-control" type="password" name="password" required
            autoComplete="new-password" minLength={8} maxLength={64} placeholder="Mínimo 8 caracteres" />
        </label>
        <label className="col-md-3">Rol
          <Rol nombre="Rol inicial" name="rol" />
        </label>
        <div className="col-md-2">
          <button className="btn btn-success" disabled={ocupado}>Crear usuario</button>
        </div>
      </form>
      {error && <p role="alert" className="alert alert-danger">{error}</p>}
      {aviso && <p role="status" className="alert alert-success">{aviso}</p>}
      <p>El cambio de rol y la desactivación cierran las sesiones de esa cuenta.</p>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Acción</th></tr></thead>
          <tbody>
            {usuarios.map(u => {
              const propia = usuario.username === u.username
              return (
                <tr key={u.id}>
                  <th scope="row">{u.username}</th>
                  <td><Rol nombre={'Rol de ' + u.username} value={u.rol}
                    disabled={propia || ocupado}
                    onChange={e => cambiar(u, e.target.value, u.activo)} /></td>
                  <td>{u.activo ? 'Activo' : 'Inactivo'}</td>
                  <td>{propia ? 'Tu cuenta' : (
                    <button disabled={ocupado} className="btn btn-outline-secondary"
                      onClick={() => cambiar(u, u.rol, !u.activo)}>
                      {u.activo ? 'Desactivar' : 'Reactivar'}
                    </button>
                  )}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
