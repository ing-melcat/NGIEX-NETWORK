# NGIEX NETWORKS

Identidad de marca, documentación y sitio web modular interactivo para **NGIEX NETWORKS** y sus dos divisiones:

- **NGIEX CLOUD:** Servidores rápidos de alto rendimiento para videojuegos (FiveM, Minecraft, Rust, Assetto Corsa), VPS, dedicados, protección Anti-DDoS y nube administrada.
- **NGIEX CUSTOMS:** Escaneo láser 3D de precisión, ingeniería inversa y fabricación de **refacciones automotrices escasas o descontinuadas**, piezas de tuning a medida en **ASA**, **Fibra de Carbono** y **Fibra de Vidrio (FRP)**, y reconstrucción/personalización de **faros y óptica Bi-LED / DRL**.

## Estructura del repositorio

- **`web-next/`**: Aplicación principal en **Next.js 16 (App Router) + React 19 + React Three Fiber + Drei + GSAP (`ScrollTrigger`) + Motion**. Incluye el portal 50/50 animado por GPU, scrollytelling 3D full-bleed integrado al texto (rack 4U + red global en Cloud; frente de coupé con cavidad vacía + faro gota Bi-LED con barra boomerang DRL y cambio de materiales en vivo en Customs), endpoint `POST /api/quote` y soporte para cargar escaneos reales `.glb` desde `web-next/public/models/`.
- **`docs/`**: Manual de marca ([manual-de-marca.md](docs/manual-de-marca.md)), catálogo de servicios ([catalogo-y-redes.md](docs/catalogo-y-redes.md)) y guía de preservación de diseño ([guia-migracion-nextjs.md](docs/guia-migracion-nextjs.md)).
- **`assets/`**: Logotipos vectoriales SVG monocromáticos y piezas visuales base.
- **`web/`**: Prototipo estático HTML/CSS/Three.js utilizado como referencia base visual.

## Ejecución local (`web-next`)

```bash
cd web-next
npm install
npm run dev
```

Para compilar y correr en modo producción:

```bash
cd web-next
npm run build
npm run start
```

> **Despliegue (Vercel / Cloudflare):** Configurar `Root Directory` apuntando a `web-next`.
