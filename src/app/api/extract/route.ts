import { NextResponse } from "next/server";
import { extractPlacementEmail } from "@/lib/extractor";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawEmail = typeof body?.rawEmail === "string" ? body.rawEmail.trim() : "";

    if (!rawEmail || rawEmail.length < 15) {
      return NextResponse.json(
        { error: "Please paste a valid placement email (at least 15 characters)." },
        { status: 400 }
      );
    }

    const result = await extractPlacementEmail(rawEmail);
    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/extract error:", error);
    return NextResponse.json(
      { error: "Failed to process email extraction." },
      { status: 500 }
    );
  }
}
