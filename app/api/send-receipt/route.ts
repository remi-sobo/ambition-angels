import { NextResponse } from "next/server";

// Retired. The receipt is now sent by /api/save-donation, after Stripe confirms
// the payment (lib/site/receipt.ts). This route stays only to answer 404.
export async function POST() {
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
