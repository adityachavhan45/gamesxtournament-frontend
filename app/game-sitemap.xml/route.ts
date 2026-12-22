import { gameSitemapXml, xmlResponse } from "@/lib/server/sitemapXml";

export async function GET() {
  return xmlResponse(await gameSitemapXml());
}
