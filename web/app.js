window.NGIEX = window.NGIEX || {};

const CLOUD_CATALOG = {
  games: {
    description: "Servidores rápidos, sin lag y listos para jugar.",
    tags: ["FiveM", "Minecraft", "Rust", "Assetto Corsa", "ARK", "CS2", "Palworld"],
    plans: [
      {
        code: "NODE S",
        badge: "Inicial",
        price: "$14 – $18",
        period: "USD / mes",
        featured: false,
        quoteValue: "NODE S (2 vCPU · 6 GB RAM · $14–$18/mes)",
        specs: [
          "2 vCPU rápidos · 6 GB RAM",
          "50 GB almacenamiento rápido",
          "Protección contra ataques",
          "Panel de control fácil"
        ]
      },
      {
        code: "NODE M",
        badge: "Recomendado",
        price: "$28 – $35",
        period: "USD / mes",
        featured: true,
        quoteValue: "NODE M (4 vCPU · 12 GB RAM · $28–$35/mes)",
        specs: [
          "4 vCPU rápidos · 12 GB RAM",
          "100 GB almacenamiento rápido",
          "Optimizado para FiveM / MC / Rust",
          "Respaldos diarios automáticos"
        ]
      },
      {
        code: "NODE L",
        badge: "Alta carga",
        price: "$52 – $65",
        period: "USD / mes",
        featured: false,
        quoteValue: "NODE L (6 vCPU · 24 GB RAM · $52–$65/mes)",
        specs: [
          "6 vCPU rápidos · 24 GB RAM",
          "200 GB almacenamiento rápido",
          "IP dedicada y prioridad de red",
          "Protección avanzada contra caídas"
        ]
      }
    ]
  },
  vps: {
    description: "Servidores privados para webs, bots, bases de datos y apps.",
    tags: ["Linux", "Docker", "Windows", "Node.js", "Python", "Bases de Datos"],
    plans: [
      {
        code: "CLOUD CORE 01",
        badge: "Inicio",
        price: "$12",
        period: "USD / mes",
        featured: false,
        quoteValue: "NODE S (2 vCPU · 6 GB RAM · $14–$18/mes)",
        specs: [
          "2 vCPU · 4 GB RAM",
          "60 GB almacenamiento rápido",
          "IP pública incluida",
          "Ideal para bots y webs"
        ]
      },
      {
        code: "CLOUD CORE 02",
        badge: "Recomendado",
        price: "$24",
        period: "USD / mes",
        featured: true,
        quoteValue: "NODE M (4 vCPU · 12 GB RAM · $28–$35/mes)",
        specs: [
          "4 vCPU · 8 GB RAM",
          "120 GB almacenamiento rápido",
          "Para apps y bases de datos",
          "Copias rápidas de respaldo"
        ]
      },
      {
        code: "CLOUD DEDICATED",
        badge: "Equipo completo",
        price: "Desde $160",
        period: "USD / mes",
        featured: false,
        quoteValue: "DEDICATED (8-16 Cores · 64+ GB · $129+/mes)",
        specs: [
          "8–16 núcleos · 64–128 GB RAM",
          "2 TB de espacio de alta velocidad",
          "Conexión de alta capacidad",
          "Soporte prioritario"
        ]
      }
    ]
  },
  private: {
    description: "Infraestructura dedicada y administrada por nuestro equipo.",
    tags: ["Multi-región", "Respaldos", "Monitoreo 24/7", "Soporte Directo"],
    plans: [
      {
        code: "CLUSTER EDGE",
        badge: "Multi-servidor",
        price: "$89",
        period: "USD / mes",
        featured: false,
        quoteValue: "NODE L (6 vCPU · 24 GB RAM · $52–$65/mes)",
        specs: [
          "Varios servidores conectados",
          "Base de datos veloz",
          "Monitoreo constante 24/7",
          "Respaldos por 30 días"
        ]
      },
      {
        code: "SYSADMIN PRO",
        badge: "Administrado",
        price: "$145",
        period: "USD / mes",
        featured: true,
        quoteValue: "DEDICATED (8-16 Cores · 64+ GB · $129+/mes)",
        specs: [
          "Nosotros configuramos todo",
          "Ajuste fino de rendimiento",
          "Protección personalizada",
          "Atención técnica directa"
        ]
      },
      {
        code: "ENTERPRISE NX",
        badge: "A medida",
        price: "Cotizar",
        period: "Según proyecto",
        featured: false,
        quoteValue: "DEDICATED (8-16 Cores · 64+ GB · $129+/mes)",
        specs: [
          "Servidores en varias regiones",
          "Alta disponibilidad garantizada",
          "Seguridad reforzada",
          "Despliegue a la medida"
        ]
      }
    ]
  }
};

const MATERIALS_CATALOG = {
  asa: {
    name: "ASA Automotriz",
    summary:
      "Material resistente pensado para autos: aguanta el sol directo, la lluvia y el calor de la cabina sin deformarse ni ponerse amarillo.",
    applications:
      "Biseles de tablero, bases para relojes, rejillas frontales, ductos de aire, tapas y soportes.",
    specs: [
      { label: "Resistencia", value: "Sol, lluvia y calor hasta 95 °C" },
      { label: "Peso y acabado", value: "Muy ligero · Acabado mate o pintado" },
      { label: "Entrega aprox.", value: "3 – 7 días hábiles" },
      { label: "Precio aprox.", value: "$45 – $260 USD" }
    ],
    finishValue: "ASA Automotriz"
  },
  carbono: {
    name: "Fibra de Carbono",
    summary:
      "Tejido real de fibra de carbono sobre diseño escaneado en 3D, con recubrimiento protector contra rayos UV en acabado brillo o mate.",
    applications:
      "Lips frontales, difusores traseros, carcasas de espejos, alerones e insertos interiores.",
    specs: [
      { label: "Resistencia", value: "Protección UV y barniz automotriz" },
      { label: "Peso y acabado", value: "Muy rígido · Peso mínimo" },
      { label: "Entrega aprox.", value: "7 – 18 días hábiles" },
      { label: "Precio aprox.", value: "$140 – $850+ USD" }
    ],
    finishValue: "Fibra de Carbono"
  },
  frp: {
    name: "Fibra de Vidrio (FRP)",
    summary:
      "Ideal para piezas grandes que necesitan aguantar el uso diario en calle o pista y que además se pueden reparar fácilmente.",
    applications:
      "Defensas completas, ensanches (widebody), faldones laterales y tomas de aire.",
    specs: [
      { label: "Resistencia", value: "Alta resistencia y base lista para pintar" },
      { label: "Peso y acabado", value: "Fuerte y reparable" },
      { label: "Entrega aprox.", value: "10 – 21 días hábiles" },
      { label: "Precio aprox.", value: "$180 – $1,100+ USD" }
    ],
    finishValue: "Fibra de Vidrio (FRP)"
  },
  led: {
    name: "Faros y Luces LED",
    summary:
      "Abrimos y personalizamos tus faros con piezas internas impresas en 3D, proyectores LED potentes, tiras de luz limpia y sellado contra agua.",
    applications:
      "Faros oscurecidos, luces diurnas blancas (DRL), calaveras LED e iluminación interior.",
    specs: [
      { label: "Resistencia", value: "Sellado hermético contra humedad" },
      { label: "Peso y acabado", value: "Piezas internas a medida · LED blanco" },
      { label: "Entrega aprox.", value: "5 – 14 días hábiles" },
      { label: "Precio aprox.", value: "$160 – $750+ USD" }
    ],
    finishValue: "Faros / Luces LED"
  }
};

function getDivisionElements(root) {
  return {
    menuToggle: root.querySelector("#menu-toggle"),
    mobileDrawer: root.querySelector("#mobile-drawer"),
    cloudTabButtons: root.querySelectorAll("[data-cloud-tab]"),
    cloudDesc: root.querySelector("#cloud-category-desc"),
    cloudTags: root.querySelector("#cloud-tags"),
    cloudPlansGrid: root.querySelector("#cloud-plans-grid"),
    materialTabButtons: root.querySelectorAll("[data-material]"),
    materialPanel: root.querySelector("#material-panel"),
    quotePreview: root.querySelector("#quote-preview"),
    copyQuoteBtn: root.querySelector("#copy-quote-btn"),
    whatsappLink: root.querySelector("#whatsapp-link"),
    mailtoLink: root.querySelector("#mailto-link"),
    toast: root.querySelector("#toast"),
    quoteForm: root.querySelector("#quote-form")
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildCloudPlansMarkup(categoryKey) {
  const category = CLOUD_CATALOG[categoryKey];
  if (!category) return null;

  const tagsHtml = Array.isArray(category.tags)
    ? category.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")
    : "";

  const plansHtml = category.plans
    .map((plan) => {
      const cardClass = plan.featured ? "plan-card is-featured reveal" : "plan-card reveal";
      const btnClass = plan.featured ? "btn btn-light-solid" : "btn btn-primary";
      const specsHtml = plan.specs.map((spec) => `<li>${spec}</li>`).join("");

      return `
        <article class="${cardClass}">
          <div class="plan-top">
            <span class="plan-code">${plan.code}</span>
            <span class="plan-badge">${plan.badge}</span>
          </div>
          <div class="plan-price">${plan.price}</div>
          <div class="plan-period">${plan.period}</div>
          <ul class="plan-specs">${specsHtml}</ul>
          <button
            type="button"
            class="${btnClass}"
            data-select-plan="${plan.quoteValue}"
            data-select-category="${categoryKey}"
          >
            Elegir plan &rarr;
          </button>
        </article>
      `;
    })
    .join("");

  return { description: category.description, tagsHtml, plansHtml };
}

function buildMaterialPanelMarkup(materialKey) {
  const mat = MATERIALS_CATALOG[materialKey];
  if (!mat) return null;

  const specsHtml = mat.specs
    .map(
      (item) => `
      <div class="mat-spec-box">
        <span>${item.label}</span>
        <strong>${item.value}</strong>
      </div>
    `
    )
    .join("");

  return `
    <div>
      <h4 class="mat-headline">${mat.name}</h4>
      <p class="mat-summary">${mat.summary}</p>
      <p class="mat-apps"><strong>Ideal para:</strong> ${mat.applications}</p>
      <button type="button" class="btn btn-light-solid" data-quote-material="${mat.finishValue}">
        Cotizar en este acabado &rarr;
      </button>
    </div>
    <div class="mat-specs-grid">
      ${specsHtml}
    </div>
  `;
}

function getQuoteDataForRoot(root, pageType) {
  const clientName = root.querySelector("#client-name")?.value.trim() || "Por definir";
  const clientContact = root.querySelector("#client-contact")?.value.trim() || "Por definir";
  const notes = root.querySelector("#project-notes")?.value.trim() || "Sin notas adicionales";

  if (pageType === "cloud") {
    const category = root.querySelector("#cloud-category")?.value || "Game Servers";
    const plan = root.querySelector("#cloud-plan")?.value || "NODE M";
    const workload = root.querySelector("#cloud-workload")?.value || "FiveM";
    const region = root.querySelector("#cloud-region")?.value || "Norteamérica";
    const addons = Array.from(root.querySelectorAll('input[name="cloud-addon"]:checked')).map(
      (el) => el.value
    );

    const rows = [
      { label: "Servicio", value: category },
      { label: "Juego o uso", value: workload },
      { label: "Plan", value: plan },
      { label: "Región", value: region },
      { label: "Extras", value: addons.length ? addons.join(", ") : "Ninguno" },
      { label: "Nombre", value: clientName },
      { label: "Contacto", value: clientContact },
      { label: "Notas", value: notes }
    ];

    const plainText = [
      "Solicitud — NGIEX Cloud",
      "",
      ...rows.map((r) => `${r.label}: ${r.value}`)
    ].join("\n");

    return { subject: "Cotización NGIEX Cloud", rows, plainText };
  }

  const service = root.querySelector("#customs-service")?.value || "Escaneo 3D + Fabricación";
  const delivery = root.querySelector("#customs-delivery")?.value || "En taller local";
  const vehicle = root.querySelector("#customs-vehicle")?.value.trim() || "Por especificar";
  const finishes = Array.from(root.querySelectorAll('input[name="customs-finish"]:checked')).map(
    (el) => el.value
  );

  const rows = [
    { label: "Servicio", value: service },
    { label: "Auto o pieza", value: vehicle },
    { label: "Acabado", value: finishes.length ? finishes.join(", ") : "Por definir" },
    { label: "Entrega", value: delivery },
    { label: "Nombre", value: clientName },
    { label: "Contacto", value: clientContact },
    { label: "Notas", value: notes }
  ];

  const plainText = [
    "Solicitud — NGIEX Customs",
    "",
    ...rows.map((r) => `${r.label}: ${r.value}`)
  ].join("\n");

  return { subject: "Cotización NGIEX Customs — 3D / Auto", rows, plainText };
}

function buildQuoteSummaryTextForRoot(root, pageType) {
  return getQuoteDataForRoot(root, pageType).plainText;
}

function updateQuotePreviewForRoot(root, pageType, elements) {
  if (!elements.quotePreview) return;
  const quoteData = getQuoteDataForRoot(root, pageType);
  elements.quotePreview.innerHTML = quoteData.rows
    .map(
      (row) => `
      <div class="summary-row">
        <span class="summary-row-label">${escapeHtml(row.label)}</span>
        <span class="summary-row-value">${escapeHtml(row.value)}</span>
      </div>
    `
    )
    .join("");

  const encoded = encodeURIComponent(quoteData.plainText);
  const subject = encodeURIComponent(quoteData.subject);

  if (elements.whatsappLink) {
    elements.whatsappLink.href = `https://wa.me/?text=${encoded}`;
  }
  if (elements.mailtoLink) {
    elements.mailtoLink.href = `mailto:contacto@ngiexnetworks.com?subject=${subject}&body=${encoded}`;
  }
}

window.NGIEX.prepareDivisionPage = function prepareDivisionPage(root, pageType) {
  if (!root || root.dataset.prepared === "true") return;
  const elements = getDivisionElements(root);

  if (pageType === "cloud") {
    const markup = buildCloudPlansMarkup("games");
    if (markup && elements.cloudPlansGrid && elements.cloudDesc) {
      elements.cloudDesc.textContent = markup.description;
      if (elements.cloudTags) {
        elements.cloudTags.innerHTML = markup.tagsHtml;
      }
      elements.cloudPlansGrid.innerHTML = markup.plansHtml;
    }
  } else if (pageType === "customs") {
    const markup = buildMaterialPanelMarkup("asa");
    if (markup && elements.materialPanel) {
      elements.materialPanel.innerHTML = markup;
    }
  }

  updateQuotePreviewForRoot(root, pageType, elements);
  root.dataset.prepared = "true";
};

window.NGIEX.hydrateDivisionPage = function hydrateDivisionPage(root, pageType) {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const observers = [];
  const cleanupFns = [];
  const elements = getDivisionElements(root);

  if (root.dataset.prepared !== "true") {
    window.NGIEX.prepareDivisionPage(root, pageType);
  }

  function triggerSettle(el) {
    if (!el || prefersReducedMotion.matches) return;
    el.classList.remove("is-settling");
    void el.offsetWidth;
    el.classList.add("is-settling");
  }

  function updateQuotePreview() {
    updateQuotePreviewForRoot(root, pageType, elements);
  }

  function bindPlanButtons() {
    if (!elements.cloudPlansGrid) return;
    elements.cloudPlansGrid.querySelectorAll("[data-select-plan]").forEach((button) => {
      if (button.dataset.planBound === "true") return;
      button.dataset.planBound = "true";
      button.addEventListener("click", () => {
        const planValue = button.getAttribute("data-select-plan");
        const categoryKey = button.getAttribute("data-select-category") || "games";
        const categoryMap = {
          games: "Game Servers",
          vps: "VPS & Dedicados",
          private: "Cloud Privada"
        };
        const categorySelect = root.querySelector("#cloud-category");
        const planSelect = root.querySelector("#cloud-plan");
        if (categorySelect && categoryMap[categoryKey]) {
          categorySelect.value = categoryMap[categoryKey];
        }
        if (planSelect && planValue) {
          planSelect.value = planValue;
        }
        updateQuotePreview();
        root.querySelector("#cotizar")?.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function bindMaterialQuoteButton() {
    if (!elements.materialPanel) return;
    const quoteBtn = elements.materialPanel.querySelector("[data-quote-material]");
    if (!quoteBtn || quoteBtn.dataset.materialBound === "true") return;
    quoteBtn.dataset.materialBound = "true";
    quoteBtn.addEventListener("click", () => {
      const finishName = quoteBtn.getAttribute("data-quote-material");
      root.querySelectorAll('input[name="customs-finish"]').forEach((checkbox) => {
        checkbox.checked = checkbox.value === finishName;
      });
      updateQuotePreview();
      root.querySelector("#cotizar")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  function renderCloudPlans(categoryKey) {
    if (!elements.cloudPlansGrid || !elements.cloudDesc) return;
    const markup = buildCloudPlansMarkup(categoryKey);
    if (!markup) return;

    elements.cloudDesc.textContent = markup.description;
    if (elements.cloudTags) {
      elements.cloudTags.innerHTML = markup.tagsHtml;
    }
    elements.cloudPlansGrid.innerHTML = markup.plansHtml;

    bindPlanButtons();
    triggerSettle(elements.cloudPlansGrid);
  }

  function renderMaterialPanel(materialKey) {
    if (!elements.materialPanel) return;
    const markup = buildMaterialPanelMarkup(materialKey);
    if (!markup) return;

    elements.materialPanel.innerHTML = markup;
    bindMaterialQuoteButton();
    triggerSettle(elements.materialPanel);
  }

  let toastTimer = null;
  function showToast(message) {
    if (!elements.toast) return;
    elements.toast.textContent = message;
    elements.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (elements.toast) elements.toast.hidden = true;
    }, 2400);
  }

  async function copyQuoteSummary() {
    const text = buildQuoteSummaryTextForRoot(root, pageType);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard fallback");
      }
      showToast("Resumen copiado");
    } catch {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      document.body.removeChild(helper);
      showToast("Resumen copiado");
    }
  }

  function initScrollFallbacks() {
    if (prefersReducedMotion.matches) return;

    if (!CSS.supports("animation-timeline", "scroll()")) {
      const progressBar = root.querySelector("#scroll-progress");
      if (progressBar) {
        let scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        let progressRaf = 0;

        const updateBounds = () => {
          scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        };

        const renderProgress = () => {
          progressRaf = 0;
          const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
          progressBar.style.transform = `scaleX(${ratio})`;
        };

        const onProgressScroll = () => {
          if (progressRaf) return;
          progressRaf = requestAnimationFrame(renderProgress);
        };

        if (typeof ResizeObserver !== "undefined") {
          const docRo = new ResizeObserver(updateBounds);
          docRo.observe(document.documentElement);
          observers.push(docRo);
        }

        window.addEventListener("resize", updateBounds, { passive: true });
        window.addEventListener("scroll", onProgressScroll, { passive: true });
        cleanupFns.push(() => {
          window.removeEventListener("resize", updateBounds);
          window.removeEventListener("scroll", onProgressScroll);
          if (progressRaf) cancelAnimationFrame(progressRaf);
        });
        renderProgress();
      }
    }

    if (!CSS.supports("(animation-timeline: view()) and (animation-range: entry)")) {
      const targets = root.querySelectorAll(".reveal");
      if (!targets.length || typeof IntersectionObserver === "undefined") return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.remove("is-pending");
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      observers.push(observer);

      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.92) {
          el.classList.add("is-pending");
          observer.observe(el);
        }
      });
    }
  }

  elements.menuToggle?.addEventListener("click", () => {
    const isExpanded = elements.menuToggle.getAttribute("aria-expanded") === "true";
    elements.menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    if (elements.mobileDrawer) {
      elements.mobileDrawer.hidden = isExpanded;
    }
  });

  elements.mobileDrawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      elements.menuToggle?.setAttribute("aria-expanded", "false");
      if (elements.mobileDrawer) {
        elements.mobileDrawer.hidden = true;
      }
    });
  });

  function onEscKey(event) {
    if (event.key === "Escape" && elements.mobileDrawer && !elements.mobileDrawer.hidden) {
      elements.menuToggle?.setAttribute("aria-expanded", "false");
      elements.mobileDrawer.hidden = true;
    }
  }
  document.addEventListener("keydown", onEscKey);
  cleanupFns.push(() => document.removeEventListener("keydown", onEscKey));

  elements.cloudTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-cloud-tab");
      elements.cloudTabButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      renderCloudPlans(key);
    });
  });

  elements.materialTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-material");
      elements.materialTabButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      renderMaterialPanel(key);
    });
  });

  elements.quoteForm?.addEventListener("input", updateQuotePreview);
  elements.quoteForm?.addEventListener("change", updateQuotePreview);
  elements.copyQuoteBtn?.addEventListener("click", copyQuoteSummary);

  bindPlanButtons();
  bindMaterialQuoteButton();
  updateQuotePreview();
  initScrollFallbacks();

  return function cleanupDivisionPage() {
    clearTimeout(toastTimer);
    observers.forEach((o) => o.disconnect());
    cleanupFns.forEach((fn) => fn());
  };
};

window.NGIEX.initDivisionPage = function initDivisionPage(root, pageType) {
  window.NGIEX.prepareDivisionPage(root, pageType);
  return window.NGIEX.hydrateDivisionPage(root, pageType);
};
