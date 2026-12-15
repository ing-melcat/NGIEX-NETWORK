import type { Metadata } from "next";
import { NgiexStageShell } from "@/components/NgiexStageShell";

export const metadata: Metadata = {
  title: "NGIEX CUSTOMS — Escaneo 3D, Refacciones Escasas y Tuning Automotriz",
  description:
    "NGIEX CUSTOMS: Escaneo 3D directo sobre tu auto, ingeniería inversa de refacciones escasas o descontinuadas, impresión ASA, fibra de carbono, FRP y faros LED."
};

export default function CustomsPage() {
  return <NgiexStageShell initialView="customs" />;
}
