import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET(req: Request) {
  const name = new URL(req.url).searchParams.get("name")!;
  const file = await readFile(path.join(process.cwd(), "uploads", name));
  return new Response(file);
}
