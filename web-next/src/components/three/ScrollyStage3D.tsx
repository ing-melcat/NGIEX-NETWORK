"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VISOR_MATERIAL_OPTIONS, type VisorMaterialKey } from "@/data/customsCatalog";
import { clamp } from "@/lib/cad/coupeHeadlightCad";
import { CustomsCarHeadlightScene } from "./CustomsCarHeadlightScene";
import { CloudRackScene } from "./CloudRackScene";

gsap.registerPlugin(ScrollTrigger);

export interface ScrollyStepDef {
  id: string;
  title: string;
  description: string;
}

interface ScrollyStage3DProps {
  mode: "cloud" | "customs";
  sectionTitle: string;
  steps: ScrollyStepDef[];
  isTransitioning: boolean;
  selectedMaterial?: VisorMaterialKey;
  onSelectMaterial?: (matKey: VisorMaterialKey, finishValue: string) => void;
  customGlbUrl?: string;
}

export function ScrollyStage3D({
  mode,
  sectionTitle,
  steps,
  isTransitioning,
  selectedMaterial = "oem",
  onSelectMaterial,
  customGlbUrl
}: ScrollyStage3DProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stepRefs = useRef<Array<HTMLElement | null>>([]);
  const canvasBoxRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);

  const [activeStep, setActiveStep] = useState(0);
  const [inView, setInView] = useState(true);
  const [docHidden, setDocHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [turnSignalActive, setTurnSignalActive] = useState(false);
  const [canvasEverActivated, setCanvasEverActivated] = useState(!isTransitioning);

  useEffect(() => {
    if (!isTransitioning) {
      setCanvasEverActivated(true);
    }
  }, [isTransitioning]);

  const activeStepRef = useRef(0);
  const progressRef = useRef(0);
  const rotYRef = useRef(0);
  const rotXRef = useRef(0);
  const targetRotYRef = useRef(0);
  const targetRotXRef = useRef(0);
  const draggingRef = useRef(false);
  const lastPtrRef = useRef({ x: 0, y: 0 });
  const pillLockUntilRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, []);

  useEffect(() => {
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setInView(entry.isIntersecting));
      },
      { threshold: 0.02 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function updateRailFillDom(progressVal: number) {
    if (!railFillRef.current) return;
    const ratio = steps.length > 1 ? clamp(progressVal / (steps.length - 1), 0, 1) : 1;
    railFillRef.current.style.transform = `scaleY(${ratio})`;
  }

  // GSAP ScrollTrigger scroll progress without calling setState per frame
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    function syncProgressFromScroll() {
      if (performance.now() < pillLockUntilRef.current) return;
      const viewMid = window.innerHeight * 0.52;
      let bestIdx = 0;
      let bestDist = Infinity;

      stepRefs.current.forEach((stepEl, idx) => {
        if (!stepEl) return;
        const rect = stepEl.getBoundingClientRect();
        const mid = rect.top + rect.height * 0.5;
        const dist = Math.abs(mid - viewMid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      const firstEl = stepRefs.current[0];
      const lastEl = stepRefs.current[steps.length - 1];
      if (firstEl && lastEl && steps.length > 1) {
        const rFirst = firstEl.getBoundingClientRect();
        const rLast = lastEl.getBoundingClientRect();
        const firstMid = rFirst.top + rFirst.height * 0.5;
        const lastMid = rLast.top + rLast.height * 0.5;
        const span = lastMid - firstMid;
        if (span > 1) {
          progressRef.current = clamp(
            ((viewMid - firstMid) / span) * (steps.length - 1),
            0,
            steps.length - 1
          );
        } else {
          progressRef.current = bestIdx;
        }
      }

      updateRailFillDom(progressRef.current);

      if (bestIdx !== activeStepRef.current) {
        activeStepRef.current = bestIdx;
        setActiveStep(bestIdx);
      }
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sec,
        start: "top 95%",
        end: "bottom 5%",
        onUpdate: () => syncProgressFromScroll()
      });
    }, sec);

    const cancelPillLock = () => {
      pillLockUntilRef.current = 0;
    };
    let scrollRaf = 0;
    const onScrollOrResize = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        syncProgressFromScroll();
      });
    };

    window.addEventListener("wheel", cancelPillLock, { passive: true });
    window.addEventListener("touchmove", cancelPillLock, { passive: true });
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    syncProgressFromScroll();

    return () => {
      ctx.revert();
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener("wheel", cancelPillLock);
      window.removeEventListener("touchmove", cancelPillLock);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [steps.length]);

  // Pointer orbit smoothing via refs directly over open seamless canvas
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      rotYRef.current = rotYRef.current + (targetRotYRef.current - rotYRef.current) * 0.14;
      rotXRef.current = rotXRef.current + (targetRotXRef.current - rotXRef.current) * 0.14;
      if (Math.abs(targetRotYRef.current - rotYRef.current) > 0.0005 || draggingRef.current) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const box = canvasBoxRef.current;
    if (!box) return;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (e.target instanceof HTMLElement && e.target.closest("button")) return;
      draggingRef.current = true;
      lastPtrRef.current = { x: e.clientX, y: e.clientY };
      box.setPointerCapture(e.pointerId);
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPtrRef.current.x;
      const dy = e.clientY - lastPtrRef.current.y;
      lastPtrRef.current = { x: e.clientX, y: e.clientY };
      targetRotYRef.current += dx * 0.008;
      targetRotXRef.current = clamp(targetRotXRef.current + dy * 0.006, -0.55, 0.75);
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onUp = () => {
      draggingRef.current = false;
    };

    box.addEventListener("pointerdown", onDown);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerup", onUp);
    box.addEventListener("pointercancel", onUp);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      box.removeEventListener("pointerdown", onDown);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerup", onUp);
      box.removeEventListener("pointercancel", onUp);
    };
  }, []);

  function handleSelectStep(idx: number) {
    pillLockUntilRef.current = performance.now() + 950;
    progressRef.current = idx;
    activeStepRef.current = idx;
    updateRailFillDom(idx);
    setActiveStep(idx);
    stepRefs.current[idx]?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "center"
    });
  }

  const shouldRender = !isTransitioning && inView && !docHidden;

  return (
    <section
      ref={sectionRef}
      className="scrolly-immersive"
      id="experiencia-3d"
      data-scrolly-mode={mode}
    >
      {/* Layer 1: Full-Bleed Sticky Seamless 3D Space */}
      <div className="scrolly-sticky-stage" ref={canvasBoxRef}>
        {canvasEverActivated && (
          <Canvas
            dpr={[1, 1.35]}
            frameloop={shouldRender ? "always" : "never"}
            camera={{ fov: 36, near: 0.1, far: 80, position: [0, 0.35, 6.4] }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: "high-performance",
              stencil: false
            }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x0d0d10, 1);
              gl.outputColorSpace = THREE.SRGBColorSpace;
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.18;
            }}
          >
            <color attach="background" args={["#0d0d10"]} />
            <hemisphereLight args={[0xfafafa, 0x16161b, 1.05]} />
            <directionalLight position={[4.2, 4.6, 4.6]} intensity={1.52} color="#ffffff" />
            <directionalLight position={[-4.2, 2.2, -3.6]} intensity={0.98} color="#e4e4ec" />
            <directionalLight position={[0, -3.2, 2.8]} intensity={0.52} color="#d4d4dc" />

            {mode === "customs" ? (
              <CustomsCarHeadlightScene
                progressRef={progressRef}
                rotYRef={rotYRef}
                rotXRef={rotXRef}
                selectedMaterial={selectedMaterial}
                turnSignalActive={turnSignalActive}
                reducedMotion={reducedMotion}
                customGlbUrl={customGlbUrl}
              />
            ) : (
              <CloudRackScene
                progressRef={progressRef}
                rotYRef={rotYRef}
                rotXRef={rotXRef}
                reducedMotion={reducedMotion}
              />
            )}
          </Canvas>
        )}

        {/* Silent Unnumbered Vertical Progress Rail inside container margin */}
        <div className="scrolly-rail-layer">
          <div className="container scrolly-rail-container">
            <div className="scrolly-rail" role="navigation" aria-label={sectionTitle}>
              <div className="scrolly-rail-track" aria-hidden="true">
                <div ref={railFillRef} className="scrolly-rail-fill" />
              </div>
              <div className="scrolly-rail-ticks">
                {steps.map((step, idx) => (
                  <button
                    key={step.id}
                    type="button"
                    className={`scrolly-rail-tick${activeStep === idx ? " is-active" : ""}`}
                    aria-label={step.title}
                    aria-current={activeStep === idx ? "step" : undefined}
                    onClick={() => handleSelectStep(idx)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 2: Editorial Narrative Scrolling Seamlessly Over the Same Studio Canvas */}
      <div className="scrolly-flow">
        <div className="container">
          <div className="scrolly-narrative-col">
            {steps.map((step, idx) => (
              <article
                key={step.id}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                className={`scrolly-beat${activeStep === idx ? " is-active" : ""}`}
              >
                {idx === 0 && <h2 className="scrolly-kicker">{sectionTitle}</h2>}
                <h3 className="scrolly-beat-title">{step.title}</h3>
                <p className="scrolly-beat-desc">{step.description}</p>

                {mode === "customs" && idx === 2 && (
                  <div
                    className="scrolly-inline-controls"
                    role="group"
                    aria-label="Cambiar material de la pieza"
                  >
                    {VISOR_MATERIAL_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        className={`scrolly-chip${selectedMaterial === opt.key ? " is-active" : ""}`}
                        onClick={() => onSelectMaterial?.(opt.key, opt.finishValue)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {mode === "customs" && idx === 3 && (
                  <div
                    className="scrolly-inline-controls"
                    role="group"
                    aria-label="Cambiar modo de luz"
                  >
                    <button
                      type="button"
                      className={`scrolly-chip${!turnSignalActive ? " is-active" : ""}`}
                      onClick={() => setTurnSignalActive(false)}
                    >
                      Luz diurna blanca
                    </button>
                    <button
                      type="button"
                      className={`scrolly-chip${turnSignalActive ? " is-active" : ""}`}
                      onClick={() => setTurnSignalActive(true)}
                    >
                      Direccional ámbar
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
