import { supabaseServer } from "@/lib/supabase-server";
import DOMPurify from "isomorphic-dompurify";

export default async function Post({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: post } = await sb.from("posts").select("title, body_html").eq("id", id).single();
  const { data: comments } = await sb.from("comments").select("id, author, html").eq("post_id", id);
  return (
    <article>
      <h1>{post?.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post?.body_html ?? "") }} />
      {comments?.map((c) => (
        <div key={c.id}>
          <a href={c.author.website}>{c.author.name}</a>
          <div dangerouslySetInnerHTML={{ __html: c.html }} />
        </div>
      ))}
    </article>
  );
}
