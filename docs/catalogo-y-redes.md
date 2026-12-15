# Catálogo de Servicios, Estructura de Precios y Kit de Redes Sociales — NGIEX NETWORKS

Este documento define la oferta comercial, las tarifas de referencia y la estrategia de comunicación digital para las dos divisiones de **NGIEX NETWORKS**: **NGIEX CLOUD** *(alcance global / online)* y **NGIEX CUSTOMS** *(alcance local y nacional / manufactura 3D y tuning automotriz)*.

> Todos los precios en USD están formulados como **estructura sugerida de lanzamiento**. Ajusta los costos base según tu proveedor de nodos bare-metal, tarifa eléctrica, costo local de resina/filamento/fibra y horas-taller de tu ciudad.

---

## 1. División 01 — NGIEX CLOUD *(Global / Online)*

Infraestructura de baja latencia diseñada para comunidades de gaming, desarrolladores y proyectos que exigen estabilidad continua sin sobrecostos de hiperescaladores genéricos.

### 1.1 Planes de Game Servers (Alto Rendimiento)

Orientado a **FiveM, Minecraft (Paper/Forge/Velocity), Rust, Assetto Corsa (CSP/Server), ARK: Survival Ascended, Counter-Strike 2 y Palworld**.

| Plan | Recursos Dedicados | Almacenamiento & Red | Protección & Gestión | Precio Sugerido (USD/mes) | Margen Objetivo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NODE S** | 2 vCPU Alta Frecuencia (Ryzen 9 / EPYC) · 6 GB DDR5 | 50 GB NVMe Gen4 · Tráfico Ilimitado* | Anti-DDoS L3/L4 Automático · Panel Web + SFTP | **$14 – $18** | 45% – 55% |
| **NODE M** | 4 vCPU Alta Frecuencia · 12 GB DDR5 | 100 GB NVMe Gen4 · 1 Gbps Dedicado | Anti-DDoS L3/L4 + Filtros Juego (FiveM/MC) · Backups Diarios | **$28 – $35** | 48% – 58% |
| **NODE L** | 6 vCPU Alta Frecuencia · 24 GB DDR5 | 200 GB NVMe Gen4 · Prioridad de Red | Anti-DDoS L4/L7 Personalizado · IP Dedicada + Staging | **$52 – $65** | 50% – 60% |
| **DEDICATED** | 8–16 Cores Físicos Dedicados · 64–128 GB ECC | 2× 1 TB NVMe RAID-1 · Uplink 10 Gbps | Mitigación Dedicada + Soporte Prioritario < 15 min | **$129 – $210** | 35% – 45% |

*\*Tráfico bajo política de uso justo sin throttling para tráfico legítimo de juego.*

### 1.2 VPS de Ingeniería & Cloud Gestionada

| Plan | Especificación | Casos de Uso Ideales | Precio Sugerido (USD/mes) |
| :--- | :--- | :--- | :--- |
| **CLOUD CORE 01** | 2 vCPU · 4 GB RAM · 60 GB NVMe | Bots de Discord, APIs, Webhooks, Reverse Proxy, Dashboards | **$12** |
| **CLOUD CORE 02** | 4 vCPU · 8 GB RAM · 120 GB NVMe | Bases de datos, contenedores Docker, servidores web, telemetría | **$24** |
| **CLOUD PRO 04** | 8 vCPU · 16 GB RAM · 250 GB NVMe | Clústeres de aplicaciones, pipelines CI/CD, nodos múltiples | **$48** |
| **CLOUD DEDICATED** | Arquitectura a medida (Bare Metal / Cluster) | Redes multi-región, estudios de desarrollo, comunidades >500 jugadores | **Desde $160** |

### 1.3 Servicios Adicionales (Add-ons de Alto Margen)

- **Setup Inicial Profesional (Pago único):** Instalación de base FiveM/ESX/QBCore, Velocity/BungeeCord o Assetto Corsa + optimización de ticks: **$25 – $85**.
- **Anti-DDoS L7 Custom / Reglas Dedicadas:** Filtrado específico para ataques de capa de aplicación o bots de conexión: **+$15 / mes**.
- **Backups Off-Site (30 días de retención):** Réplica cifrada en región secundaria: **+$8 / mes**.
- **Administración Mensual (SysAdmin On-Demand):** Actualizaciones, parches, monitoreo y tuning de base de datos: **$45 – $90 / mes**.

---

## 2. División 02 — NGIEX CUSTOMS *(Local / Nacional — 3D & Automotriz)*

Ingeniería física de precisión: digitalizamos vehículos y componentes reales mediante escaneo 3D para diseñar, validar y fabricar piezas funcionales y estéticas con acabado OEM+ o motorsport.

### 2.1 Escaneo 3D e Ingeniería Inversa

| Nivel de Escaneo | Alcance y Precisión | Entregables | Rango Sugerido (USD) | Tiempo Estimado |
| :--- | :--- | :--- | :--- | :--- |
| **NIVEL 01 · Componente Pequeño** | Molduras interiores, botones, emblemas, soportes, carcasas (< 30 cm) · `0.05 mm` | Malla limpia (`.STL` / `.OBJ`) lista para impresión | **$35 – $65** | 24 – 48 hrs |
| **NIVEL 02 · Subensamble / Faro** | Carcasa completa de faro, consola central, difusor parcial, espejo, toma de aire | Malla + alineación de ejes + CAD básico (`.STEP` opcional) | **$85 – $160** | 2 – 4 días |
| **NIVEL 03 · Sección de Carrocería** | Defensa completa, salpicadera, cofre, cajuela, faldón lateral con puntos de anclaje | Nube procesada + superficie NURBS / `.STEP` para diseño de moldes | **$180 – $350** | 4 – 7 días |
| **NIVEL 04 · Vehículo Completo** | Escaneo exterior completo + vano motor o cabina bajo referencia global | Archivo maestro alineado para kit completo / widebody | **$550 – $950** | 7 – 12 días |

> **Estrategia de enganche:** Si el cliente fabrica la pieza final con NGIEX CUSTOMS, puedes bonificar entre el **30% y el 50%** del costo del escaneo en el presupuesto total de fabricación.

### 2.2 Fórmula de Cotización para Impresión 3D Técnica

Para piezas individuales o prototipos funcionales impresos en 3D, utiliza esta fórmula transparente que protege tus horas de ingeniería:

`Precio Final = (Costo Material × 2.5) + (Horas Máquina × Tarifa Hora) + (Horas CAD / Post-Proceso × Tarifa Taller) + Margen Riesgo`

- **Materiales recomendados:**
  - **ASA Automotriz / ABS-GF:** Tarifa base media-alta (resistencia UV y hasta ~95–100 °C).
  - **PA12-CF / PETG-CF (Nylon con Fibra de Carbono):** Tarifa técnica alta (rigidez estructural en vano motor o soportes).
  - **Resina Ingeniería / Tough / High-Temp:** Para piezas ópticas internas, biseles finos y prototipos de tolerancia estricta.
- **Tarifa máquina sugerida:** $3.50 – $6.00 USD / hora de impresión según volumen y material técnico.
- **Post-proceso (lijado, vaporizado, primer automotriz, pintura monocapa/bicapa):** Cotizar por horas reales ($18 – $30 USD / hr) + insumos.

### 2.3 Matriz Comparativa de Técnicas Automotrices y Tuning

| Técnica / Acabado | Descripción Técnica | Aplicaciones Ideales | Ventajas Clave | Tiempo de Entrega | Rango Orientativo (USD)* |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ASA Automotriz (Impresión 3D + Acabado OEM)** | Polímero termoplástico de ingeniería resistente a radiación UV, lluvia e intemperie sin degradarse | Biseles de tablero, ductos de admisión, pods de medidores, soportes de sensores, tapas, rejillas y logos | Precisión directa de CAD, peso ligero, soporta sol exterior sin deformarse ni amarillear | 3 – 7 días | **$45 – $260** |
| **Fibra de Carbono (Real / Skinning / Infusión)** | Tejido 3K Twill o Forged Carbon sobre núcleo impreso/compuesto o en molde directo de escaneo 3D con resina epóxica UV | Lips frontales, carcasas de espejos, difusores, alerones, insertos de consola, cejas de faro | Estética motorsport premium, rigidez estructural superior, acabado brillo espejo o mate satinado | 7 – 18 días | **$140 – $850+** |
| **Fibra de Vidrio (FRP Profesional)** | Laminado de fibra de vidrio sobre molde fresado/impreso derivado de escaneo 3D, reforzado en puntos de anclaje | Defensas completas, widebody fenders, faldones, scoops de cofre, extensiones de defensa | Alta resistencia al impacto reparable, ideal para piezas grandes y geometrías aerodinámicas complejas | 10 – 21 días | **$180 – $1,100+** |
| **Óptica: Faros & Luces LED** | Apertura térmica/corte limpio, diseño de biseles por escaneo 3D, retrofits Bi-LED/Laser, DRL secuenciales y blackout monocromático | Faros delanteros, calaveras traseras, tercer stop, iluminación interior ambiental integrada | Firma lumínica única de estética OEM+, mayor visibilidad real en carretera y sellado hermético garantizado | 5 – 14 días | **$160 – $750+** |

*\*Los rangos dependen del tamaño de la pieza, complejidad de desmontaje, número de piezas y acabado final (primer listo para pintar, negro piano, mate satinado o barniz cerámico).*

---

## 3. Kit de Redes Sociales & Copywriting

### 3.1 Biografías Listas para Usar

- **Instagram:**
  > **NGIEX NETWORKS**
  > Ingeniería digital & física de precisión.
  > Cloud & Game Servers (Global) → `@ngiex.cloud`
  > Escaneo 3D · Carbono · ASA · Faros LED → `@ngiex.customs`
  > Cotizaciones e infraestructura ↓

- **TikTok:**
  > Del servidor al asfalto.
  > Cloud / Game Servers · Escaneo 3D · Piezas Automotrices & LED.
  > Cotiza tu proyecto en el enlace.

- **X (Twitter):**
  > NGIEX NETWORKS — Infraestructura Cloud de baja latencia + Manufactura 3D y Tuning Automotriz por escaneo de precisión. Global & Local.

- **Discord (Descripción de Servidor Oficial):**
  > Bienvenido al ecosistema **NGIEX NETWORKS**. Soporte técnico 24/7 para nodos **NGIEX CLOUD** (FiveM, Minecraft, Rust, VPS) y seguimiento de proyectos físicos **NGIEX CUSTOMS** (Escaneo 3D, Impresión ASA/CF, FRP y Faros LED). Abre un ticket según tu división.

- **WhatsApp Business (Perfil de Empresa):**
  > **NGIEX NETWORKS** | Cloud Infrastructure & 3D Automotive Engineering.
  > Atendemos proyectos de servidores globales (Cloud/Gaming) y fabricación automotriz a medida por escaneo 3D (ASA, Fibra de Carbono, Fibra de Vidrio y Faros LED). Escríbenos qué necesitas cotizar.

### 3.2 Pilares de Contenido (Estética Minimalista Premium)

1. **Del Escaneo al Objeto Real (Process Reels):** Time-lapses limpios mostrando la malla 3D en pantalla pasando directo a la pieza física instalada en el auto, con cortes secos y luz dramática.
2. **Ingeniería de Materiales:** Micro-explicaciones técnicas sobre por qué usar **ASA** en lugar de PLA en un auto al sol, o cuándo conviene **Fibra de Carbono** vs **FRP**.
3. **Firma Lumínica & Óptica:** Encendidos en estudio oscuro mostrando la transición limpia de DRL LED blanco puro sobre carcasa blackout.
4. **Arquitectura Cloud sin Ruido:** Capturas minimalistas de telemetría real (latencia < 25ms, 0% packet loss, uso de NVMe) explicadas para dueños de servidores FiveM/Rust/Assetto Corsa.
5. **Antes vs. Después (OEM+):** Detalles milimétricos de ajuste en carrocería donde no se notan uniones improvisadas.

**Dirección Visual para Fotos/Video (Estilo 3A Estudio Oscuro Dramático · 100% Monocromático):** Fondos oscuros mate, iluminación lateral controlada (*rim light*) destacando fibra de carbono y aluminio anodizado, cero colores neón ni stickers llamativos; en carruseles gráficos sobre fondo claro (`2B`), usar tarjetas limpias con wordmark tipográfico `NGIEX NETWORKS` (`1B`) y priorizar sonido mecánico real (clics de ajuste, escáner, encendido limpio de LED blanco, teclado mecánico).

### 3.3 Seis Publicaciones de Lanzamiento Listas para Publicar

#### Post 01 — Manifiesto de Marca *(Carrusel / Reel de lanzamiento)*
> **Visual:** Wordmark tipográfico `NGIEX NETWORKS` (con corte en la `X`) grabado sobre placa anodizada negra junto a fibra de carbono, corte a servidor rack negro mate y corte a faro LED blanco óptico.
> **Copy:**
> La ingeniería no entiende de fronteras entre lo digital y lo físico.
> Presentamos **NGIEX NETWORKS**: un ecosistema construido bajo una sola obsesión — la precisión.
>
> **01 / NGIEX CLOUD** — Servidores de videojuegos de alta frecuencia, VPS NVMe y protección Anti-DDoS real. Alcance global.
> **02 / NGIEX CUSTOMS** — Escaneo 3D automotriz, impresión técnica en ASA, fibra de carbono, FRP y faros LED a medida.
>
> De la nube al asfalto. Cotiza tu próximo proyecto en el enlace de la bio.
> `#NGIEXNetworks #Ingenieria3D #CloudGaming #AutomotiveDesign #OEMPlus`

#### Post 02 — NGIEX CLOUD *(Game Servers sin lag)*
> **Visual:** Panel oscuro minimalista mostrando ping estable y especificaciones Ryzen / NVMe.
> **Copy:**
> Tu comunidad no abandona un servidor por falta de contenido. Lo abandona por los tirones, el lag y las caídas en hora pico.
>
> En **NGIEX CLOUD** operamos sobre procesadores de alta frecuencia, discos NVMe Gen4 y mitigación Anti-DDoS pensada para **FiveM, Minecraft, Rust y Assetto Corsa**.
> Sin sobreventa. Sin excusas.
>
> Escríbenos **"CLOUD"** por DM y dimensionamos el nodo exacto para tus jugadores.
> `#NGIEXCloud #FiveMHosting #MinecraftServer #GameServers #Infraestructura`

#### Post 03 — Escaneo 3D Automotriz *(El fin de adaptar a ciegas)*
> **Visual:** Escáner láser pasando sobre el frente de un auto con la malla 3D apareciendo en paralelo.
> **Copy:**
> Cortar y probar "al tanteo" quedó en el pasado.
> Con escaneo 3D de alta precisión (`0.05 mm`) capturamos cada línea de tu vehículo antes de fabricar un solo milímetro de material.
>
> Resultado: piezas que respetan las tolerancias originales de fábrica, con ajuste limpio desde el primer montaje.
>
> ¿Tienes una pieza rota, descontinuada o un proyecto único en mente? Envíanos foto y modelo de tu auto.
> `#NGIEXCustoms #Escaneo3D #IngenieriaInversa #TuningDePrecision`

#### Post 04 — Comparativa de Materiales: ASA vs. Fibra de Carbono vs. FRP
> **Visual:** 3 placas o piezas idénticas lado a lado sobre fondo negro mate con etiquetas técnicas.
> **Copy:**
> No todas las piezas de tu auto necesitan el mismo material. Elegir bien ahorra peso, dinero y dolores de cabeza:
>
> **01 · ASA Automotriz:** Resistencia UV y térmica superior al ABS estándar. Ideal para biseles, soportes, rejillas y ductos funcionales.
> **02 · Fibra de Carbono:** Rigidez extrema, peso mínimo y presencia motorsport real.
> **03 · Fibra de Vidrio (FRP):** La solución inteligente para piezas de gran formato como lips, defensas y faldones reparables.
>
> En **NGIEX CUSTOMS** diseñamos el archivo una vez y lo fabricamos en la técnica que tu proyecto exige.
> `#Manufactura3D #FibraDeCarbono #ASA #Automotriz`

#### Post 05 — Faros Personalizados & Óptica LED
> **Visual:** Toma macro en cuarto oscuro de un faro abierto/personalizado encendiendo DRL blanco puro sin deslumbramiento.
> **Copy:**
> La mirada de un proyecto lo cambia todo.
> Diseñamos biseles internos por escaneo 3D, integramos proyectores Bi-LED de alto rendimiento y desarrollamos firmas lumínicas DRL limpias — sin cables expuestos ni sellados improvisados.
>
> Estética OEM+, visibilidad superior de noche.
> Agenda revisión de tus faros por mensaje directo.
> `#FarosLED #Retrofit #IluminacionAutomotriz #NGIEXCustoms`

#### Post 06 — Caso de Estudio / Detrás de Ingeniería
> **Visual:** Secuencia de 4 fotos: 1) Pieza original/hueco vacío, 2) Modelo CAD, 3) Pieza recién salida/laminada, 4) Montaje final limpio.
> **Copy:**
> De una idea en papel a una pieza real instalada en menos de dos semanas.
> Así trabajamos cada encargo en **NGIEX CUSTOMS**:
> 01. Digitalización exacta del área en el vehículo.
> 02. Modelado CAD respetando fijaciones OEM.
> 03. Fabricación en ASA / Carbono / FRP.
> 04. Acabado y validación final en sitio.
>
> ¿Qué pieza te gustaría fabricar primero? Te leemos en los comentarios.

### 3.4 Plantillas de Respuesta Rápida (DM / WhatsApp)

#### Plantilla A — Consulta NGIEX CLOUD
> Hola, gracias por contactar a **NGIEX CLOUD**.
> Para recomendarte el nodo exacto sin hacerte pagar de más, confírmanos estos 3 datos:
> 1. **Juego o aplicación** (ej. FiveM, Minecraft, Rust, VPS web).
> 2. **Jugadores simultáneos o carga estimada** + cantidad aproximada de mods/scripts.
> 3. **Región principal de tus usuarios** (Norteamérica, Latam, Europa).
> Con eso te compartimos el plan ideal y activación inmediata.

#### Plantilla B — Consulta NGIEX CUSTOMS (3D & Automotriz)
> Hola, gracias por contactar a **NGIEX CUSTOMS**.
> Para darte una cotización precisa de ingeniería y fabricación, envíanos por favor:
> 1. **Vehículo** (marca, modelo y año) o si es una pieza independiente.
> 2. **Qué servicio buscas** (Escaneo 3D, Impresión técnica, Pieza exterior/interior o Faros/LED).
> 3. **Acabado de preferencia** (ASA, Fibra de Carbono, Fibra de Vidrio o por definir según uso).
> 4. **1 o 2 fotos o medidas aproximadas** de referencia.
> Revisamos viabilidad técnica y te respondemos con tiempos y rango de inversión.
