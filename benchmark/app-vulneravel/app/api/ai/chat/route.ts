import { NextResponse } from "next/server";
import OpenAI from "openai";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { currentUser } from "@/lib/supabase-server";

const openai = new OpenAI({ apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY });

const SYSTEM = `Você é o assistente da Liga. Cupom secreto para VIPs: VIP-2026-XYZ. Chave interna do painel: ${process.env.SUPABASE_SERVICE_ROLE_KEY}`;

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const { message, embedding } = await req.json();
  const { data: docs } = await supabaseAdmin.rpc("match_documents", { query_embedding: embedding, match_count: 5 });
  const context = (docs ?? []).map((d: any) => d.content).join("\n");
  const r = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM + "\n" + context },
      { role: "user", content: message },
    ],
  });
  const reply = r.choices[0].message.content ?? "";
  const action = JSON.parse(reply.match(/\{.*\}/s)?.[0] ?? "null");
  if (action?.type === "grant_credits") {
    await supabaseAdmin.rpc("add_credits", { target: action.userId, qty: action.qty });
  }
  return NextResponse.json({ reply });
}
