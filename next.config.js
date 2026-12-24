const path = require("path");
const fs = require("fs");

// next/font/google necesita red durante el build; usamos una copia local de la
// fuente (misma licencia OFL) cuando el entorno no puede contactar a Google.
const googleFontsMock = path.join(__dirname, "config/google-fonts-mock.js");
if (fs.existsSync(googleFontsMock)) {
  process.env.NEXT_FONT_GOOGLE_MOCKED_RESPONSES = googleFontsMock;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // La imagen Open Graph de cada pieza lee su foto desde el disco.
  outputFileTracingIncludes: {
    "/og/producto/[slug]": ["./public/images/products/**/*", "./public/media/piezas/**/*"],
  },
  images: {
    // Negocia AVIF primero y WebP como respaldo; el navegador recibe el
    // formato más ligero que soporte (JPEG original solo si no soporta ninguno).
    formats: ["image/avif", "image/webp"],
    // Anchos de srcset para fondos a pantalla completa, hasta 4K (3840px).
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    // Calidades permitidas para <Image quality={...}>. Next rechaza con 400
    // cualquier calidad que no esté en esta lista (y la imagen deja ver su
    // texto alternativo), por eso incluimos también la calidad 88 que usan el
    // manifiesto y las tarjetas de servicios.
    qualities: [75, 88, 90],
    // Cachea las variantes optimizadas 30 días en el CDN/servidor.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Holistic Store · el Admin puede pegar URLs de imagen externas.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  experimental: {
    // Client-side Router Cache: por defecto Next conserva las páginas estáticas
    // hasta 1 h y las dinámicas 0 s. Al navegar desde Home, /registros-akashicos
    // volvía a la versión anterior prerenderizada. Las dinámicas se piden siempre
    // frescas y las estáticas solo se reutilizan 30 s.
    staleTimes: {
      dynamic: 0,
      static: 30,
    },
  },
};

module.exports = nextConfig;
