(function () {
  const shell = document.getElementById("app-shell");
  if (!shell) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const viewCache = new Map();
  let activeController = null;
  let isTransitioning = false;

  const PAGE_URLS = ["index.html", "cloud.html", "customs.html"];
  const HERO_IMAGE_URLS = ["assets/hero-cloud-hardware.jpg", "assets/hero-customs-3d.jpg"];

  function getViewKeyFromUrl(url) {
    try {
      const parsed = new URL(url, window.location.href);
      const path = parsed.pathname.toLowerCase();
      if (path.endsWith("/cloud.html") || path.endsWith("cloud.html")) return "cloud";
      if (path.endsWith("/customs.html") || path.endsWith("customs.html")) return "customs";
      return "portal";
    } catch {
      return "portal";
    }
  }

  function getCanonicalUrl(viewKey) {
    if (viewKey === "cloud") return "cloud.html";
    if (viewKey === "customs") return "customs.html";
    return "index.html";
  }

  function getReverseTransition(fromView, toView) {
    if (fromView === "portal" && toView === "cloud") return "sweep-right";
    if (fromView === "portal" && toView === "customs") return "sweep-left";
    if (fromView === "cloud" && toView === "portal") return "return-from-cloud";
    if (fromView === "customs" && toView === "portal") return "return-from-customs";
    if (fromView === "cloud" && toView === "customs") return "push-left";
    if (fromView === "customs" && toView === "cloud") return "push-right";
    return "push-left";
  }

  function cacheCurrentDomLayer() {
    const layer = shell.querySelector(".view-current");
    if (!layer) return;
    const viewName = layer.dataset.view || getViewKeyFromUrl(window.location.href);
    const clone = layer.cloneNode(true);
    viewCache.set(viewName, {
      viewName,
      title: document.title,
      html: clone.outerHTML
    });
  }

  async function loadView(url) {
    const viewKey = getViewKeyFromUrl(url);
    if (viewCache.has(viewKey)) {
      return viewCache.get(viewKey);
    }

    const res = await fetch(url, { credentials: "same-origin" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const htmlText = await res.text();
    const doc = new DOMParser().parseFromString(htmlText, "text/html");
    const nextLayer = doc.querySelector("#app-shell > .view-layer");
    if (!nextLayer) throw new Error("Missing .view-layer");

    const entry = {
      viewName: nextLayer.dataset.view || viewKey,
      title: doc.title || "NGIEX NETWORKS",
      html: nextLayer.outerHTML
    };
    viewCache.set(viewKey, entry);
    return entry;
  }

  function preDecodeHeroImages() {
    HERO_IMAGE_URLS.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    });
  }

  function prefetchSiblingViews() {
    if (window.location.protocol === "file:") return;
    const currentKey = getViewKeyFromUrl(window.location.href);
    PAGE_URLS.forEach((url) => {
      if (getViewKeyFromUrl(url) !== currentKey) {
        loadView(url).catch(() => {});
      }
    });
    preDecodeHeroImages();
  }

  function prepareLayer(layerEl) {
    const viewName = layerEl.dataset.view;
    if (viewName && viewName !== "portal" && typeof window.NGIEX?.prepareDivisionPage === "function") {
      window.NGIEX.prepareDivisionPage(layerEl, viewName);
    }
  }

  function hydrateLayer(layerEl) {
    const viewName = layerEl.dataset.view;
    const cleanups = [];
    const pauses = [];

    function register(fn) {
      if (typeof fn === "function") {
        cleanups.push(fn);
        if (typeof fn.pause === "function") {
          pauses.push(fn.pause);
        }
      }
    }

    if (viewName === "portal") {
      if (typeof window.NGIEX?.initPortal === "function") {
        register(
          window.NGIEX.initPortal(layerEl, (targetUrl, enterDir, side) => {
            navigateTo(targetUrl, enterDir, { side });
          })
        );
      }
    } else {
      if (typeof window.NGIEX?.hydrateDivisionPage === "function") {
        register(window.NGIEX.hydrateDivisionPage(layerEl, viewName));
      } else if (typeof window.NGIEX?.initDivisionPage === "function") {
        register(window.NGIEX.initDivisionPage(layerEl, viewName));
      }

      if (typeof window.NGIEX?.initScrolly3D === "function") {
        register(window.NGIEX.initScrolly3D(layerEl));
      }

      // Wire cross-page links inside division navbar & footer
      layerEl.querySelectorAll("a[data-transition]").forEach((link) => {
        link.addEventListener("click", (event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
          const href = link.getAttribute("href");
          const dir = link.getAttribute("data-transition");
          if (!href || !dir) return;
          event.preventDefault();
          navigateTo(href, dir);
        });
      });
    }

    return {
      pause() {
        pauses.forEach((fn) => fn());
      },
      cleanup() {
        cleanups.forEach((fn) => fn());
      }
    };
  }

  function buildElementFromHTML(htmlString) {
    const template = document.createElement("template");
    template.innerHTML = htmlString.trim();
    return template.content.firstElementChild;
  }

  function cleanLayerClasses(layerEl) {
    layerEl.classList.remove(
      "is-animating",
      "z-back",
      "z-front",
      "enter-from-left-subtle",
      "enter-from-right-subtle",
      "enter-from-right",
      "enter-from-left",
      "enter-ready",
      "leave-right",
      "leave-left",
      "push-out-left",
      "push-out-right"
    );
    layerEl.style.removeProperty("top");
    layerEl.style.removeProperty("height");
    layerEl.scrollTop = 0;
    layerEl.classList.add("view-current");
  }

  function waitForTransitionEnd(el, fallbackMs = 520) {
    return new Promise((resolve) => {
      if (!el) {
        resolve();
        return;
      }

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        el.removeEventListener("transitionend", onEnd);
        resolve();
      };

      const onEnd = (event) => {
        if (event.target === el && event.propertyName === "transform") {
          done();
        }
      };

      const timer = setTimeout(done, fallbackMs);
      el.addEventListener("transitionend", onEnd);
    });
  }

  function finishTransition({ oldController, currentLayer, nextLayer, entry, targetUrl, skipPushState }) {
    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        oldController?.cleanup?.();
        currentLayer.remove();
        cleanLayerClasses(nextLayer);
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        document.title = entry.title;
        if (!skipPushState) {
          history.pushState({ viewName: entry.viewName, url: targetUrl }, "", targetUrl);
        }
        isTransitioning = false;
        activeController = hydrateLayer(nextLayer);
        resolve();
      });
    });
  }

  async function navigateTo(targetUrl, transitionDir, options = {}) {
    if (isTransitioning) return;

    const targetKey = getViewKeyFromUrl(targetUrl);
    const currentLayer = shell.querySelector(".view-current");
    const currentKey = currentLayer?.dataset.view || "portal";

    if (targetKey === currentKey) return;

    if (window.location.protocol === "file:") {
      window.location.href = targetUrl;
      return;
    }

    isTransitioning = true;

    let entry;
    try {
      entry = await loadView(targetUrl);
    } catch {
      isTransitioning = false;
      window.location.href = targetUrl;
      return;
    }

    const nextLayer = buildElementFromHTML(entry.html);
    if (!nextLayer || !currentLayer) {
      isTransitioning = false;
      window.location.href = targetUrl;
      return;
    }

    const oldController = activeController;
    const scrollOffsetY = window.scrollY;

    // Pause heavy loops (e.g. WebGL Three.js rAF) immediately on frame 0
    oldController?.pause?.();

    // Instant zero-reload swap under prefers-reduced-motion
    if (prefersReducedMotion.matches) {
      oldController?.cleanup?.();
      prepareLayer(nextLayer);
      currentLayer.remove();
      cleanLayerClasses(nextLayer);
      shell.appendChild(nextLayer);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.title = entry.title;
      if (!options.skipPushState) {
        history.pushState({ viewName: entry.viewName, url: targetUrl }, "", targetUrl);
      }
      isTransitioning = false;
      activeController = hydrateLayer(nextLayer);
      return;
    }

    const dir = transitionDir || getReverseTransition(currentKey, targetKey);

    if (dir === "sweep-right" || dir === "sweep-left") {
      // Portal -> Division: single synchronized GPU sweep (heavy hydration waits until transitionend)
      const side = options.side || (dir === "sweep-right" ? "left" : "right");
      const portalStage = currentLayer.querySelector("#portal-stage");

      prepareLayer(nextLayer);
      nextLayer.classList.add(
        "is-animating",
        "z-back",
        dir === "sweep-right" ? "enter-from-left-subtle" : "enter-from-right-subtle"
      );
      currentLayer.classList.add("is-animating", "z-front");
      shell.appendChild(nextLayer);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          portalStage?.setAttribute("data-entering", side);
          currentLayer.classList.add(dir === "sweep-right" ? "leave-right" : "leave-left");
          nextLayer.classList.add("enter-ready");
        });
      });

      await waitForTransitionEnd(currentLayer, 520);
      await finishTransition({
        oldController,
        currentLayer,
        nextLayer,
        entry,
        targetUrl,
        skipPushState: options.skipPushState
      });
      return;
    }

    if (dir === "return-from-cloud" || dir === "return-from-customs") {
      // Division -> Portal: Portal unfolds smoothly underneath in one unified curve
      const portalStage = nextLayer.querySelector("#portal-stage");
      portalStage?.setAttribute("data-unfold", dir === "return-from-cloud" ? "left" : "right");

      nextLayer.classList.add(
        "is-animating",
        "z-back",
        dir === "return-from-cloud" ? "enter-from-right-subtle" : "enter-from-left-subtle"
      );
      currentLayer.classList.add("is-animating", "z-front");
      if (scrollOffsetY > 0) {
        currentLayer.scrollTop = scrollOffsetY;
      }

      shell.appendChild(nextLayer);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          currentLayer.classList.add(dir === "return-from-cloud" ? "leave-left" : "leave-right");
          nextLayer.classList.add("enter-ready");
          portalStage?.removeAttribute("data-unfold");
        });
      });

      await waitForTransitionEnd(currentLayer, 520);
      await finishTransition({
        oldController,
        currentLayer,
        nextLayer,
        entry,
        targetUrl,
        skipPushState: options.skipPushState
      });
      return;
    }

    // Division <-> Division simultaneous GPU push (push-left / push-right)
    const isPushLeft = dir === "push-left";
    prepareLayer(nextLayer);
    nextLayer.classList.add(
      "is-animating",
      "z-front",
      isPushLeft ? "enter-from-right" : "enter-from-left"
    );
    currentLayer.classList.add("is-animating", "z-back");
    if (scrollOffsetY > 0) {
      currentLayer.scrollTop = scrollOffsetY;
    }

    shell.appendChild(nextLayer);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        currentLayer.classList.add(isPushLeft ? "push-out-left" : "push-out-right");
        nextLayer.classList.add("enter-ready");
      });
    });

    await waitForTransitionEnd(nextLayer, 520);
    await finishTransition({
      oldController,
      currentLayer,
      nextLayer,
      entry,
      targetUrl,
      skipPushState: options.skipPushState
    });
  }

  window.addEventListener("popstate", () => {
    const currentLayer = shell.querySelector(".view-current");
    const fromKey = currentLayer?.dataset.view || "portal";
    const toKey = getViewKeyFromUrl(window.location.href);
    if (fromKey === toKey) return;
    const dir = getReverseTransition(fromKey, toKey);
    navigateTo(getCanonicalUrl(toKey), dir, { skipPushState: true });
  });

  // Boot initial view directly (no entrance sweep on direct URL load)
  cacheCurrentDomLayer();
  const initialLayer = shell.querySelector(".view-current");
  if (initialLayer) {
    const initialKey = initialLayer.dataset.view || getViewKeyFromUrl(window.location.href);
    history.replaceState({ viewName: initialKey, url: window.location.href }, "", window.location.href);
    prepareLayer(initialLayer);
    activeController = hydrateLayer(initialLayer);
  }

  setTimeout(prefetchSiblingViews, 80);
})();
