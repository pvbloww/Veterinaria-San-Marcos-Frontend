# Veterinaria San Marcos · Frontend del examen final

Aplicación React con Vite, Axios y React Router. La rama de entrega es `main`. Parte de la [EV3 corregida](https://github.com/JosueAndres1/Veterinaria-San-Marcos-EV3/tree/35e0f0730b4d77030fa6296a0160a364b4982534/Fronted).

## Inicio local

1. Inicia el [backend del examen](https://github.com/pvbloww/Veterinaria-San-Marcos-Backend) en el puerto 8080.
2. Con Node.js 24 LTS, abre PowerShell en esta carpeta y ejecuta los comandos siguientes.

```powershell
npm.cmd ci
npm.cmd run dev -- --port 5173 --strictPort
```

Abre [la tienda](http://localhost:5173). El catálogo y las ofertas son públicos. Para probar las compras usa `cliente` o registra una cuenta. Para gestionar productos, ofertas, usuarios y comprobantes ingresa como `admin`. Las claves iniciales se definen en el backend.

En Linux y macOS usa `npm` en lugar de `npm.cmd`. Para cambiar de servidor define `VITE_API_URL` con el origen de la API, por ejemplo `http://localhost:8080`. Las rutas del cliente ya incluyen `/api/v1`.

## Verificación

```powershell
npm.cmd run test:run
npm.cmd run lint
npm.cmd run build
```

## Documentación

- [Especificación de requisitos](docs/ERS.pdf)
- [Manual de usuario ilustrado](docs/Manual.pdf)
- [Guía de defensa individual](docs/Defensa.pdf)
- [API e integración](https://github.com/pvbloww/Veterinaria-San-Marcos-Backend/tree/main/docs)
