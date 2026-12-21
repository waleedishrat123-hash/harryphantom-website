function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"public, max-age=60, stale-while-revalidate=300"}});}

export async function onRequestGet({request,env}){
  if(!env.DB)return json({success:false,error:"Knowledge base is temporarily unavailable."},503);
  const url=new URL(request.url),slug=(url.searchParams.get("slug")||"").trim().slice(0,120);
  try{
    if(slug){
      const guide=await env.DB.prepare("SELECT slug,title,category,excerpt,content,updated_at FROM guides WHERE slug=? COLLATE NOCASE AND status='published'").bind(slug).first();
      if(!guide)return json({success:false,error:"Guide not found."},404);
      return json({success:true,guide});
    }
    const rows=await env.DB.prepare("SELECT slug,title,category,excerpt,updated_at FROM guides WHERE status='published' ORDER BY datetime(updated_at) DESC,id DESC LIMIT 200").all();
    return json({success:true,guides:rows.results||[]});
  }catch(error){console.error("Public guides read error:",error);return json({success:false,error:"Could not load guides."},500);}
}
