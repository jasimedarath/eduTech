import { NextResponse } from "next/server";
import { heatmap } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json({ items: heatmap });
}
