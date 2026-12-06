import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    name?: string;
    email?: string;
    message?: string;
  };

  if (!body.email || !body.message) {
    return NextResponse.json(
      { error: "Please provide both your email and message." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    ticketId: `HC-${Math.floor(100000 + Math.random() * 900000)}`,
    receivedAt: new Date().toISOString(),
  });
}
