import { tournamentSitemapXml, xmlResponse } from "@/lib/server/sitemapXml";

export async function GET() {
  return xmlResponse(await tournamentSitemapXml());
}
