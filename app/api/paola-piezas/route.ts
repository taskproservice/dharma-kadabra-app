import { NextResponse } from "next/server";
import piezas from "@/data/piezas.json";

export function GET() {
  return NextResponse.json(piezas, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
