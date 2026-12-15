window.NGIEX = window.NGIEX || {};

window.NGIEX.initPortal = function initPortal(root, onNavigate) {
  const stage = root.querySelector("#portal-stage");
  const panes = Array.from(root.querySelectorAll(".portal-pane"));
  let navigating = false;

  function setActiveSide(side) {
    if (!stage || navigating) return;
    stage.setAttribute("data-active", side || "none");
  }

  function triggerEnter(pane, event) {
    if (!pane || navigating) return;
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1)) {
      return;
    }

    const targetUrl = pane.getAttribute("href");
    const side = pane.getAttribute("data-side");
    const enterDir =
      pane.getAttribute("data-enter-dir") || (side === "left" ? "sweep-right" : "sweep-left");

    if (!targetUrl) return;

    if (typeof onNavigate === "function") {
      if (event) event.preventDefault();
      navigating = true;
      onNavigate(targetUrl, enterDir, side);
    }
  }

  panes.forEach((pane) => {
    const side = pane.getAttribute("data-side");

    pane.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "touch") {
        setActiveSide(side);
      }
    });

    pane.addEventListener("focus", () => {
      setActiveSide(side);
    });

    pane.addEventListener("click", (e) => {
      triggerEnter(pane, e);
    });
  });

  stage?.addEventListener("pointerleave", () => {
    setActiveSide("none");
  });

  function onKeyDown(event) {
    if (navigating) return;

    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      const leftPane = root.querySelector('.portal-pane[data-side="left"]');
      leftPane?.focus();
      setActiveSide("left");
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      const rightPane = root.querySelector('.portal-pane[data-side="right"]');
      rightPane?.focus();
      setActiveSide("right");
    } else if (event.key === "Escape") {
      setActiveSide("none");
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    } else if (event.key === "Enter") {
      const active = stage?.getAttribute("data-active");
      if (active === "left" || active === "right") {
        const target = root.querySelector(`.portal-pane[data-side="${active}"]`);
        if (target && document.activeElement !== target) {
          triggerEnter(target, event);
        }
      }
    }
  }

  document.addEventListener("keydown", onKeyDown);

  return function cleanupPortal() {
    document.removeEventListener("keydown", onKeyDown);
  };
};
