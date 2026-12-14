// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { StoreContext } from '../src/context/store'
import Productos from '../src/pages/Productos'
import Catalogo from '../src/components/Catalogo'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Catálogo veterinario', () => {
  let host, root, store
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    store = {
      productos: [
        { id: 'VA001', descuento: 15, nombre: 'Vacuna canina', categoria: 'Vacunas', descripcion: 'Perros', precio: 12000, stock: 3 },
        { id: 'ME001', nombre: 'Champú', categoria: 'Dermatología', descripcion: 'Piel', precio: 4000, stock: 0 },
      ],
      agregar: vi.fn(), actualizar: vi.fn(),
    }
  })
  afterEach(() => { act(() => root.unmount()); host.remove() })
  function mostrar() {
    act(() => root.render(<MemoryRouter><StoreContext.Provider value={store}>
      <Catalogo><Productos /></Catalogo>
    </StoreContext.Provider></MemoryRouter>))
  }
  function boton(texto) {
    return [...host.querySelectorAll('button')].find(b => b.textContent.trim() === texto)
  }
  it('invita al visitante a iniciar sesión para comprar', () => {
    store.visitante = true
    mostrar()
    expect(host.querySelector('article a[href="/login"]').textContent).toContain('Iniciar sesión')
    expect(boton('Añadir al carrito')).toBeUndefined()
  })
  it('lista los productos del contexto', () => {
    mostrar(); expect(host.querySelectorAll('article').length).toBe(2)
  })
  it('dirige al detalle por código', () => {
    mostrar(); expect(host.querySelector('article a').getAttribute('href')).toBe('/productos/VA001')
  })
  it('muestra la oferta del catálogo original', () => {
    mostrar(); expect(host.querySelector('article').textContent).toContain('$10.200')
  })
  it('agrega al carrito con el precio rebajado', () => {
    mostrar(); boton('Añadir al carrito').click()
    expect(store.agregar).toHaveBeenCalledWith(expect.objectContaining({ precio: 10200 }))
  })
  it('impide agregar productos agotados', () => {
    mostrar(); expect(host.querySelectorAll('article button')[1].disabled).toBe(true)
  })
  it('filtra la categoría elegida', () => {
    mostrar(); act(() => boton('Vacunas').click())
    expect(host.querySelectorAll('article').length).toBe(1)
    expect(host.querySelector('article').textContent).toContain('Vacuna canina')
  })
  it('restablece el listado con Todos', () => {
    mostrar(); act(() => boton('Vacunas').click()); act(() => boton('Todos').click())
    expect(host.querySelectorAll('article').length).toBe(2)
  })
  it('indica la carga antes de recibir la respuesta', () => {
    store.cargando = true; mostrar(); expect(host.querySelector('[role=status]').textContent).toContain('Cargando')
  })
  it('explica un error de conexión', () => {
    store.error = 'Sin conexión'; mostrar(); expect(host.querySelector('[role=alert]').textContent).toContain('Sin conexión')
  })
  it('permite reintentar la consulta', () => {
    store.error = 'Sin conexión'; mostrar(); boton('Reintentar').click()
    expect(store.actualizar).toHaveBeenCalledTimes(1)
  })
})
