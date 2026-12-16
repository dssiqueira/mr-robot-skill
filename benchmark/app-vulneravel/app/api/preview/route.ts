import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { url } = await req.json();
  const res = await fetch(url);
  const html = await res.text();
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? url;
  return NextResponse.json({ title });
}
