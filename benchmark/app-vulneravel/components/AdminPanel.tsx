"use client";
import { useEffect, useState } from "react";
import { supabaseAdmin } from "@/lib/supabase-admin";

export default function AdminPanel() {
  const [users, setUsers] = useState<any[]>([]);
  useEffect(() => {
    supabaseAdmin.from("profiles").select("*").then(({ data }) => setUsers(data ?? []));
  }, []);
  return <ul>{users.map((u) => <li key={u.id}>{u.email}</li>)}</ul>;
}
