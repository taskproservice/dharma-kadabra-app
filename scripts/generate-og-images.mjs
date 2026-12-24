// Genera las imágenes Open Graph (1200×630) a partir de fotos ya presentes en
// `public/`. Uso: node scripts/generate-og-images.mjs
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SOURCES = {
  inicio: ["media/mh-dorada.webp"],
  tienda: ["images/store-banner/banner-pulseras.jpg"],
  lecturas: ["images/runas/runas-sobre-madera.jpg"],
  runas: ["images/runas/tres-runas-violetas.jpg"],
  akashicos: ["images/akashic/mujer-ventana.jpg"],
  planes: ["images/akashic/altar-cuarzo.jpg"],
  agenda: ["images/akashic/diario-vela.jpg"],
  equipo: ["images/hero/sabiduria-ancestral.jpg"],
  // Retratos: completos sobre crema, para no recortar el rostro.
  paola: ["images/equipo/paola-hernandez.jpg", "contain"],
  danilo: ["media/colaboradores/danilo-contreras.jpg", "contain"],
  elena: ["media/colaboradores/elena-naranjo.jpg", "contain"],
  cuenta: ["images/mi-cuenta/cuenco.jpg"],
  legal: ["images/akashic/manuscrito-mesa.jpg"],
};

await mkdir("public/og", { recursive: true });
for (const [name, [source, fit = "cover"]] of Object.entries(SOURCES)) {
  await sharp(`public/${source}`)
    .resize(1200, 630, { fit, background: "#f4efe6" })
    .flatten({ background: "#f4efe6" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(`public/og/${name}.jpg`);
  console.log(`public/og/${name}.jpg`);
}
