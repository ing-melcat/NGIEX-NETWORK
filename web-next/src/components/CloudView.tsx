"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CLOUD_CATALOG,
  CLOUD_FAQS,
  CLOUD_SCROLLY_STEPS,
  type CloudCategoryKey
} from "@/data/cloudCatalog";
import type { TransitionDir, ViewKey } from "./NgiexStageShell";
import { DynamicScrollyStage3D } from "./three/DynamicScrollyStage3D";

interface CloudViewProps {
  onNavigate: (targetView: ViewKey, dir: TransitionDir) => void;
  isTransitioning: boolean;
}

export function CloudView({ onNavigate, isTransitioning }: CloudViewProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<CloudCategoryKey>("games");
  const [settling, setSettling] = useState(false);

  // Quote Form State
  const [category, setCategory] = useState("Game Servers");
  const [plan, setPlan] = useState("NODE M (4 vCPU · 12 GB RAM · $28–$35/mes)");
  const [workload, setWorkload] = useState("FiveM (RP / Racing)");
  const [region, setRegion] = useState("Norteamérica");
  const [addons, setAddons] = useState<string[]>([]);
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [notes, setNotes] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const currentCatalog = CLOUD_CATALOG[activeTab];

  // Scroll progress fallback for browsers without animation-timeline: scroll()
  useEffect(() => {
    if (isTransitioning) return;
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()")) return;
    const bar = progressBarRef.current;
    if (!bar) return;

    let scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    let rafId = 0;

    const updateBounds = () => {
      scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const render = () => {
      rafId = 0;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(render);
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateBounds) : null;
    ro?.observe(document.documentElement);
    window.addEventListener("resize", updateBounds, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    render();

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateBounds);
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isTransitioning]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen) setDrawerOpen(false);
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [drawerOpen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const quoteData = useMemo(() => {
    const rows = [
      { label: "Servicio", value: category },
      { label: "Juego o uso", value: workload },
      { label: "Plan", value: plan },
      { label: "Región", value: region },
      { label: "Extras", value: addons.length ? addons.join(", ") : "Ninguno" },
      { label: "Nombre", value: clientName.trim() || "Por definir" },
      { label: "Contacto", value: clientContact.trim() || "Por definir" },
      { label: "Notas", value: notes.trim() || "Sin notas adicionales" }
    ];
    const plainText = ["Solicitud — NGIEX Cloud", "", ...rows.map((r) => `${r.label}: ${r.value}`)].join(
      "\n"
    );
    return { subject: "Cotización NGIEX Cloud", rows, plainText };
  }, [category, workload, plan, region, addons, clientName, clientContact, notes]);

  function showToast(msg: string) {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  }

  function handleTabChange(key: CloudCategoryKey) {
    setActiveTab(key);
    setSettling(false);
    requestAnimationFrame(() => setSettling(true));
  }

  function handleChoosePlan(quoteValue: string, catKey: CloudCategoryKey) {
    setCategory(CLOUD_CATALOG[catKey].selectLabel);
    setPlan(quoteValue);
    document.getElementById("cotizar")?.scrollIntoView({ behavior: "smooth" });
  }

  function toggleAddon(val: string) {
    setAddons((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  }

  async function copyQuoteSummary() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(quoteData.plainText);
      } else {
        throw new Error("Fallback");
      }
      showToast("Resumen copiado");
    } catch {
      const helper = document.createElement("textarea");
      helper.value = quoteData.plainText;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      document.body.removeChild(helper);
      showToast("Resumen copiado");
    }

    fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        division: "cloud",
        subject: quoteData.subject,
        rows: quoteData.rows,
        plainText: quoteData.plainText,
        timestamp: new Date().toISOString()
      })
    }).catch(() => {});
  }

  const encodedText = encodeURIComponent(quoteData.plainText);
  const encodedSubject = encodeURIComponent(quoteData.subject);

  return (
    <div className={`view-division${isTransitioning ? " is-animating" : ""}`}>
      <header className="site-header" id="top">
        <div className="container header-inner">
          <div className="header-left">
            <a
              href="/"
              className="portal-back"
              data-transition="return-from-cloud"
              aria-label="Volver al menú principal de NGIEX NETWORKS"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("portal", "return-from-cloud");
              }}
            >
              &larr; NGIEX
            </a>
            <a href="#top" className="division-wordmark" aria-current="page" aria-label="NGIEX CLOUD">
              <span aria-hidden="true">
                NGIE<span className="sliced-x">X</span>
              </span>
              <span className="division-sub" aria-hidden="true">
                CLOUD
              </span>
            </a>
          </div>

          <nav className="nav-desktop" aria-label="Navegación NGIEX CLOUD">
            <a href="#servicios">Servicios</a>
            <a href="#planes">Planes</a>
            <a href="#proceso">Cómo funciona</a>
            <a href="#preguntas">Preguntas</a>
            <a
              href="/customs"
              className="nav-switch"
              data-transition="push-left"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("customs", "push-left");
              }}
            >
              Customs &rarr;
            </a>
          </nav>

          <div className="header-actions">
            <a href="#cotizar" className="btn btn-primary btn-sm">
              Cotizar
            </a>
            <button
              type="button"
              className="menu-toggle"
              id="menu-toggle"
              aria-label="Abrir menú"
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
              onClick={() => setDrawerOpen((o) => !o)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        <div className="mobile-drawer" id="mobile-drawer" hidden={!drawerOpen}>
          <div className="container mobile-drawer-inner">
            <a
              href="/"
              className="mobile-link"
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                onNavigate("portal", "return-from-cloud");
              }}
            >
              &larr; Volver al menú principal
            </a>
            <a href="#servicios" className="mobile-link" onClick={() => setDrawerOpen(false)}>
              Servicios
            </a>
            <a href="#planes" className="mobile-link" onClick={() => setDrawerOpen(false)}>
              Planes y precios
            </a>
            <a href="#proceso" className="mobile-link" onClick={() => setDrawerOpen(false)}>
              Cómo funciona
            </a>
            <a href="#preguntas" className="mobile-link" onClick={() => setDrawerOpen(false)}>
              Preguntas frecuentes
            </a>
            <a
              href="/customs"
              className="mobile-link"
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                onNavigate("customs", "push-left");
              }}
            >
              Ir a NGIEX CUSTOMS &rarr;
            </a>
            <a
              href="#cotizar"
              className="btn btn-primary mobile-cta"
              onClick={() => setDrawerOpen(false)}
            >
              Cotizar servidor
            </a>
          </div>
        </div>

        <div className="scroll-progress" ref={progressBarRef} id="scroll-progress" aria-hidden="true" />
      </header>

      <main>
        {/* Hero NGIEX CLOUD */}
        <section className="hero-section">
          <div className="container">
            <div className="hero-grid hero-split">
              <div className="hero-main">
                <h1 className="hero-title">Servidores rápidos para tus juegos y proyectos.</h1>
                <p className="hero-subtitle">
                  Infraestructura en línea 24/7 sin lag ni sobreventa para comunidades gaming, bots,
                  webs y apps.
                </p>
                <div className="hero-cta-row">
                  <a href="#planes" className="btn btn-primary">
                    Ver planes &rarr;
                  </a>
                  <a href="#cotizar" className="btn btn-outline">
                    Cotizar
                  </a>
                </div>

                <dl className="hero-mini-specs" aria-label="Ventajas principales">
                  <div>
                    <dt>Disponibilidad</dt>
                    <dd>En línea 24/7</dd>
                  </div>
                  <div>
                    <dt>Conexión</dt>
                    <dd>Sin lag · Global</dd>
                  </div>
                  <div>
                    <dt>Seguridad</dt>
                    <dd>Protección Anti-DDoS</dd>
                  </div>
                  <div>
                    <dt>Despliegue</dt>
                    <dd>Activación rápida</dd>
                  </div>
                </dl>
              </div>

              <div className="hero-media-card">
                <img
                  src="/assets/hero-cloud-hardware.jpg"
                  alt="Servidores rack de alto rendimiento NGIEX CLOUD"
                  fetchPriority="high"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Servicios Cloud */}
        <section className="section" id="servicios">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Qué alojamos</h2>
              </div>
            </div>

            <div className="services-3-grid">
              <article className="cap-card reveal">
                <h3>Servidores de Videojuegos</h3>
                <p>
                  Potencia real en procesador para jugar sin tirones en hora pico con mods o muchos
                  jugadores.
                </p>
                <span className="cap-spec">FiveM · Minecraft · Rust · Assetto Corsa</span>
              </article>

              <article className="cap-card reveal">
                <h3>VPS y Dedicados</h3>
                <p>
                  Servidores privados con almacenamiento veloz para tus páginas web, bots de Discord
                  y bases de datos.
                </p>
                <span className="cap-spec">Linux · Docker · Windows</span>
              </article>

              <article className="cap-card reveal">
                <h3>Cloud Administrada</h3>
                <p>
                  Nosotros nos encargamos de instalar, proteger, respaldar y mantener tu
                  infraestructura siempre al día.
                </p>
                <span className="cap-spec">Soporte directo · Respaldos</span>
              </article>
            </div>
          </div>
        </section>

        {/* Interactive 3D Scrollytelling (R3F + GSAP) */}
        <DynamicScrollyStage3D
          mode="cloud"
          sectionTitle="Tu servidor por dentro"
          steps={CLOUD_SCROLLY_STEPS}
          isTransitioning={isTransitioning}
        />

        {/* Planes y Precios */}
        <section className="section cloud-section" id="planes">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Planes y precios</h2>
              </div>
              <div className="tab-group" role="tablist" aria-label="Categorías NGIEX CLOUD">
                {(Object.keys(CLOUD_CATALOG) as CloudCategoryKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={`tab-btn${activeTab === key ? " is-active" : ""}`}
                    role="tab"
                    aria-selected={activeTab === key}
                    onClick={() => handleTabChange(key)}
                  >
                    {CLOUD_CATALOG[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="cloud-meta-bar">
              <p id="cloud-category-desc" className="cloud-desc">
                {currentCatalog.description}
              </p>
              <div className="game-tags" id="cloud-tags" aria-label="Compatibilidad">
                {currentCatalog.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className={`plans-grid${settling ? " is-settling" : ""}`} id="cloud-plans-grid">
              {currentCatalog.plans.map((p) => (
                <article
                  key={p.code}
                  className={`plan-card${p.featured ? " is-featured" : ""} reveal`}
                >
                  <div className="plan-top">
                    <span className="plan-code">{p.code}</span>
                    <span className="plan-badge">{p.badge}</span>
                  </div>
                  <div className="plan-price">{p.price}</div>
                  <div className="plan-period">{p.period}</div>
                  <ul className="plan-specs">
                    {p.specs.map((spec) => (
                      <li key={spec}>{spec}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className={`btn ${p.featured ? "btn-light-solid" : "btn-primary"}`}
                    onClick={() => handleChoosePlan(p.quoteValue, activeTab)}
                  >
                    Elegir plan &rarr;
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section className="section" id="proceso">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Cómo funciona</h2>
              </div>
            </div>

            <div className="services-3-grid process-3-grid">
              <article className="process-step reveal">
                <span className="process-marker" aria-hidden="true" />
                <h3>Elige tu juego o uso</h3>
                <p>
                  Nos dices cuántos jugadores esperas o qué proyecto quieres correr y en qué región
                  están tus usuarios.
                </p>
              </article>
              <article className="process-step reveal">
                <span className="process-marker" aria-hidden="true" />
                <h3>Preparamos tu servidor</h3>
                <p>
                  Asignamos procesador rápido, almacenamiento veloz y protección contra ataques desde
                  el primer minuto.
                </p>
              </article>
              <article className="process-step reveal">
                <span className="process-marker" aria-hidden="true" />
                <h3>Entras a jugar o publicar</h3>
                <p>
                  Recibes acceso total a tu panel de control y soporte directo si necesitas ayuda o
                  crecer de plan.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Preguntas frecuentes */}
        <section className="section" id="preguntas" aria-labelledby="faq-cloud-heading">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title" id="faq-cloud-heading">
                  Preguntas frecuentes
                </h2>
              </div>
            </div>

            <div className="faq-list reveal">
              {CLOUD_FAQS.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <div className="faq-body">
                    <p>{item.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Cotizador exclusivo NGIEX CLOUD */}
        <section className="section quote-section" id="cotizar">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Cotiza tu servidor</h2>
              </div>
            </div>

            <div className="quote-layout reveal">
              <form className="quote-form" id="quote-form" noValidate>
                <div className="field-row">
                  <div className="field-group">
                    <label htmlFor="cloud-category" className="field-label">
                      Servicio
                    </label>
                    <select
                      id="cloud-category"
                      className="field-input"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="Game Servers">Game Servers</option>
                      <option value="VPS & Dedicados">VPS &amp; Dedicados</option>
                      <option value="Cloud Privada">Cloud Privada</option>
                    </select>
                  </div>
                  <div className="field-group">
                    <label htmlFor="cloud-plan" className="field-label">
                      Plan
                    </label>
                    <select
                      id="cloud-plan"
                      className="field-input"
                      value={plan}
                      onChange={(e) => setPlan(e.target.value)}
                    >
                      <option value="NODE S (2 vCPU · 6 GB RAM · $14–$18/mes)">
                        NODE S (2 vCPU · 6 GB · $14–$18/mes)
                      </option>
                      <option value="NODE M (4 vCPU · 12 GB RAM · $28–$35/mes)">
                        NODE M (4 vCPU · 12 GB · $28–$35/mes)
                      </option>
                      <option value="NODE L (6 vCPU · 24 GB RAM · $52–$65/mes)">
                        NODE L (6 vCPU · 24 GB · $52–$65/mes)
                      </option>
                      <option value="DEDICATED (8-16 Cores · 64+ GB · $129+/mes)">
                        DEDICATED (Hardware completo · $129+/mes)
                      </option>
                    </select>
                  </div>
                </div>

                <div className="field-row">
                  <div className="field-group">
                    <label htmlFor="cloud-workload" className="field-label">
                      Juego o uso
                    </label>
                    <select
                      id="cloud-workload"
                      className="field-input"
                      value={workload}
                      onChange={(e) => setWorkload(e.target.value)}
                    >
                      <option value="FiveM (RP / Racing)">FiveM (RP / Racing)</option>
                      <option value="Minecraft (Paper / Modded)">Minecraft (Paper / Modded)</option>
                      <option value="Rust">Rust</option>
                      <option value="Assetto Corsa">Assetto Corsa</option>
                      <option value="ARK / CS2 / Palworld">ARK / CS2 / Palworld</option>
                      <option value="Web / Bots / Base de datos">Web / Bots / Base de datos</option>
                    </select>
                  </div>
                  <div className="field-group">
                    <label htmlFor="cloud-region" className="field-label">
                      Región
                    </label>
                    <select
                      id="cloud-region"
                      className="field-input"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                    >
                      <option value="Norteamérica">Norteamérica</option>
                      <option value="Latinoamérica">Latinoamérica</option>
                      <option value="Europa">Europa</option>
                      <option value="Multi-región">Multi-región</option>
                    </select>
                  </div>
                </div>

                <div className="form-block">
                  <span className="field-label">Extras (opcional)</span>
                  <div className="check-grid">
                    {[
                      { val: "Protección Anti-DDoS avanzada", label: "Protección avanzada" },
                      { val: "Instalación inicial", label: "Instalación inicial" },
                      { val: "Respaldos externos", label: "Respaldos externos" }
                    ].map((opt) => (
                      <label key={opt.val} className="check-pill">
                        <input
                          type="checkbox"
                          checked={addons.includes(opt.val)}
                          onChange={() => toggleAddon(opt.val)}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="field-row">
                  <div className="field-group">
                    <label htmlFor="client-name" className="field-label">
                      Tu nombre
                    </label>
                    <input
                      type="text"
                      id="client-name"
                      className="field-input"
                      placeholder="Nombre o comunidad"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="client-contact" className="field-label">
                      Tu contacto
                    </label>
                    <input
                      type="text"
                      id="client-contact"
                      className="field-input"
                      placeholder="WhatsApp, Discord o correo"
                      value={clientContact}
                      onChange={(e) => setClientContact(e.target.value)}
                    />
                  </div>
                </div>

                <div className="field-group">
                  <label htmlFor="project-notes" className="field-label">
                    Cuéntanos tu idea
                  </label>
                  <textarea
                    id="project-notes"
                    rows={3}
                    className="field-input"
                    placeholder="Cuántos jugadores esperas, mods o qué quieres montar..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </form>

              <aside className="quote-summary-panel" aria-label="Resumen de tu cotización">
                <div className="summary-header">
                  <span className="summary-tag">Resumen de tu solicitud</span>
                  <span className="summary-id">NGIEX Cloud</span>
                </div>

                <div className="summary-list" id="quote-preview">
                  {quoteData.rows.map((row) => (
                    <div key={row.label} className="summary-row">
                      <span className="summary-row-label">{row.label}</span>
                      <span className="summary-row-value">{row.value}</span>
                    </div>
                  ))}
                </div>

                <div className="summary-actions">
                  <button
                    type="button"
                    className="btn btn-light-solid"
                    id="copy-quote-btn"
                    onClick={copyQuoteSummary}
                  >
                    Copiar resumen
                  </button>
                  <div className="summary-links">
                    <a
                      id="whatsapp-link"
                      className="btn btn-dark-outline"
                      href={`https://wa.me/?text=${encodedText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Enviar por WhatsApp
                    </a>
                    <a
                      id="mailto-link"
                      className="btn btn-dark-outline"
                      href={`mailto:contacto@ngiexnetworks.com?subject=${encodedSubject}&body=${encodedText}`}
                    >
                      Enviar por correo
                    </a>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <img
              src="/assets/ngiex-wordmark-light.svg"
              alt="NGIEX NETWORKS"
              className="footer-wordmark"
              loading="lazy"
            />
            <p className="footer-tagline">NGIEX CLOUD — Servidores rápidos para juegos y nube.</p>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <span className="footer-label">Divisiones</span>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("portal", "return-from-cloud");
                }}
              >
                Menú principal
              </a>
              <a href="#planes">Planes y precios</a>
              <a
                href="/customs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("customs", "push-left");
                }}
              >
                NGIEX CUSTOMS (3D y Auto)
              </a>
            </div>
            <div className="footer-col">
              <span className="footer-label">Contacto</span>
              <a href="mailto:contacto@ngiexnetworks.com">contacto@ngiexnetworks.com</a>
              <a href="#cotizar">Cotizar servidor</a>
              <span className="footer-muted">@ngiex.cloud</span>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>&copy; 2026 NGIEX NETWORKS</span>
          <span>NGIEX Cloud · Global</span>
        </div>
      </footer>

      <div className="toast" id="toast" role="status" aria-live="polite" hidden={!toastMsg}>
        {toastMsg || "Resumen copiado"}
      </div>
    </div>
  );
}
