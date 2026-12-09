# Rola Sanguchería — Web & Panel Administrador (v1)

Primera versión funcional y escalable de la página web de **Rola Sanguchería** (El Galpón, Salta), respetando su estética negro mate y crema (`#F5ECD7`), con carta interactiva, selector de aderezos y extras, armado de pedido por WhatsApp, y **Panel de Administración con login seguro**.

## Cómo ejecutar

```bash
npm install
npm run dev
```

- **Tienda pública:** `http://localhost:5173`
- **Panel Administrador (Login):** `http://localhost:5173/admin`
- **API Backend:** `http://127.0.0.1:3001`

Para producción (un solo servidor):

```bash
npm run build
npm start
```
Luego abrí `http://127.0.0.1:3001`.

## Credenciales iniciales de Administrador

- **Email:** `admin@rolasangucheria.com`
- **Contraseña:** `rola2026`

> Desde **Local y Seguridad → Cambiar Contraseña Admin** podés cambiar la clave en cualquier momento. Las contraseñas se almacenan encriptadas con `scrypt` y la sesión utiliza cookies `HttpOnly` firmadas.

## Estructura

- `server/` — API Express, autenticación con cookies firmadas, subida de fotos (`server/uploads/`) y persistencia en `server/data/db.json`.
- `src/` — Frontend React + Vite con la tienda pública (`Storefront.jsx`), personalización con aderezos/extras (`ProductModal.jsx`), carrito con envío a WhatsApp (`CartModal.jsx`), login (`AdminLogin.jsx`) y panel completo (`AdminPanel.jsx`).
- `public/images/` — Logo oficial de Rola Sanguchería y fotos del menú.
