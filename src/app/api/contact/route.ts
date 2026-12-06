import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; message?: string };
    if (!body.email?.trim().includes("@") || !body.message?.trim()) {
      return NextResponse.json({ error: "Please provide a valid email address and message." }, { status: 400 });
    }
    return NextResponse.json({ error: "Message delivery is not configured. Please email contact@heavenclip.com directly." }, { status: 503 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
