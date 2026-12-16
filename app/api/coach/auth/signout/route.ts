import { NextResponse } from "next/server";
import { signOut } from "@/lib/coach/auth";

export async function POST() {
  await signOut();
  return NextResponse.json({ success: true });
}
