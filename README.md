# Rola Sanguchería — Web 3D & Panel Administrador

Página web oficial de **Rola Sanguchería** (El Galpón, Salta) con estética negro mate y crema (`#F5ECD7`), **medallón vinilo 3D giratorio**, **Vitrina 360° interactiva**, armado de pedidos directo a WhatsApp y **Panel de Administración con login seguro**.

## Funciones principales

- **Tienda pública:** Menú por categorías (*Menú Principal*, *Bebidas*, *Extras & Papas*), selector de **7 aderezos**, agregados personalizables, modalidad *Delivery* o *Retiro por el local* y envío del pedido formateado a WhatsApp.
- **Experiencia 3D interactiva:** Medallón de vinilo 3D giratorio con Lado B arrastrable 360°, carrusel cilíndrico **Vitrina 360°** de platos destacados y tarjetas con inclinación 3D en hover.
- **Panel Administrador (`/admin`):** Login con contraseña encriptada (`scrypt`) y cookies `HttpOnly` firmadas, CRUD completo de productos (con subida de fotos), categorías, aderezos, sucursales escalables, registro de pedidos y configuración del negocio.

## Requisitos

- Node.js 20 o superior (`node -v`)

## Instalación y ejecución local

```bash
npm install
npm run dev
```

- **Tienda pública (dev):** `http://localhost:5173`
- **Panel Administrador (dev):** `http://localhost:5173/admin`
- **API Backend:** `http://127.0.0.1:3001`

### Modo producción (un solo servidor)

```bash
npm install
npm run build
npm start
```

Luego abrí `http://127.0.0.1:3001` (y `/admin` para ingresar al panel).

### Publicar en GitHub Pages (gratis, sin servidor)

Este proyecto incluye la carpeta compilada **`docs/`** lista para **GitHub Pages** con rutas relativas (`./`) y modo estático automático (tienda 3D, carrito, envío real a WhatsApp y panel administrador funcional en el navegador):

1. Subí los archivos del proyecto (asegurándote de incluir la carpeta `docs/`).
2. En tu repositorio de GitHub entrá a **Settings → Pages**.
3. En **Build and deployment → Source** dejá **Deploy from a branch**.
4. Elegí Branch **`main`** y carpeta **`/docs`**, luego hacé clic en **Save**.
5. Esperá 1–2 minutos y abrí `https://TU_USUARIO.github.io/TU_REPO/` (el panel admin abre en `#/admin`).

> **Nota:** En GitHub Pages (hosting estático) los cambios que hagas en el Panel Admin se guardan en `localStorage` del navegador actual. Cuando quieras que los cambios se guarden para todos los clientes desde cualquier dispositivo, desplegá el proyecto con `npm start` en un servicio Node (ej. Render o Railway).

## Variables de entorno opcionales (producción / deploy)

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto HTTP del servidor | `3001` |
| `HOST` | Host de escucha (`0.0.0.0` automático si se define `PORT`) | `127.0.0.1` |
| `SESSION_SECRET` | Secreto aleatorio (mínimo 32 caracteres) para firmar cookies de sesión | Auto-generado en `server/data/` |
| `NODE_ENV` | Entorno (`production`) | — |
| `HTTPS` | Poné `true` detrás de HTTPS para activar cookies `Secure` | — |

## Credenciales iniciales de Administrador

Al iniciar por primera vez se crea automáticamente la base inicial en `server/data/db.json` con:

- **Email:** `admin@rolasangucheria.com`
- **Contraseña:** `rola2026`

> Cambiá la contraseña apenas subas el proyecto desde **Panel Admin → Local y Seguridad → Cambiar Contraseña Admin**.

## Estructura del proyecto

```text
rola-sangucheria/
├── dist/            # Compilado de producción generado por Vite
├── public/          # Logo oficial, favicon y fotos del menú
├── server/          # Backend Express, auth, subida de fotos y persistencia
│   ├── auth.js
│   ├── index.js
│   └── store.js
├── src/             # Frontend React + Vite (Tienda, 3D y Panel Admin)
├── index.html
├── package.json
└── vite.config.js
```
