import type { Metadata } from "next";
import { NgiexStageShell } from "@/components/NgiexStageShell";

export const metadata: Metadata = {
  title: "NGIEX NETWORKS — Cloud & 3D Customs",
  description:
    "NGIEX NETWORKS: Elige tu división — CLOUD (servidores para juegos y nube) o CUSTOMS (escaneo 3D, refacciones escasas, piezas automotrices y faros LED)."
};

export default function HomePage() {
  return <NgiexStageShell initialView="portal" />;
}
