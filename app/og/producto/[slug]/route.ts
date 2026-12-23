import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { OG_SIZE } from "@/lib/seo";
import { getStorefrontProduct } from "@/modules/holistic-store/data";

/** Foto real de la pieza ajustada a 1200×630; si algo falla, la imagen de tienda. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const { product } = await getStorefrontProduct(slug);
    if (!product?.imageUrl) throw new Error("Pieza sin foto");

    // Fotos del repo: se leen del disco (incluidas en next.config.js), porque un
    // preview protegido no permite que la función se pida a sí misma.
    const local = product.imageUrl.match(/^\/(images\/products|media\/piezas)\/([\w.-]+)(\?.*)?$/);
    let source: Buffer;
    if (local) {
      source = await readFile(path.join(process.cwd(), "public", local[1], local[2]));
    } else {
      const url = new URL(product.imageUrl);
      if (url.protocol !== "https:") throw new Error("Origen no admitido");
      const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!response.ok) throw new Error(`Foto no disponible (${response.status})`);
      source = Buffer.from(await response.arrayBuffer());
    }

    const image = await sharp(source)
      .resize(OG_SIZE.width, OG_SIZE.height, { fit: "contain", background: "#f4efe6" })
      .flatten({ background: "#f4efe6" })
      .jpeg({ quality: 82 })
      .toBuffer();

    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    });
  } catch {
    // Location relativo: conserva el host público detrás de cualquier proxy.
    return new Response(null, { status: 302, headers: { Location: "/og/tienda.jpg" } });
  }
}
