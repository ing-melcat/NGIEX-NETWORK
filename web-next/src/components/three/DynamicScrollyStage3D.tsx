"use client";

import dynamic from "next/dynamic";
import type { ScrollyStepDef } from "./ScrollyStage3D";
import type { VisorMaterialKey } from "@/data/customsCatalog";

interface DynamicScrollyStageProps {
  mode: "cloud" | "customs";
  sectionTitle: string;
  steps: ScrollyStepDef[];
  isTransitioning: boolean;
  selectedMaterial?: VisorMaterialKey;
  onSelectMaterial?: (matKey: VisorMaterialKey, finishValue: string) => void;
  customGlbUrl?: string;
}

const ScrollyStage3DClient = dynamic(
  () => import("./ScrollyStage3D").then((mod) => mod.ScrollyStage3D),
  {
    ssr: false,
    loading: () => (
      <section className="scrolly-immersive" id="experiencia-3d">
        <div className="scrolly-sticky-stage" />
      </section>
    )
  }
);

export function DynamicScrollyStage3D(props: DynamicScrollyStageProps) {
  return <ScrollyStage3DClient {...props} />;
}
