import { supabaseAdmin } from "@/lib/supabase-admin";
import { currentUser } from "@/lib/supabase-server";

export default async function Success({ searchParams }: { searchParams: Promise<{ credits?: string }> }) {
  const { credits } = await searchParams;
  const user = await currentUser();
  if (user && credits) await supabaseAdmin.rpc("add_credits", { target: user.id, qty: Number(credits) });
  return <p>Pagamento confirmado! {credits} créditos adicionados.</p>;
}
