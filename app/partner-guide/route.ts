import { PARTNER_GUIDE_HTML } from "./html";

export const dynamic = "force-static";

export function GET() {
  return new Response(PARTNER_GUIDE_HTML, {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
