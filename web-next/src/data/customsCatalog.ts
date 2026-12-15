export type CustomsMaterialKey = "asa" | "carbono" | "frp" | "led";
export type VisorMaterialKey = "asa" | "carbono" | "frp" | "oem";

export interface MaterialSpec {
  label: string;
  value: string;
}

export interface CustomsMaterial {
  key: CustomsMaterialKey;
  tabLabel: string;
  name: string;
  summary: string;
  applications: string;
  specs: MaterialSpec[];
  finishValue: string;
  visorKey: VisorMaterialKey;
}

export const MATERIALS_CATALOG: Record<CustomsMaterialKey, CustomsMaterial> = {
  asa: {
    key: "asa",
    tabLabel: "ASA",
    name: "ASA Automotriz",
    summary:
      "Polímero de ingeniería para exteriores automotrices: soporta sol directo, lluvia y temperatura en vano motor o cabina sin deformarse ni decolorarse.",
    applications:
      "Refacciones plásticas descontinuadas, biseles, marcos de faro, rejillas, ductos de aire y soportes con clips originales.",
    specs: [
      { label: "Resistencia", value: "Sol, lluvia y calor hasta 95 °C" },
      { label: "Peso y acabado", value: "Muy ligero · Acabado mate o pintado" },
      { label: "Entrega aprox.", value: "3 – 7 días hábiles" },
      { label: "Precio aprox.", value: "$45 – $260 USD" }
    ],
    finishValue: "ASA Automotriz",
    visorKey: "asa"
  },
  carbono: {
    key: "carbono",
    tabLabel: "Fibra de Carbono",
    name: "Fibra de Carbono",
    summary:
      "Tejido real de fibra de carbono 2x2 twill sobre molde digital escaneado en 3D, con protección UV en barniz automotriz brillo o mate.",
    applications:
      "Biseles de faro, lips frontales, difusores, carcasas de espejos, tapas escasas e insertos interiores.",
    specs: [
      { label: "Resistencia", value: "Protección UV y barniz automotriz" },
      { label: "Peso y acabado", value: "Muy rígido · Peso mínimo" },
      { label: "Entrega aprox.", value: "7 – 18 días hábiles" },
      { label: "Precio aprox.", value: "$140 – $850+ USD" }
    ],
    finishValue: "Fibra de Carbono",
    visorKey: "carbono"
  },
  frp: {
    key: "frp",
    tabLabel: "Fibra de Vidrio",
    name: "Fibra de Vidrio (FRP)",
    summary:
      "Ideal para piezas grandes o carrocería de reemplazo que requieren rigidez estructural, ligereza y reparación sencilla en taller.",
    applications:
      "Defensas difíciles de conseguir, salpicaderas, ensanches (widebody), tolvas y tomas de aire.",
    specs: [
      { label: "Resistencia", value: "Alta resistencia y base lista para pintar" },
      { label: "Peso y acabado", value: "Fuerte y reparable" },
      { label: "Entrega aprox.", value: "10 – 21 días hábiles" },
      { label: "Precio aprox.", value: "$180 – $1,100+ USD" }
    ],
    finishValue: "Fibra de Vidrio (FRP)",
    visorKey: "frp"
  },
  led: {
    key: "led",
    tabLabel: "Faros y LED",
    name: "Faros y Luces LED",
    summary:
      "Reconstruimos carcasas escasas o personalizamos tus faros con proyectores Bi-LED, barra diurna DRL continua y sellado hermético OEM+.",
    applications:
      "Faros descontinuados, biseles internos en 3D, lupas Bi-LED, barra boomerang DRL y calaveras.",
    specs: [
      { label: "Resistencia", value: "Sellado hermético contra humedad" },
      { label: "Peso y acabado", value: "Óptica OEM+ · DRL blanca / switchback" },
      { label: "Entrega aprox.", value: "5 – 14 días hábiles" },
      { label: "Precio aprox.", value: "$160 – $750+ USD" }
    ],
    finishValue: "Faros / Luces LED",
    visorKey: "oem"
  }
};

export const VISOR_MATERIAL_OPTIONS: Array<{
  key: VisorMaterialKey;
  label: string;
  finishValue: string;
  explorerKey: CustomsMaterialKey;
}> = [
  { key: "asa", label: "ASA", finishValue: "ASA Automotriz", explorerKey: "asa" },
  { key: "carbono", label: "Carbono", finishValue: "Fibra de Carbono", explorerKey: "carbono" },
  { key: "frp", label: "Fibra de Vidrio", finishValue: "Fibra de Vidrio (FRP)", explorerKey: "frp" },
  { key: "oem", label: "Óptica OEM+", finishValue: "Faros / Luces LED", explorerKey: "led" }
];

export const CUSTOMS_CAPABILITIES = [
  {
    id: "escaneo",
    title: "Escaneo 3D e ingeniería inversa",
    description:
      "Medimos el hueco o la pieza dañada con láser para reconstruir el archivo 3D exacto.",
    spec: "Precisión milimétrica"
  },
  {
    id: "refacciones",
    title: "Refacciones escasas o caras",
    description:
      "Fabricamos faros, biseles, soportes, tolvas y molduras que ya no existen o tardan meses en importarse.",
    spec: "Piezas descontinuadas"
  },
  {
    id: "tuning",
    title: "Carrocería y tuning a medida",
    description:
      "Creamos lips, difusores, tomas de aire e interiores con líneas limpias para tu modelo.",
    spec: "ASA · Carbono · FRP"
  },
  {
    id: "optica",
    title: "Faros y óptica LED",
    description:
      "Reconstruimos carcasas, proyectores Bi-LED y barras DRL a medida con sellado hermético.",
    spec: "Faros · DRL · Bi-LED"
  }
];

export const CUSTOMS_SCROLLY_STEPS = [
  {
    id: "escaneo-auto",
    title: "Medimos directo donde va la pieza",
    description:
      "Aunque la refacción original falte o esté rota, escaneamos con láser el hueco y los soportes reales de tu coche."
  },
  {
    id: "ingenieria-inversa",
    title: "Reconstruimos la malla 3D",
    description:
      "Generamos el modelo digital respetando las líneas de cofre, defensa, salpicadera y los puntos de tornillo originales."
  },
  {
    id: "material-medida",
    title: "Elige el acabado en vivo",
    description:
      "Cambia el material sobre la pieza entre ASA automotriz, fibra de carbono, fibra de vidrio o acabado óptico OEM+."
  },
  {
    id: "montaje-led",
    title: "Encaje al ras sin adaptar",
    description:
      "La pieza asienta limpia en el hueco original del auto e integra proyectores Bi-LED con barra diurna continua."
  }
];

export const CUSTOMS_SERVICE_OPTIONS = [
  "Refacción escasa o descontinuada (Escaneo + Pieza)",
  "Escaneo 3D + Fabricación de pieza",
  "Faros y Luces LED",
  "Tuning / Pieza exterior a medida",
  "Solo Escaneo 3D",
  "Impresión 3D"
];

export const CUSTOMS_FAQS = [
  {
    q: "¿Pueden fabricar una pieza si mi auto no tiene refacción nueva o ya está descontinuada?",
    a: "Sí. Si la pieza original ya no se consigue o es muy cara, escaneamos el hueco directo sobre la carrocería o una pieza muestra (incluso dañada) para reconstruir las fijaciones y fabricarla de cero."
  },
  {
    q: "¿Las piezas impresas en 3D aguantan el sol y el calor dentro o fuera del auto?",
    a: "Sí. No usamos plásticos caseros como PLA; trabajamos con ASA automotriz, nylon con fibra y resinas técnicas diseñadas para soportar el sol y altas temperaturas sin deformarse."
  },
  {
    q: "¿Puedo enviarles mis faros o pedir piezas si estoy en otra ciudad?",
    a: "Sí, hacemos atención local en taller y también recibimos faros o enviamos piezas terminadas por paquetería a todo el país."
  },
  {
    q: "¿Cuánto tarda fabricar una pieza a la medida?",
    a: "Depende del tamaño y acabado: piezas en ASA o LED suelen tomar de 3 a 14 días, mientras que piezas grandes en fibra de carbono o fibra de vidrio toman de 7 a 21 días."
  }
];
