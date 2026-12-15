"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { PortalView } from "./PortalView";
import { CloudView } from "./CloudView";
import { CustomsView } from "./CustomsView";

export type ViewKey = "portal" | "cloud" | "customs";
export type TransitionDir =
  | "sweep-right"
  | "sweep-left"
  | "return-from-cloud"
  | "return-from-customs"
  | "push-left"
  | "push-right";

interface ActiveTransition {
  id: number;
  from: ViewKey;
  to: ViewKey;
  dir: TransitionDir;
  side?: "left" | "right";
  savedScrollY: number;
  skipPushState?: boolean;
}

const PATH_BY_VIEW: Record<ViewKey, string> = {
  portal: "/",
  cloud: "/cloud",
  customs: "/customs"
};

const TITLE_BY_VIEW: Record<ViewKey, string> = {
  portal: "NGIEX NETWORKS — Cloud & 3D Customs",
  cloud: "NGIEX CLOUD — Servidores para Juegos, VPS y Nube",
  customs: "NGIEX CUSTOMS — Escaneo 3D, Refacciones Escasas y Tuning Automotriz"
};

const SWEEP_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const SWEEP_DURATION = 0.42;

function getViewFromPathname(pathname: string): ViewKey {
  const lower = pathname.toLowerCase();
  if (lower.startsWith("/cloud")) return "cloud";
  if (lower.startsWith("/customs")) return "customs";
  return "portal";
}

function getDefaultTransition(from: ViewKey, to: ViewKey): TransitionDir {
  if (from === "portal" && to === "cloud") return "sweep-right";
  if (from === "portal" && to === "customs") return "sweep-left";
  if (from === "cloud" && to === "portal") return "return-from-cloud";
  if (from === "customs" && to === "portal") return "return-from-customs";
  if (from === "cloud" && to === "customs") return "push-left";
  if (from === "customs" && to === "cloud") return "push-right";
  return "push-left";
}

function getMotionVariants(dir: TransitionDir) {
  switch (dir) {
    case "sweep-right":
      return {
        outZ: "z-front",
        inZ: "z-back",
        outInitial: { x: "0%", opacity: 1 },
        outAnimate: { x: "100%", opacity: 1 },
        inInitial: { x: "-8%", opacity: 0.72 },
        inAnimate: { x: "0%", opacity: 1 },
        completeOn: "out" as const
      };
    case "sweep-left":
      return {
        outZ: "z-front",
        inZ: "z-back",
        outInitial: { x: "0%", opacity: 1 },
        outAnimate: { x: "-100%", opacity: 1 },
        inInitial: { x: "8%", opacity: 0.72 },
        inAnimate: { x: "0%", opacity: 1 },
        completeOn: "out" as const
      };
    case "return-from-cloud":
      return {
        outZ: "z-front",
        inZ: "z-back",
        outInitial: { x: "0%", opacity: 1 },
        outAnimate: { x: "-100%", opacity: 1 },
        inInitial: { x: "8%", opacity: 0.72 },
        inAnimate: { x: "0%", opacity: 1 },
        completeOn: "out" as const
      };
    case "return-from-customs":
      return {
        outZ: "z-front",
        inZ: "z-back",
        outInitial: { x: "0%", opacity: 1 },
        outAnimate: { x: "100%", opacity: 1 },
        inInitial: { x: "-8%", opacity: 0.72 },
        inAnimate: { x: "0%", opacity: 1 },
        completeOn: "out" as const
      };
    case "push-left":
      return {
        outZ: "z-back",
        inZ: "z-front",
        outInitial: { x: "0%", opacity: 1 },
        outAnimate: { x: "-18%", opacity: 0.4 },
        inInitial: { x: "100%", opacity: 1 },
        inAnimate: { x: "0%", opacity: 1 },
        completeOn: "in" as const
      };
    case "push-right":
      return {
        outZ: "z-back",
        inZ: "z-front",
        outInitial: { x: "0%", opacity: 1 },
        outAnimate: { x: "18%", opacity: 0.4 },
        inInitial: { x: "-100%", opacity: 1 },
        inAnimate: { x: "0%", opacity: 1 },
        completeOn: "in" as const
      };
  }
}

export function NgiexStageShell({ initialView }: { initialView: ViewKey }) {
  const [activeView, setActiveView] = useState<ViewKey>(initialView);
  const [transition, setTransition] = useState<ActiveTransition | null>(null);

  const activeViewRef = useRef<ViewKey>(initialView);
  const transitionRef = useRef<ActiveTransition | null>(null);
  const outgoingLayerRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(0);
  const settledIdRef = useRef<number | null>(null);

  activeViewRef.current = activeView;
  transitionRef.current = transition;

  const commitViewChange = useCallback((nextView: ViewKey, skipPushState?: boolean) => {
    setActiveView(nextView);
    setTransition(null);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.title = TITLE_BY_VIEW[nextView];
    if (!skipPushState) {
      const nextUrl = PATH_BY_VIEW[nextView];
      window.history.pushState({ viewName: nextView, url: nextUrl }, "", nextUrl);
    }
  }, []);

  const finishTransition = useCallback(
    (t: ActiveTransition) => {
      if (settledIdRef.current === t.id) return;
      settledIdRef.current = t.id;
      requestAnimationFrame(() => {
        commitViewChange(t.to, t.skipPushState);
      });
    },
    [commitViewChange]
  );

  const navigate = useCallback(
    (
      targetView: ViewKey,
      explicitDir?: TransitionDir,
      options?: { side?: "left" | "right"; skipPushState?: boolean }
    ) => {
      if (transitionRef.current) return;
      const current = activeViewRef.current;
      if (targetView === current) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) {
        commitViewChange(targetView, options?.skipPushState);
        return;
      }

      const dir = explicitDir || getDefaultTransition(current, targetView);
      const id = ++seqRef.current;
      const savedScrollY = window.scrollY;

      setTransition({
        id,
        from: current,
        to: targetView,
        dir,
        side: options?.side,
        savedScrollY,
        skipPushState: options?.skipPushState
      });
    },
    [commitViewChange]
  );

  // Sync initial history entry & support browser back/forward
  useEffect(() => {
    window.history.replaceState(
      { viewName: initialView, url: window.location.href },
      "",
      window.location.href
    );

    const onPopState = () => {
      const target = getViewFromPathname(window.location.pathname);
      if (target !== activeViewRef.current) {
        const dir = getDefaultTransition(activeViewRef.current, target);
        navigate(target, dir, { skipPushState: true });
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [initialView, navigate]);

  // Freeze outgoing scrolled division at 100dvh via scrollTop before Motion paint
  useLayoutEffect(() => {
    if (transition && transition.savedScrollY > 0 && outgoingLayerRef.current) {
      outgoingLayerRef.current.scrollTop = transition.savedScrollY;
    }
  }, [transition]);

  // Safety fallback in case transitionend/onAnimationComplete skips
  useEffect(() => {
    if (!transition) return;
    const timer = window.setTimeout(() => {
      finishTransition(transition);
    }, 560);
    return () => window.clearTimeout(timer);
  }, [transition, finishTransition]);

  function renderViewContent(
    viewKey: ViewKey,
    opts: {
      isAnimating: boolean;
      enteringSide?: "left" | "right" | null;
      unfoldFrom?: "left" | "right" | null;
    }
  ) {
    if (viewKey === "portal") {
      return (
        <PortalView
          onNavigate={navigate}
          isAnimating={opts.isAnimating}
          enteringSide={opts.enteringSide}
          unfoldFrom={opts.unfoldFrom}
        />
      );
    }
    if (viewKey === "cloud") {
      return <CloudView onNavigate={navigate} isTransitioning={opts.isAnimating} />;
    }
    return <CustomsView onNavigate={navigate} isTransitioning={opts.isAnimating} />;
  }

  if (!transition) {
    return (
      <div id="app-shell">
        <div className="view-layer view-current" data-view={activeView}>
          {renderViewContent(activeView, { isAnimating: false })}
        </div>
      </div>
    );
  }

  const cfg = getMotionVariants(transition.dir);
  const portalEnteringSide =
    transition.dir === "sweep-right"
      ? transition.side || "left"
      : transition.dir === "sweep-left"
        ? transition.side || "right"
        : null;
  const portalUnfoldFrom =
    transition.dir === "return-from-cloud"
      ? "left"
      : transition.dir === "return-from-customs"
        ? "right"
        : null;

  return (
    <div id="app-shell">
      <motion.div
        key={`out-${transition.id}-${transition.from}`}
        ref={outgoingLayerRef}
        className={`view-layer is-animating ${cfg.outZ}`}
        data-view={transition.from}
        initial={cfg.outInitial}
        animate={cfg.outAnimate}
        transition={{ duration: SWEEP_DURATION, ease: SWEEP_EASE }}
        onAnimationComplete={() => {
          if (cfg.completeOn === "out") {
            finishTransition(transition);
          }
        }}
      >
        {renderViewContent(transition.from, {
          isAnimating: true,
          enteringSide: transition.from === "portal" ? portalEnteringSide : null
        })}
      </motion.div>

      <motion.div
        key={`in-${transition.id}-${transition.to}`}
        className={`view-layer is-animating ${cfg.inZ}`}
        data-view={transition.to}
        initial={cfg.inInitial}
        animate={cfg.inAnimate}
        transition={{ duration: SWEEP_DURATION, ease: SWEEP_EASE }}
        onAnimationComplete={() => {
          if (cfg.completeOn === "in") {
            finishTransition(transition);
          }
        }}
      >
        {renderViewContent(transition.to, {
          isAnimating: true,
          unfoldFrom: transition.to === "portal" ? portalUnfoldFrom : null
        })}
      </motion.div>
    </div>
  );
}
