import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "../styles/globals.css";
import "../styles/portal.css";

export const metadata: Metadata = {
  title: "NGIEX NETWORKS — Cloud & 3D Customs",
  description:
    "NGIEX NETWORKS: Elige tu división — CLOUD (servidores para juegos y nube) o CUSTOMS (escaneo 3D, refacciones escasas, piezas automotrices y faros LED).",
  icons: {
    icon: "/assets/ngiex-mark.svg"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
