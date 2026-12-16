import { NextResponse } from "next/server";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  const { rows } = await pool.query(`select display_name, credits from profiles where display_name ilike '%${q}%'`);
  return NextResponse.json(rows);
}
