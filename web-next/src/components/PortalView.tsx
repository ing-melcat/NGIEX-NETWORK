"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { TransitionDir, ViewKey } from "./NgiexStageShell";

interface PortalViewProps {
  onNavigate: (
    targetView: ViewKey,
    dir: TransitionDir,
    options?: { side?: "left" | "right" }
  ) => void;
  isAnimating?: boolean;
  enteringSide?: "left" | "right" | null;
  unfoldFrom?: "left" | "right" | null;
}

export function PortalView({
  onNavigate,
  isAnimating = false,
  enteringSide = null,
  unfoldFrom = null
}: PortalViewProps) {
  const [activeSide, setActiveSide] = useState<"none" | "left" | "right">("none");
  const [unfoldAttr, setUnfoldAttr] = useState<"left" | "right" | null>(unfoldFrom);
  const leftPaneRef = useRef<HTMLAnchorElement | null>(null);
  const rightPaneRef = useRef<HTMLAnchorElement | null>(null);

  useLayoutEffect(() => {
    setUnfoldAttr(unfoldFrom);
    if (!unfoldFrom) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setUnfoldAttr(null);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [unfoldFrom]);

  function triggerEnter(
    targetView: ViewKey,
    side: "left" | "right",
    dir: TransitionDir,
    event?: React.MouseEvent | React.KeyboardEvent
  ) {
    if (isAnimating) return;
    if (
      event &&
      "metaKey" in event &&
      (event.metaKey || event.ctrlKey || event.shiftKey || ("button" in event && event.button === 1))
    ) {
      return;
    }
    event?.preventDefault();
    onNavigate(targetView, dir, { side });
  }

  useEffect(() => {
    if (isAnimating) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        leftPaneRef.current?.focus();
        setActiveSide("left");
      } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        rightPaneRef.current?.focus();
        setActiveSide("right");
      } else if (event.key === "Escape") {
        setActiveSide("none");
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      } else if (event.key === "Enter") {
        if (activeSide === "left" && document.activeElement !== leftPaneRef.current) {
          event.preventDefault();
          onNavigate("cloud", "sweep-right", { side: "left" });
        } else if (activeSide === "right" && document.activeElement !== rightPaneRef.current) {
          event.preventDefault();
          onNavigate("customs", "sweep-left", { side: "right" });
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeSide, isAnimating, onNavigate]);

  return (
    <div className={`view-portal${isAnimating ? " is-animating" : ""}`} data-view="portal">
      <main
        className="portal-stage"
        id="portal-stage"
        data-active={activeSide}
        {...(enteringSide ? { "data-entering": enteringSide } : {})}
        {...(unfoldAttr ? { "data-unfold": unfoldAttr } : {})}
        aria-label="Selector de división NGIEX NETWORKS"
        onPointerLeave={() => {
          if (!isAnimating) setActiveSide("none");
        }}
      >
        {/* Top-Center Clean Brand Wordmark */}
        <header className="portal-plaque" aria-label="NGIEX NETWORKS">
          <svg
            className="plaque-svg"
            viewBox="0 0 252 68"
            fill="none"
            role="img"
            aria-label="NGIEX NETWORKS"
          >
            <g stroke="currentColor" strokeWidth="3.6" strokeLinecap="square" strokeLinejoin="miter">
              <path d="M38 38V10L62 38V10" />
              <path d="M107 15.5C104.2 11.5 99.6 10 94 10C85.8 10 80 15.8 80 24C80 32.2 85.8 38 94 38C101.6 38 108 32.8 108 24.5H96" />
              <path d="M126 10V38" />
              <path d="M168 10H144V38H168" />
              <path d="M144 24H163" />
              <path d="M186 10L214 38" />
              <path d="M186 38L196.5 27.5" />
              <path d="M203.5 20.5L214 10" />
            </g>
            <text
              x="128"
              y="58"
              textAnchor="middle"
              fill="currentColor"
              fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
              fontSize="9.5"
              fontWeight="500"
              letterSpacing="7.2"
            >
              NETWORKS
            </text>
          </svg>
        </header>

        {/* Left Division: CLOUD */}
        <a
          ref={leftPaneRef}
          href="/cloud"
          className="portal-pane portal-left"
          data-side="left"
          data-enter-dir="sweep-right"
          aria-label="Entrar a CLOUD — Servidores para juegos y nube"
          onPointerEnter={(e) => {
            if (!isAnimating && e.pointerType !== "touch") setActiveSide("left");
          }}
          onFocus={() => {
            if (!isAnimating) setActiveSide("left");
          }}
          onClick={(e) => triggerEnter("cloud", "left", "sweep-right", e)}
        >
          <div className="pane-media">
            <img
              src="/assets/hero-cloud-hardware.jpg"
              alt="Servidores rack de alto rendimiento NGIEX CLOUD"
              fetchPriority="high"
            />
          </div>
          <div className="pane-scrim" aria-hidden="true" />
          <div className="pane-content">
            <h2 className="pane-title">CLOUD</h2>
            <p className="pane-caption">Servidores para juegos y nube</p>
            <span className="pane-cta">
              Explorar <span className="cta-arrow" aria-hidden="true">&rarr;</span>
            </span>
          </div>
        </a>

        {/* Center Sweep Line & Handle */}
        <div className="portal-divider" id="portal-divider" aria-hidden="true">
          <div className="divider-handle mono">
            <span>&lsaquo;</span>
            <span className="handle-bar" />
            <span>&rsaquo;</span>
          </div>
        </div>

        {/* Right Division: CUSTOMS */}
        <a
          ref={rightPaneRef}
          href="/customs"
          className="portal-pane portal-right"
          data-side="right"
          data-enter-dir="sweep-left"
          aria-label="Entrar a CUSTOMS — Escaneo 3D, refacciones escasas y tuning"
          onPointerEnter={(e) => {
            if (!isAnimating && e.pointerType !== "touch") setActiveSide("right");
          }}
          onFocus={() => {
            if (!isAnimating) setActiveSide("right");
          }}
          onClick={(e) => triggerEnter("customs", "right", "sweep-left", e)}
        >
          <div className="portal-right-inner">
            <div className="pane-media">
              <img
                src="/assets/hero-customs-3d.jpg"
                alt="Escaneo 3D de faro y piezas automotrices NGIEX CUSTOMS"
                fetchPriority="high"
              />
            </div>
            <div className="pane-scrim" aria-hidden="true" />
            <div className="pane-content">
              <h2 className="pane-title">CUSTOMS</h2>
              <p className="pane-caption">Escaneo 3D, refacciones y tuning</p>
              <span className="pane-cta">
                Explorar <span className="cta-arrow" aria-hidden="true">&rarr;</span>
              </span>
            </div>
          </div>
        </a>
      </main>
    </div>
  );
}
