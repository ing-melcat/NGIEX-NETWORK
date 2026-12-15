import type { Metadata } from "next";
import { NgiexStageShell } from "@/components/NgiexStageShell";

export const metadata: Metadata = {
  title: "NGIEX CLOUD — Servidores para Juegos, VPS y Nube",
  description:
    "NGIEX CLOUD: Servidores rápidos sin lag para FiveM, Minecraft, Rust y Assetto Corsa, VPS y servidores dedicados con protección contra ataques."
};

export default function CloudPage() {
  return <NgiexStageShell initialView="cloud" />;
}
