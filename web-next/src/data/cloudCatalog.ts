export type CloudCategoryKey = "games" | "vps" | "private";

export interface CloudPlan {
  code: string;
  badge: string;
  price: string;
  period: string;
  featured: boolean;
  quoteValue: string;
  specs: string[];
}

export interface CloudCategory {
  label: string;
  selectLabel: string;
  description: string;
  tags: string[];
  plans: CloudPlan[];
}

export const CLOUD_CATALOG: Record<CloudCategoryKey, CloudCategory> = {
  games: {
    label: "Game Servers",
    selectLabel: "Game Servers",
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
    label: "VPS & Dedicados",
    selectLabel: "VPS & Dedicados",
    description: "Servidores privados para webs, bots, bases de datos y apps.",
    tags: ["Linux", "Docker", "Windows", "Node.js", "Python", "Bases de Datos"],
    plans: [
      {
        code: "CLOUD CORE S",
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
        code: "CLOUD CORE M",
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
    label: "Cloud Privada",
    selectLabel: "Cloud Privada",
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

export const CLOUD_SCROLLY_STEPS = [
  {
    id: "nucleo",
    title: "Potencia física dedicada",
    description:
      "Servidores reales con procesador rápido y memoria exclusiva para tu comunidad, sin compartir recursos con extraños."
  },
  {
    id: "velocidad",
    title: "Carga instantánea",
    description:
      "Discos rápidos que abren mapas grandes, mods pesados y bases de datos sin trabones en hora pico."
  },
  {
    id: "proteccion",
    title: "Escudo automático",
    description:
      "Filtro activo que bloquea ataques antes de que lleguen a tus jugadores para mantener la partida estable."
  },
  {
    id: "alcance",
    title: "Conexión global sin lag",
    description:
      "Nodos ubicados en América y Europa para que cada jugador entre con la menor latencia posible."
  }
];

export const CLOUD_FAQS = [
  {
    q: "¿En qué ubicaciones tienen servidores para evitar el lag?",
    a: "Contamos con nodos en Norteamérica, Latinoamérica y Europa para que elijas el punto más cercano a tus jugadores y tengas el menor ping posible."
  },
  {
    q: "¿Incluyen protección contra ataques (DDoS)?",
    a: "Sí, todos los planes incluyen protección automática para que tu servidor siga en línea incluso si intentan saturar la conexión."
  },
  {
    q: "¿Puedo subir o bajar de plan si crece mi comunidad?",
    a: "Sí, puedes ampliar memoria, procesador o espacio en cualquier momento sin perder tus archivos, bases de datos ni configuraciones."
  }
];
