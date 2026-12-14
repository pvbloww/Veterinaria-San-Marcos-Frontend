import { useState } from 'react'
import Catalogo from '../components/Catalogo'
import Admin from './Admin'
import Usuarios from './Usuarios'
import MisCompras from './MisCompras'

export default function PanelAdmin() {
  const [vista, setVista] = useState('Productos')
  return (
    <>
      <nav className="d-flex gap-2 flex-wrap mb-4" aria-label="Administración">
        {['Productos', 'Usuarios', 'Compras'].map(nombre => (
          <button type="button" key={nombre} aria-pressed={vista === nombre}
            className={vista === nombre ? 'btn btn-success' : 'btn btn-outline-success'}
            onClick={() => setVista(nombre)}>{nombre}</button>
        ))}
      </nav>
      {vista === 'Productos' && <Catalogo><Admin /></Catalogo>}
      {vista === 'Usuarios' && <Usuarios />}
      {vista === 'Compras' && <MisCompras todas />}
    </>
  )
}
