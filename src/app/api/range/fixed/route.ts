import { NextResponse } from "next/server";

export async function GET() {
  // Mocked service: fixed discrete axis.
  return NextResponse.json({
    rangeValues: [1.99, 5.99, 10.99, 30.99, 50.99, 70.99],
  });
}

