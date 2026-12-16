import { NextResponse } from "next/server";
import { exec } from "node:child_process";
import { currentUser } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const { format } = await req.json();
  return new Promise((resolve) => {
    exec(`./scripts/export.sh ${user.id} ${format}`, (err, stdout) => {
      resolve(NextResponse.json({ ok: !err, out: stdout }));
    });
  });
}
