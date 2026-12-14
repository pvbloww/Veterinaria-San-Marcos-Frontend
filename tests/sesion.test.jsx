// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import axios from 'axios'
import { AuthProvider } from '../src/context/AuthProvider'
import { useAuth } from '../src/hooks/useAuth'
import ProtectedRoute from '../src/components/ProtectedRoute'
import api, { detalleErrorApi } from '../src/services/api'
import { guardarSesion, leerSesion } from '../src/services/sesionStorage'

const adaptador = api.defaults.adapter
const sesion = { username: 'cliente', rol: 'ADMIN', accessToken: 'anterior', refreshToken: 'previo' }

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
  api.defaults.adapter = adaptador
})

function Cuenta() {
  const { usuario } = useAuth()
  return <p>{usuario?.rol || 'Visitante'}</p>
}

it('consulta al servidor antes de aceptar el rol guardado', async () => {
  guardarSesion(sesion)
  api.defaults.adapter = vi.fn(async config => ({
    config, status: 200, data: { username: 'cliente', rol: 'CLIENTE' },
  }))
  render(<AuthProvider><Cuenta /></AuthProvider>)
  expect(screen.queryByText('ADMIN')).toBeNull()
  await screen.findByText('CLIENTE')
  expect(api.defaults.adapter.mock.calls[0][0].url).toBe('/api/v1/sesion')
})

it('descarta la sesión local si la renovación falla', async () => {
  guardarSesion(sesion)
  vi.spyOn(axios, 'post').mockRejectedValue(new Error('Sesión caducada'))
  api.defaults.adapter = config => Promise.reject({ config, response: { status: 401 } })
  render(<AuthProvider><Cuenta /></AuthProvider>)
  await screen.findByText('Visitante')
  expect(leerSesion()).toBeNull()
})

it('protege la ruta de administración para un cliente', async () => {
  guardarSesion(sesion)
  api.defaults.adapter = async config => ({ config, status: 200, data: { rol: 'CLIENTE' } })
  render(<MemoryRouter initialEntries={['/admin']}><AuthProvider><Routes>
    <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}>Panel</ProtectedRoute>} />
    <Route path="/no-autorizado" element={<p>Sin permiso</p>} />
  </Routes></AuthProvider></MemoryRouter>)
  await screen.findByText('Sin permiso')
  expect(screen.queryByText('Panel')).toBeNull()
})

it('comparte la renovación y escribe una sola vez para dos respuestas 401', async () => {
  guardarSesion(sesion)
  const escritura = vi.spyOn(Storage.prototype, 'setItem')
  const pendiente = Promise.withResolvers()
  const renovar = vi.spyOn(axios, 'post').mockReturnValue(pendiente.promise)
  api.defaults.adapter = vi.fn(async config => {
    if (config.headers.Authorization === 'Bearer anterior') {
      return Promise.reject({ config, response: { status: 401 } })
    }
    return { config, status: 200, data: config.headers.Authorization }
  })
  const peticiones = Promise.all([api.get('/api/v1/sesion'), api.get('/api/v1/productos/historial')])
  await vi.waitFor(() => expect(api.defaults.adapter).toHaveBeenCalledTimes(2))
  pendiente.resolve({ data: { accessToken: 'nuevo', refreshToken: 'rotado' } })
  expect((await peticiones).map(r => r.data)).toEqual(['Bearer nuevo', 'Bearer nuevo'])
  expect(renovar).toHaveBeenCalledTimes(1)
  expect(escritura).toHaveBeenCalledTimes(1)
  expect(leerSesion().refreshToken).toBe('rotado')
})

it('prioriza el motivo de la API y admite el formato anterior', () => {
  const respuesta = data => detalleErrorApi({ response: { data } })
  expect(respuesta({ detail: 'Código en uso', message: 'Conflicto' })).toBe('Código en uso')
  expect(respuesta({ message: 'Stock insuficiente' })).toBe('Stock insuficiente')
})
