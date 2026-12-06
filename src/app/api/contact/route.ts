import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      message?: string;
    };

    const email = (body.email || "").trim();
    const message = (body.message || "").trim();

    if (!email || !email.includes("@") || !message) {
      return NextResponse.json(
        { error: "Please provide a valid email address and message." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      ticketId: `HC-${Math.floor(100000 + Math.random() * 900000)}`,
      receivedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
