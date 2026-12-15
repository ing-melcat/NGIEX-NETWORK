"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CUSTOMS_CAPABILITIES,
  CUSTOMS_FAQS,
  CUSTOMS_SCROLLY_STEPS,
  CUSTOMS_SERVICE_OPTIONS,
  MATERIALS_CATALOG,
  type CustomsMaterialKey,
  type VisorMaterialKey
} from "@/data/customsCatalog";
import type { TransitionDir, ViewKey } from "./NgiexStageShell";
import { DynamicScrollyStage3D } from "./three/DynamicScrollyStage3D";

interface CustomsViewProps {
  onNavigate: (targetView: ViewKey, dir: TransitionDir) => void;
  isTransitioning: boolean;
}

export function CustomsView({ onNavigate, isTransitioning }: CustomsViewProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeMaterialTab, setActiveMaterialTab] = useState<CustomsMaterialKey>("asa");
  const [visorMaterial, setVisorMaterial] = useState<VisorMaterialKey>("oem");
  const [settling, setSettling] = useState(false);

  // Quote Form State
  const [service, setService] = useState(CUSTOMS_SERVICE_OPTIONS[0]);
  const [delivery, setDelivery] = useState("En taller local");
  const [vehicle, setVehicle] = useState("");
  const [finishes, setFinishes] = useState<string[]>(["ASA Automotriz"]);
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [notes, setNotes] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const currentMat = MATERIALS_CATALOG[activeMaterialTab];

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
      { label: "Servicio", value: service },
      { label: "Auto o pieza", value: vehicle.trim() || "Por especificar" },
      { label: "Acabado", value: finishes.length ? finishes.join(", ") : "Por definir" },
      { label: "Entrega", value: delivery },
      { label: "Nombre", value: clientName.trim() || "Por definir" },
      { label: "Contacto", value: clientContact.trim() || "Por definir" },
      { label: "Notas", value: notes.trim() || "Sin notas adicionales" }
    ];
    const plainText = [
      "Solicitud — NGIEX Customs",
      "",
      ...rows.map((r) => `${r.label}: ${r.value}`)
    ].join("\n");
    return { subject: "Cotización NGIEX Customs — 3D / Refacciones / Tuning", rows, plainText };
  }, [service, vehicle, finishes, delivery, clientName, clientContact, notes]);

  function showToast(msg: string) {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  }

  function handleMaterialTabClick(key: CustomsMaterialKey) {
    setActiveMaterialTab(key);
    setVisorMaterial(MATERIALS_CATALOG[key].visorKey);
    setSettling(false);
    requestAnimationFrame(() => setSettling(true));
  }

  function handleQuoteThisFinish(finishValue: string, visorKey: VisorMaterialKey) {
    setFinishes([finishValue]);
    setVisorMaterial(visorKey);
    document.getElementById("cotizar")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleVisorMaterialChange(matKey: VisorMaterialKey, finishValue: string) {
    setVisorMaterial(matKey);
    setFinishes([finishValue]);
    const mapExplorer: Record<VisorMaterialKey, CustomsMaterialKey> = {
      asa: "asa",
      carbono: "carbono",
      frp: "frp",
      oem: "led"
    };
    setActiveMaterialTab(mapExplorer[matKey]);
  }

  function toggleFinish(val: string) {
    setFinishes((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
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
        division: "customs",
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
              data-transition="return-from-customs"
              aria-label="Volver al menú principal de NGIEX NETWORKS"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("portal", "return-from-customs");
              }}
            >
              &larr; NGIEX
            </a>
            <a href="#top" className="division-wordmark" aria-current="page" aria-label="NGIEX CUSTOMS">
              <span aria-hidden="true">
                NGIE<span className="sliced-x">X</span>
              </span>
              <span className="division-sub" aria-hidden="true">
                CUSTOMS
              </span>
            </a>
          </div>

          <nav className="nav-desktop" aria-label="Navegación NGIEX CUSTOMS">
            <a href="#servicios">Servicios</a>
            <a href="#acabados">Acabados</a>
            <a href="#proceso">Proceso</a>
            <a href="#galeria">Galería</a>
            <a
              href="/cloud"
              className="nav-switch"
              data-transition="push-right"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("cloud", "push-right");
              }}
            >
              Cloud &rarr;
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
                onNavigate("portal", "return-from-customs");
              }}
            >
              &larr; Volver al menú principal
            </a>
            <a href="#servicios" className="mobile-link" onClick={() => setDrawerOpen(false)}>
              Servicios 3D y Auto
            </a>
            <a href="#acabados" className="mobile-link" onClick={() => setDrawerOpen(false)}>
              Acabados y Materiales
            </a>
            <a href="#proceso" className="mobile-link" onClick={() => setDrawerOpen(false)}>
              Cómo trabajamos
            </a>
            <a href="#galeria" className="mobile-link" onClick={() => setDrawerOpen(false)}>
              Galería
            </a>
            <a
              href="/cloud"
              className="mobile-link"
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                onNavigate("cloud", "push-right");
              }}
            >
              Ir a NGIEX CLOUD &rarr;
            </a>
            <a
              href="#cotizar"
              className="btn btn-primary mobile-cta"
              onClick={() => setDrawerOpen(false)}
            >
              Cotizar pieza
            </a>
          </div>
        </div>

        <div className="scroll-progress" ref={progressBarRef} id="scroll-progress" aria-hidden="true" />
      </header>

      <main>
        {/* Hero NGIEX CUSTOMS */}
        <section className="hero-section">
          <div className="container">
            <div className="hero-grid hero-split">
              <div className="hero-main">
                <h1 className="hero-title">Escaneo 3D, refacciones escasas y tuning a medida.</h1>
                <p className="hero-subtitle">
                  Escaneamos directo sobre tu auto para fabricar piezas descontinuadas, difíciles de
                  conseguir o proyectos de tuning y faros LED que encajan a la primera.
                </p>
                <div className="hero-cta-row">
                  <a href="#acabados" className="btn btn-primary">
                    Ver acabados &rarr;
                  </a>
                  <a href="#cotizar" className="btn btn-outline">
                    Cotizar
                  </a>
                </div>

                <dl className="hero-mini-specs" aria-label="Capacidades principales">
                  <div>
                    <dt>Escaneo 3D</dt>
                    <dd>Ajuste exacto</dd>
                  </div>
                  <div>
                    <dt>Refacciones</dt>
                    <dd>Piezas escasas</dd>
                  </div>
                  <div>
                    <dt>Compuestos</dt>
                    <dd>Carbono y fibra</dd>
                  </div>
                  <div>
                    <dt>Óptica</dt>
                    <dd>Faros y luces LED</dd>
                  </div>
                </dl>
              </div>

              <div className="hero-media-card">
                <img
                  src="/assets/hero-customs-3d.jpg"
                  alt="Escaneo 3D de alta precisión sobre faro y frente automotriz"
                  fetchPriority="high"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Servicios — 4-Column Architectural Grid */}
        <section className="section customs-section" id="servicios">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Qué fabricamos</h2>
              </div>
            </div>

            <div className="capabilities-grid">
              {CUSTOMS_CAPABILITIES.map((cap) => (
                <article key={cap.id} className="cap-card reveal">
                  <h3>{cap.title}</h3>
                  <p>{cap.description}</p>
                  <span className="cap-spec">{cap.spec}</span>
                </article>
              ))}
            </div>

            {/* Interactive Material & Finish Explorer */}
            <div className="material-explorer reveal" id="acabados">
              <div className="explorer-top">
                <div>
                  <h3 className="explorer-title">Elige el acabado ideal para tu pieza</h3>
                </div>
                <div
                  className="material-tabs"
                  role="tablist"
                  aria-label="Técnicas y materiales automotrices"
                >
                  {(Object.keys(MATERIALS_CATALOG) as CustomsMaterialKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`mat-tab${activeMaterialTab === key ? " is-active" : ""}`}
                      role="tab"
                      aria-selected={activeMaterialTab === key}
                      onClick={() => handleMaterialTabClick(key)}
                    >
                      {MATERIALS_CATALOG[key].tabLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={`explorer-body${settling ? " is-settling" : ""}`}
                id="material-panel"
              >
                <div>
                  <h4 className="mat-headline">{currentMat.name}</h4>
                  <p className="mat-summary">{currentMat.summary}</p>
                  <p className="mat-apps">
                    <strong>Ideal para:</strong> {currentMat.applications}
                  </p>
                  <button
                    type="button"
                    className="btn btn-light-solid"
                    onClick={() => handleQuoteThisFinish(currentMat.finishValue, currentMat.visorKey)}
                  >
                    Cotizar en este acabado &rarr;
                  </button>
                </div>
                <div className="mat-specs-grid">
                  {currentMat.specs.map((item) => (
                    <div key={item.label} className="mat-spec-box">
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 3D Scrollytelling: Car Front Quarter + Empty Bay + Teardrop Dual-Pod Boomerang Headlight */}
        <DynamicScrollyStage3D
          mode="customs"
          sectionTitle="Del láser a tu auto"
          steps={CUSTOMS_SCROLLY_STEPS}
          isTransitioning={isTransitioning}
          selectedMaterial={visorMaterial}
          onSelectMaterial={handleVisorMaterialChange}
        />

        {/* Proceso y Galería */}
        <section className="section process-section" id="proceso">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Cómo trabajamos</h2>
              </div>
            </div>

            <div className="process-grid">
              <article className="process-step reveal">
                <span className="process-marker" aria-hidden="true" />
                <h3>Escaneamos en 3D</h3>
                <p>
                  Capturamos el hueco directo sobre tu auto o la pieza rota que necesitas replicar o
                  mejorar.
                </p>
              </article>
              <article className="process-step reveal">
                <span className="process-marker" aria-hidden="true" />
                <h3>Diseñamos a medida</h3>
                <p>
                  Modelamos las fijaciones y líneas para que encaje limpio como pieza original.
                </p>
              </article>
              <article className="process-step reveal">
                <span className="process-marker" aria-hidden="true" />
                <h3>Fabricamos en el material</h3>
                <p>
                  Producimos en ASA, fibra de carbono, fibra de vidrio o armamos tus faros LED.
                </p>
              </article>
              <article className="process-step reveal">
                <span className="process-marker" aria-hidden="true" />
                <h3>Probamos y entregamos</h3>
                <p>
                  Revisamos el ajuste final, sellado y acabado antes de instalar o enviártelo.
                </p>
              </article>
            </div>

            <div className="brand-gallery" id="galeria">
              <figure className="gallery-card reveal">
                <img
                  src="/assets/ngiex-brand-mockup.jpg"
                  alt="Acabado en fibra de carbono y placa grabada NGIEX"
                  loading="lazy"
                />
                <figcaption>Acabados en carbono y aluminio</figcaption>
              </figure>
              <figure className="gallery-card reveal">
                <img
                  src="/assets/hero-customs-3d.jpg"
                  alt="Escaneo 3D de faro y frente automotriz"
                  loading="lazy"
                />
                <figcaption>Escaneo 3D sobre pieza real</figcaption>
              </figure>
              <figure className="gallery-card reveal">
                <img
                  src="/assets/ngiex-logo-primary.jpg"
                  alt="Identidad NGIEX NETWORKS"
                  loading="lazy"
                />
                <figcaption>Identidad NGIEX Customs</figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Preguntas frecuentes */}
        <section className="section" id="preguntas" aria-labelledby="faq-customs-heading">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title" id="faq-customs-heading">
                  Preguntas frecuentes
                </h2>
              </div>
            </div>

            <div className="faq-list reveal">
              {CUSTOMS_FAQS.map((item) => (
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

        {/* Cotizador exclusivo NGIEX CUSTOMS */}
        <section className="section quote-section" id="cotizar">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Cotiza tu pieza o proyecto</h2>
              </div>
            </div>

            <div className="quote-layout reveal">
              <form className="quote-form" id="quote-form" noValidate>
                <div className="field-row">
                  <div className="field-group">
                    <label htmlFor="customs-service" className="field-label">
                      Servicio
                    </label>
                    <select
                      id="customs-service"
                      className="field-input"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                    >
                      {CUSTOMS_SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field-group">
                    <label htmlFor="customs-delivery" className="field-label">
                      Entrega
                    </label>
                    <select
                      id="customs-delivery"
                      className="field-input"
                      value={delivery}
                      onChange={(e) => setDelivery(e.target.value)}
                    >
                      <option value="En taller local">En taller local</option>
                      <option value="Envío nacional">Envío nacional</option>
                      <option value="Archivo 3D digital">Archivo 3D digital</option>
                    </select>
                  </div>
                </div>

                <div className="field-group">
                  <label htmlFor="customs-vehicle" className="field-label">
                    Tu auto o pieza
                  </label>
                  <input
                    type="text"
                    id="customs-vehicle"
                    className="field-input"
                    placeholder="Ej. Nissan 350Z 2006 / Moldura tablero / Faro izquierdo"
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                  />
                </div>

                <div className="form-block">
                  <span className="field-label">Acabado</span>
                  <div className="check-grid">
                    {[
                      { val: "ASA Automotriz", label: "ASA" },
                      { val: "Fibra de Carbono", label: "Fibra de Carbono" },
                      { val: "Fibra de Vidrio (FRP)", label: "Fibra de Vidrio" },
                      { val: "Faros / Luces LED", label: "Faros y LED" }
                    ].map((opt) => (
                      <label key={opt.val} className="check-pill">
                        <input
                          type="checkbox"
                          checked={finishes.includes(opt.val)}
                          onChange={() => toggleFinish(opt.val)}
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
                      placeholder="Nombre o taller"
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
                      placeholder="WhatsApp o correo"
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
                    placeholder="Si es refacción descontinuada, si tienes la pieza dañada o el hueco sobre el auto..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </form>

              <aside className="quote-summary-panel" aria-label="Resumen de tu cotización">
                <div className="summary-header">
                  <span className="summary-tag">Resumen de tu solicitud</span>
                  <span className="summary-id">NGIEX Customs</span>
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
            <p className="footer-tagline">
              NGIEX CUSTOMS — Escaneo 3D, refacciones escasas y tuning.
            </p>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <span className="footer-label">Divisiones</span>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("portal", "return-from-customs");
                }}
              >
                Menú principal
              </a>
              <a href="#acabados">ASA · Carbono · FRP · LED</a>
              <a
                href="/cloud"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("cloud", "push-right");
                }}
              >
                NGIEX CLOUD (Servidores)
              </a>
            </div>
            <div className="footer-col">
              <span className="footer-label">Contacto</span>
              <a href="mailto:contacto@ngiexnetworks.com">contacto@ngiexnetworks.com</a>
              <a href="#cotizar">Cotizar pieza</a>
              <span className="footer-muted">@ngiex.customs</span>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>&copy; 2026 NGIEX NETWORKS</span>
          <span>NGIEX Customs · 3D y Auto</span>
        </div>
      </footer>

      <div className="toast" id="toast" role="status" aria-live="polite" hidden={!toastMsg}>
        {toastMsg || "Resumen copiado"}
      </div>
    </div>
  );
}
