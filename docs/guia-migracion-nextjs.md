# Guía de Preservación de Diseño y Migración a Next.js + R3F (`NGIEX NETWORKS`)

Esta guía establece las reglas visuales, de arquitectura, rendimiento en Firefox y flujo 3D para migrar el sitio estático (`web/`) hacia **Next.js 16 (App Router) + React 19 + React Three Fiber (`R3F` + `Drei`) + GSAP (`ScrollTrigger`) + Motion (`motion/react`)** en `web-next/`, conservando al **100%** el sistema visual aprobado y manteniendo `web/` intacto como referencia base.

---

## 1. Tokens Visuales Innegociables (`2B Swiss Light × 3A Dark Studio`)

La identidad gráfica de **NGIEX NETWORKS** es **100% monocromática** en UI y marca, con alto contraste arquitectónico entre lienzo claro editorial y módulos técnicos oscuros.

### Paleta exacta
| Token CSS | Valor | Uso |
| :--- | :--- | :--- |
| `--bg-canvas` | `#f5f5f7` | Fondo base de divisiones (`Cloud` y `Customs`) |
| `--bg-paper` | `#ffffff` | Tarjetas de planes, formularios, botones outline claros |
| `--line-light` | `rgba(9, 9, 11, 0.11)` | Líneas `1px` sobre fondo claro |
| `--ink-black` | `#09090b` | Títulos, texto principal, acento sólido sobre claro |
| `--ink-muted` | `#52525b` | Subtítulos, cuerpo de texto |
| `--ink-subtle` | `#71717a` | Metadatos y etiquetas secundarias |
| `--dark-canvas` | `#0d0d10` | Fondo de portal, explorador de materiales, visor 3D, resumen y footer |
| `--dark-surface` | `#151519` | Botones/superficies secundarias en bloques oscuros |
| `--line-dark` | `rgba(255, 255, 255, 0.12)` | Líneas `1px` sobre fondo oscuro |
| `--dark-text` | `#fafafa` | Texto principal sobre oscuro |
| `--dark-silver` | `#d4d4dc` | Textos secundarios sobre oscuro |
| `--dark-muted` | `#9898a2` | Etiquetas tenues en bloques oscuros y footer |

### Tipografía
- **Display / Títulos (`--font-display`):** `Plus Jakarta Sans` (pesos `500`, `600`, `700`), cargada vía `next/font/google` (`--font-jakarta`).
- **Cuerpo / UI (`--font-sans`):** `DM Sans` (pesos `400`, `500`, `600`), cargada vía `next/font/google` (`--font-dm`).
- **Datos técnicos puntuales (`--font-mono`):** `IBM Plex Mono` (pesos `400`, `500`), cargada vía `next/font/google` (`--font-plex-mono`).

### Disciplina Arquitectónica y Reglas Anti-IA (`natural-ui-craft`)
- **Radios afilados obligatorios:** `--radius-sm: 2px`, `--radius-md: 4px`, `--radius-lg: 4px`.
  - **PROHIBIDO** usar tarjetas, botones o píldoras redondeadas tipo SaaS de `16px` o `999px` (única excepción autorizada: `.divider-handle` circular de `44x44px` en el centro del portal).
- **PROHIBIDO instalar o activar Tailwind CSS Preflight**, ya que altera márgenes, `<details>`, bordes y tipografías base del sistema suizo.
- **Sin relleno artificial:** Cero párrafos inflados arriba/abajo de encabezados, cero cruces decorativas `+`, cero brillos/spotlights siguiendo el puntero, y cero bloques `<pre>` ASCII en el resumen de cotización (usar siempre filas clave-valor `.summary-row`).
- **Cero numeración explícita (`01`, `02`, `03`, `04`) en tarjetas, pasos o controles:** El orden, jerarquía y secuencia se comunican mediante la propia arquitectura de la UI (trazos guía en tarjetas, rieles horizontales continuos con nodos cuadrados y barra silenciosa de progreso), nunca numerando bloques en texto.
- **Scrollytelling 3D 100% integrado (Seamless Full-Bleed Canvas):** Prohibido encerrar el `<Canvas>` en ventanas, tarjetas con borde, grillas de piso recortadas (`gridHelper`) o barras tipo reproductor (`"Arrastra para girar"`, `"Vista 3D interactiva"`, botones `01..04`). El `<Canvas>` comparte el mismo color `#0d0d10` de la sección a pantalla completa (`100vw × calc(100dvh - 66px)`) mientras los textos y controles fluyen naturalmente sobre el mismo espacio.
- **Grids obligatorios:**
  - *Qué fabricamos* (`Customs`): `.capabilities-grid` de **4 columnas** en escritorio.
  - *Qué alojamos* y *Planes* (`Cloud`): `.services-3-grid` y `.plans-grid` de **3 columnas** en escritorio.
  - *Galería* (`Customs`): `.brand-gallery` uniforme de **3 columnas** con relación **`16:10`**.
- **Orden estricto del CSS:** Las reglas `@media (max-width: 1024px)` y `@media (max-width: 768px)` deben permanecer **siempre al final** de `globals.css` (y `@media (max-width: 768px)` al final de `portal.css`) para no romper la cascada responsiva.

---

## 2. Coreografía de Transiciones Simultáneas Sin Recarga (6 Direcciones)

El componente cliente `NgiexStageShell` administra el montaje simultáneo de la vista saliente y la entrante con `motion/react` (`0.42s`, curva `cubic-bezier(0.16, 1, 0.3, 1)`), replicando las 6 direcciones exactas sin recargar el navegador:

1. **`/` → `/cloud` (`sweep-right`):** La cortina derecha del portal se desplaza a `translate3d(100%, 0, 0)`, el portal sale completo hacia la derecha (`+100%`) y `Cloud` entra simultáneamente desde `-8%` hasta `0%`.
2. **`/` → `/customs` (`sweep-left`):** La cortina derecha del portal cubre hacia `translate3d(0%, 0, 0)`, el portal sale completo hacia la izquierda (`-100%`) y `Customs` entra simultáneamente desde `+8%` hasta `0%`.
3. **`/cloud` → `/` (`return-from-cloud`):** `Cloud` sale hacia la **IZQUIERDA** (`-100%`) mientras el portal debajo inicia con `data-unfold="left"` y se despliega al centro (`50%`).
4. **`/customs` → `/` (`return-from-customs`):** `Customs` sale hacia la **DERECHA** (`+100%`) mientras el portal debajo inicia con `data-unfold="right"` y se despliega al centro (`50%`).
5. **`/cloud` ↔ `/customs` (`push-left` / `push-right`):** Empuje simultáneo entre divisiones (entrante al frente `±100% → 0%`; saliente atrás `0% → ∓18%` con opacidad `0.4`).
6. **Carga directa por URL (`/`, `/cloud`, `/customs`):** Renderiza directo la vista solicitada sin animación de barrido inicial.

---

## 3. Reglas de Rendimiento 60 FPS en Firefox

Para mantener suavidad real en Firefox (WebRender) tanto en el portal como en páginas largas con WebGL:

- **Cortina GPU por contra-traslación:** En el portal se usan `.portal-right` (`translate3d(X%, 0, 0)`) + `.portal-right-inner` (`translate3d(-X%, 0, 0)`). **CERO** `@property`, **CERO** `clip-path` animado, **CERO** `filter` CSS en imágenes y **CERO** `backdrop-filter` sobre `.site-header` o `.divider-handle`.
- **Pausa inmediata de WebGL al transicionar:** En el frame 0 de cualquier cambio de vista (`isTransitioning = true`), el `<Canvas>` saliente pasa de inmediato a `frameloop="never"`.
- **Congelación de altura saliente:** Al salir de `Cloud` o `Customs` estando con scroll, la capa saliente se fija a `height: 100dvh; overflow: hidden` y conserva su posición visual asignando `el.scrollTop = savedScrollY` en `useLayoutEffect` (nunca se anima una textura de `4700px`). El nuevo `<Canvas>` entra activo recién al concluir los `420ms` de transición.
- **Límites estrictos en React Three Fiber:**
  - `dpr={[1, 1.5]}`
  - `gl={{ antialias: true, alpha: false, powerPreference: "high-performance", stencil: false }}`
  - **CERO** llamadas a `setState` dentro de `useFrame` o `ScrollTrigger.onUpdate`: animar por `useRef` mutables a 60 FPS y actualizar estado de React solo cuando cambia el índice entero del paso (`0..3`), el material seleccionado o el modo de luz.
  - **CERO** `transmission > 0` en `MeshPhysicalMaterial` (evita doble pase de renderizado por frame en Firefox). Usar mica transparente de un solo pase (`transparent: true, opacity: 0.2, clearcoat: 1.0`).
  - Pausar `frameloop` automáticamente cuando el visor sale del viewport (`IntersectionObserver`) o cuando la pestaña está oculta (`visibilitychange`).

---

## 4. Arquitectura Next.js + R3F + GSAP + Motion (`web-next/`)

```text
web-next/
├─ next.config.mjs                 # transpilePackages: ['three'], rewrites .html -> App Router
├─ public/
│  ├─ assets/                      # Fotos y SVGs monocromáticos verificados
│  └─ models/                      # Carpeta lista para futuros escaneos .glb reales del taller
└─ src/
   ├─ app/
   │  ├─ layout.tsx                # Carga Plus Jakarta Sans, DM Sans, IBM Plex Mono + CSS global
   │  ├─ page.tsx                  # Ruta / (Portal 50/50)
   │  ├─ cloud/page.tsx            # Ruta /cloud (NGIEX CLOUD)
   │  ├─ customs/page.tsx          # Ruta /customs (NGIEX CUSTOMS)
   │  └─ api/quote/route.ts        # Endpoint POST /api/quote listo para DB/WhatsApp/pagos
   ├─ styles/
   │  ├─ globals.css               # Diseño suizo 1:1 + controles HUD afilados del visor 3D
   │  └─ portal.css                # Cortina compositor 50/50 + responsive móvil
   ├─ data/
   │  ├─ cloudCatalog.ts           # Planes, categorías, pasos 3D y FAQ de Cloud
   │  └─ customsCatalog.ts         # Materiales (ASA/Carbono/FRP/LED), refacciones escasas y FAQ
   ├─ lib/cad/
   │  └─ coupeHeadlightCad.ts      # Geometría compartida auto + cavidad + faro gota Bi-LED/DRL + texturas
   └─ components/
      ├─ NgiexStageShell.tsx       # Router visual simultáneo con Motion y pausa WebGL frame-0
      ├─ PortalView.tsx            # Menú 50/50 interactivo con atajos de teclado
      ├─ CloudView.tsx             # División CLOUD completa + cotizador
      ├─ CustomsView.tsx           # División CUSTOMS (refacciones escasas/tuning) + sincronización material
      └─ three/
         ├─ ScrollyStage3D.tsx           # Canvas R3F + GSAP ScrollTrigger + HUD 3D (pills, material, luz)
         ├─ CustomsCarHeadlightScene.tsx # Escena 3D coche + escaneo hueco + faro boomerang DRL
         └─ CloudRackScene.tsx           # Escena 3D rack 4U + NVMe + escudo Anti-DDoS + globo red
```

---

## 5. Cómo Cargar Futuros Escaneos 3D Reales de Taller (`.glb`)

1. Exporta el escaneo optimizado de tu pieza desde tu software de escáner o Blender en formato **`.glb`** (recomendado `< 5 MB`, pivote centrado en `(0, 0, 0)`).
2. Coloca el archivo dentro de `web-next/public/models/`, por ejemplo: `web-next/public/models/faro-cobalt.glb`.
3. En `CustomsCarHeadlightScene.tsx`, el componente acepta la prop opcional `customGlbUrl?: string`. Al pasar `customGlbUrl="/models/faro-cobalt.glb"`, un subcomponente con `useGLTF(customGlbUrl)` de `@react-three/drei` monta tu malla real dentro del mismo rig de los 4 pasos (escaneo láser, wireframe, cambio de material y montaje). Si `customGlbUrl` no se envía, se renderiza la geometría CAD paramétrica de alta precisión (frente de coupé + cavidad vacía + faro gota Bi-LED con barra boomerang DRL).
