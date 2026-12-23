import type { Metadata } from "next";
import { RuneExperience } from "../../../components/runes/rune-experience";
import "./runes.css";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Lectura de Runas · El lenguaje del destino | Dharma Kadabra",
  description:
    "Explora las 25 runas de la lectura, conoce su significado, realiza una tirada de tres símbolos y agenda tu lectura guiada con Dharma Kadabra.",
  path: "/servicios/runas",
  image: "runas",
});

export default function RunasPage() {
  return <RuneExperience />;
}
