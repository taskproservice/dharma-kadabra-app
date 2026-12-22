"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Facebook,
  Flame,
  Heart,
  Instagram,
  MessageCircle,
  Send,
  Share2,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";

interface ScheduledPost {
  id: string;
  content: string;
  platforms: ("instagram" | "facebook")[];
  date: string;
  time: string;
  status: "SCHEDULED" | "PUBLISHED";
  image?: string;
}

const INITIAL_POSTS: ScheduledPost[] = [
  {
    id: "post-1",
    content:
      "✨ Luna Llena en Tauro: El poder del enraizamiento y la manifestación consciente. Hoy encendemos la llama interior para honrar nuestros procesos y dar la bienvenida a la abundancia genuina. ¿Qué intención siembras hoy en tu altar personal? 🕯️🌿",
    platforms: ["instagram", "facebook"],
    date: "2026-11-20",
    time: "18:00",
    status: "SCHEDULED",
    image: "/images/hero/altar-ritual.jpg",
  },
  {
    id: "post-2",
    content:
      "Descubre la sabiduría de las Runas Nórdicas. Fehu simboliza la riqueza espiritual y el flujo de energía creadora. Recuerda que la verdadera magia ocurre cuando tus pensamientos y tus acciones caminan al unísono. 🔮✨",
    platforms: ["instagram"],
    date: "2026-11-22",
    time: "11:30",
    status: "SCHEDULED",
    image: "/images/productos/set-runas.jpg",
  },
  {
    id: "post-3",
    content:
      "Abrimos nuevas fechas para lecturas de Registros Akáshicos con Paola Hernández. Conecta con las memorias de tu alma y comprende las lecciones de tu momento presente. Cupos limitados para diciembre. 🕊️💫",
    platforms: ["facebook", "instagram"],
    date: "2026-11-25",
    time: "19:00",
    status: "SCHEDULED",
    image: "/images/equipo/paola-hernandez.jpg",
  },
];

const QUICK_HASHTAGS = [
  "#DharmaKadabra",
  "#SabiduriaAncestral",
  "#RegistrosAkashicos",
  "#RunasNordicas",
  "#PazInterior",
  "#RitualSagrado",
  "#EnergiaConsciente",
];

const PRESET_IMAGES = [
  { label: "Altar Ritual", path: "/images/hero/altar-ritual.jpg" },
  { label: "Joyería Sagrada", path: "/images/hero/joyeria-sagrada.jpg" },
  { label: "Set de Runas", path: "/images/productos/set-runas.jpg" },
  { label: "Vela Intención", path: "/images/productos/vela-intencion.jpg" },
  { label: "Talismán Solar", path: "/images/productos/talisman-solar.jpg" },
];

export type RedesMetrics = {
  visits30d: number;
  visits7d: number;
  productViews30d: number;
  publishedProducts: number;
  topProduct: string | null;
};

export default function RedesClient({ metrics }: { metrics: RedesMetrics }) {
  const [posts, setPosts] = useState<ScheduledPost[]>(INITIAL_POSTS);
  const [content, setContent] = useState("");
  const [targetInstagram, setTargetInstagram] = useState(true);
  const [targetFacebook, setTargetFacebook] = useState(true);
  const [scheduleDate, setScheduleDate] = useState("2026-11-21");
  const [scheduleTime, setScheduleTime] = useState("18:00");
  const [selectedImage, setSelectedImage] = useState<string>("/images/hero/joyeria-sagrada.jpg");
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [previewPlatform, setPreviewPlatform] = useState<"instagram" | "facebook">("instagram");

  const handleAddHashtag = (tag: string) => {
    setContent((prev) => (prev ? `${prev} ${tag}` : tag));
  };

  const handleSchedulePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const platforms: ("instagram" | "facebook")[] = [];
    if (targetInstagram) platforms.push("instagram");
    if (targetFacebook) platforms.push("facebook");

    if (platforms.length === 0) {
      setFormError("Por favor selecciona al menos una plataforma (Instagram o Facebook).");
      return;
    }
    setFormError(null);

    const newPost: ScheduledPost = {
      id: `post-${Date.now()}`,
      content: content.trim(),
      platforms,
      date: scheduleDate,
      time: scheduleTime,
      status: "SCHEDULED",
      image: selectedImage || undefined,
    };

    setPosts([newPost, ...posts]);
    setContent("");
    setSuccessBanner(
      `Borrador local agregado para el ${scheduleDate} a las ${scheduleTime} hrs en ${platforms.join(" y ")}. No se publicará automáticamente.`
    );

    setTimeout(() => {
      setSuccessBanner(null);
    }, 6000);
  };

  const handleDeletePost = (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Encabezado editorial */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-dk-oro-tinta">
            <Share2 size={15} />
            <span>Difusión & Comunidad Sagrada</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-normal tracking-tight text-dk-cafe md:text-4xl">
            Redes Sociales
          </h1>
          <p className="mt-1.5 text-sm text-dk-humo">
            Analítica real de la tienda y estudio de redacción para Instagram y Facebook. La publicación sigue siendo manual.
          </p>
        </div>

        {/* Estado de las cuentas (sin API conectada) */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-2xl border border-dk-oro/40 bg-white px-3.5 py-2 shadow-sm backdrop-blur-md">
            <span className="flex size-2 rounded-full bg-[#2f7a4f]" />
            <Instagram size={16} className="text-[#E1306C]" />
            <span className="text-xs font-medium text-dk-cafe">@dharmakadabra</span>
            <span className="rounded-full bg-[#f7ecd3] px-2 py-0.5 text-[10px] font-semibold text-[#72520f]">
              Publicación manual
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-dk-oro/40 bg-white px-3.5 py-2 shadow-sm backdrop-blur-md">
            <span className="flex size-2 rounded-full bg-[#2f7a4f]" />
            <Facebook size={16} className="text-[#1877F2]" />
            <span className="text-xs font-medium text-dk-cafe">Dharma Kadabra</span>
            <span className="rounded-full bg-[#f7ecd3] px-2 py-0.5 text-[10px] font-semibold text-[#72520f]">
              Publicación manual
            </span>
          </div>
        </div>
      </div>

      {/* Lo que sí medimos hoy: analítica real de la tienda (StoreVisit / ProductView) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Visitas a la tienda · 30 días", value: metrics.visits30d.toLocaleString("es-MX"), detail: `${metrics.visits7d.toLocaleString("es-MX")} en los últimos 7 días`, icon: Eye },
          { label: "Vistas de producto · 30 días", value: metrics.productViews30d.toLocaleString("es-MX"), detail: metrics.topProduct ? `Pieza más vista: ${metrics.topProduct}` : "Sin vistas registradas", icon: TrendingUp },
          { label: "Piezas publicadas", value: metrics.publishedProducts.toLocaleString("es-MX"), detail: "Visibles en /tienda", icon: Sparkles },
          { label: "Seguidores y alcance", value: "—", detail: "Sin conexión con Meta · Próximamente", icon: Users, pending: true },
        ].map(({ label, value, detail, icon: Icon, pending }) => (
          <Card key={label} className="glass-panel glass-panel-hover">
            <CardHeader className="flex-row items-center justify-between pb-2">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-dk-humo">{label}</CardDescription>
              <span className="grid size-9 place-items-center rounded-xl bg-dk-oro/12 text-dk-oro-tinta"><Icon size={18} /></span>
            </CardHeader>
            <CardContent>
              <span className={`font-serif text-3xl font-semibold ${pending ? "text-dk-humo" : "text-dk-cafe"}`}>{value}</span>
              <p className="mt-3 border-t border-dk-oro/40 pt-2 text-[11px] text-dk-humo">{detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>


      {/* Banner de Confirmación */}
      {successBanner && (
        <div role="status" className="flex items-center justify-between rounded-2xl border border-[#2f7a4f]/45 bg-[#e2f0e4] p-4 text-sm text-[#22603a] shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} className="text-[#22603a]" />
            <p className="font-medium">{successBanner}</p>
          </div>
          <button
            type="button"
            onClick={() => setSuccessBanner(null)}
            className="text-[#22603a] hover:text-dk-cafe"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {formError && (
        <div role="alert" className="flex items-center justify-between rounded-2xl border border-[#c8694b]/45 bg-[#f5e3de] p-4 text-sm text-[#8a3522]">
          <p>{formError}</p>
          <button type="button" onClick={() => setFormError(null)} className="text-[#8a3522] hover:text-dk-cafe">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Zona Principal: Formulario de Programación + Previsualización en Vivo */}
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Formulario de Programación de Publicaciones */}
        <div className="space-y-6">
          <Card className="glass-panel">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Sparkles size={20} className="text-dk-oro-tinta" />
                    Preparar publicación
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Redacta el mensaje y prepara un borrador local con fecha y plataformas. No se publica automáticamente.
                  </CardDescription>
                </div>
                <span className="rounded-full bg-dk-oro/20 px-3 py-1 text-xs font-medium text-dk-oro-tinta">
                  Studio Social Media
                </span>
              </div>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSchedulePost} className="space-y-5">
                {/* Selector de Canales */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-dk-humo">
                    Plataformas de destino
                  </label>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setTargetInstagram(!targetInstagram)}
                      className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                        targetInstagram
                          ? "border-[#E1306C] bg-[#E1306C]/10 text-[#E1306C]"
                          : "border-dk-oro/40 bg-white text-dk-humo hover:bg-dk-arena/60"
                      }`}
                    >
                      <Instagram size={17} />
                      Instagram (@dharmakadabra)
                      {targetInstagram && <span className="ml-1 text-xs font-bold">✓</span>}
                    </button>

                    <button
                      type="button"
                      onClick={() => setTargetFacebook(!targetFacebook)}
                      className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                        targetFacebook
                          ? "border-[#1877F2] bg-[#1877F2]/10 text-[#1877F2]"
                          : "border-dk-oro/40 bg-white text-dk-humo hover:bg-dk-arena/60"
                      }`}
                    >
                      <Facebook size={17} />
                      Facebook (Dharma Kadabra)
                      {targetFacebook && <span className="ml-1 text-xs font-bold">✓</span>}
                    </button>
                  </div>
                </div>

                {/* Área de texto para el Copy */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="post-content"
                      className="text-xs font-bold uppercase tracking-wider text-dk-humo"
                    >
                      Texto de la publicación (Copy)
                    </label>
                    <span className="text-xs text-dk-humo">
                      {content.length} caracteres
                    </span>
                  </div>
                  <textarea
                    id="post-content"
                    rows={5}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Escribe tu reflexión, anuncio de ritual, lanzamiento de talismanes o sabiduría del día... (ej: 'El despertar de la luna nos recuerda sembrar intenciones claras...')"
                    className="w-full rounded-2xl border border-dk-oro/40 bg-white p-4 text-sm leading-relaxed text-dk-cafe outline-none placeholder:text-dk-humo focus:border-dk-oro focus:ring-2 focus:ring-[#D4AF37]/25"
                  />
                </div>

                {/* Sugerencias Rápidas de Hashtags Sagrados */}
                <div>
                  <label className="mb-2 block text-xs font-semibold text-dk-humo">
                    Etiquetas sugeridas (Hashtags):
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_HASHTAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleAddHashtag(tag)}
                        className="rounded-full border border-dk-oro/40 bg-dk-oro/10 px-3 py-1 text-xs text-dk-oro-tinta transition hover:bg-dk-oro/20"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selector de Imagen / Multimedia */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-dk-humo">
                    Imagen para la publicación
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {PRESET_IMAGES.map((img) => (
                      <button
                        key={img.path}
                        type="button"
                        onClick={() => setSelectedImage(img.path)}
                        className={`group relative h-16 cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                          selectedImage === img.path
                            ? "border-dk-oro ring-2 ring-dk-oro/40"
                            : "border-transparent opacity-75 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={img.path}
                          alt={img.label}
                          fill
                          sizes="140px"
                          className="object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-dk-crema py-0.5 text-center text-[10px] text-dk-cafe">
                          {img.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fecha y Hora de Programación */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="schedule-date"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-dk-humo"
                    >
                      <Calendar size={14} /> Fecha de publicación
                    </label>
                    <input
                      id="schedule-date"
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="h-11 w-full rounded-xl border border-dk-oro/40 bg-white px-3 text-sm text-dk-cafe outline-none focus:border-dk-oro focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="schedule-time"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-dk-humo"
                    >
                      <Clock size={14} /> Hora programada
                    </label>
                    <input
                      id="schedule-time"
                      type="time"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className="h-11 w-full rounded-xl border border-dk-oro/40 bg-white px-3 text-sm text-dk-cafe outline-none focus:border-dk-oro focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                </div>

                {/* Botón de Enviar */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    type="submit"
                    disabled={!content.trim()}
                    className="h-11 gap-2 rounded-xl px-6 font-semibold"
                  >
                    <Send size={16} />
                    Guardar borrador local
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Cola de Publicaciones Programadas */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-dk-cafe">
                Cola de publicaciones de ejemplo ({posts.length})
              </h2>
              <span className="text-xs text-dk-humo">Borradores locales · sin publicación automática</span>
            </div>

            <div className="space-y-3">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col gap-4 rounded-2xl border border-dk-oro/40 bg-white p-4 shadow-sm backdrop-blur-md transition hover:bg-dk-arena/60 sm:flex-row sm:items-start"
                >
                  {post.image && (
                    <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl sm:h-20 sm:w-20">
                      <Image
                        src={post.image}
                        alt="Miniatura"
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {post.platforms.map((p) => (
                        <span
                          key={p}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            p === "instagram"
                              ? "bg-[#E1306C]/15 text-[#E1306C]"
                              : "bg-[#1877F2]/15 text-[#1877F2]"
                          }`}
                        >
                          {p === "instagram" ? <Instagram size={11} /> : <Facebook size={11} />}
                          {p}
                        </span>
                      ))}

                      <span className="inline-flex items-center gap-1 text-[11px] text-dk-humo">
                        <Calendar size={12} /> {post.date} a las {post.time} hrs
                      </span>

                      <span className="ml-auto rounded-full bg-[#f7ecd3] px-2 py-0.5 text-[10px] font-bold text-[#72520f]">
                        Borrador local
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-dk-cafe">
                      {post.content}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeletePost(post.id)}
                    aria-label="Cancelar publicación programada"
                    className="self-start rounded-lg p-1.5 text-dk-cafe transition hover:bg-[#f5e3de] hover:text-[#8a3522]"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Vista previa en Vivo estilo feed (Instagram / Facebook Mockup) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-dk-humo">
              Vista Previa en Vivo
            </h2>
            <div className="flex rounded-xl border border-dk-oro/40 bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPreviewPlatform("instagram")}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  previewPlatform === "instagram"
                    ? "border border-dk-oro/40 bg-dk-oro/15 text-dk-cafe"
                    : "text-dk-humo hover:text-dk-cafe"
                }`}
              >
                Instagram
              </button>
              <button
                type="button"
                onClick={() => setPreviewPlatform("facebook")}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  previewPlatform === "facebook"
                    ? "border border-dk-oro/40 bg-dk-oro/15 text-dk-cafe"
                    : "text-dk-humo hover:text-dk-cafe"
                }`}
              >
                Facebook
              </button>
            </div>
          </div>

          {/* Tarjeta Glassmorphism de Smartphone / Feed */}
          <div className="overflow-hidden glass-panel rounded-3xl">
            {/* Cabecera del Post */}
            <div className="flex items-center gap-3 border-b border-dk-oro/40 p-3.5">
              <span className="grid size-9 place-items-center rounded-full bg-gradient-to-tr from-[#ff7a1a] to-dk-oro p-0.5">
                <span className="grid size-full place-items-center rounded-full bg-dk-arena">
                  <Flame size={16} className="text-[#FF7300]" />
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-dk-cafe">
                  {previewPlatform === "instagram" ? "dharmakadabra" : "Dharma Kadabra Oficial"}
                </p>
                <p className="text-[10px] text-dk-humo">
                  {previewPlatform === "instagram" ? "Audio original · Templo Sagrado" : "Página espiritual · 1 min"}
                </p>
              </div>
              <span className="text-xs text-dk-humo">•••</span>
            </div>

            {/* Imagen del Post */}
            <div className="relative aspect-square w-full overflow-hidden bg-dk-arena">
              {selectedImage ? (
                <Image
                  src={selectedImage}
                  alt="Vista previa del post"
                  fill
                  sizes="380px"
                  className="object-cover"
                />
              ) : (
                <div className="grid size-full place-items-center text-xs text-dk-humo">
                  Sin imagen seleccionada
                </div>
              )}
            </div>

            {/* Acciones sociales */}
            <div className="flex items-center justify-between p-3">
              <div className="flex items-center gap-3 text-dk-cafe">
                <Heart size={18} className="cursor-pointer hover:text-[#8a3522]" />
                <MessageCircle size={18} className="cursor-pointer hover:text-dk-oro-tinta" />
                <Send size={18} className="cursor-pointer hover:text-dk-oro-tinta" />
              </div>
              <span className="text-[10px] font-semibold text-dk-humo">
                Programado: {scheduleDate}
              </span>
            </div>

            {/* Copy y Comentarios */}
            <div className="p-3 pt-0">
              <p className="text-xs font-semibold text-dk-cafe">
                {previewPlatform === "instagram" ? "1,248 me gusta" : "892 reacciones"}
              </p>
              <div className="mt-1.5 text-xs leading-relaxed text-dk-humo">
                <span className="font-semibold text-dk-cafe mr-1.5">
                  {previewPlatform === "instagram" ? "dharmakadabra" : "Dharma Kadabra"}
                </span>
                <span className="whitespace-pre-wrap">
                  {content.trim() ||
                    "Aquí se visualizará el texto que redactes en tiempo real para tu comunidad..."}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
