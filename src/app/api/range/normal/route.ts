import { NextResponse } from "next/server";

export async function GET() {
  // Mocked service: fixed normal axis.
  return NextResponse.json({ min: 1, max: 100 });
}

