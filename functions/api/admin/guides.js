const CATEGORIES=["Windows","macOS","Networking","Security & Privacy","Email & Cloud","Microsoft 365","Google Workspace","General IT"];
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});}
function clean(v,max){return typeof v==="string"?v.trim().slice(0,max):"";}
function validSlug(v){return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)&&v.length<=120;}

export async function onRequestGet({env}){
  if(!env.DB)return json({success:false,error:"Database unavailable."},503);
  try{
    const rows=await env.DB.prepare("SELECT id,slug,title,category,excerpt,content,status,created_at,updated_at FROM guides ORDER BY datetime(updated_at) DESC,id DESC LIMIT 300").all();
    return json({success:true,guides:rows.results||[],categories:CATEGORIES});
  }catch(error){console.error("Admin guides read error:",error);return json({success:false,error:"Could not load guides."},500);}
}

export async function onRequestPost({request,env}){
  if(!env.DB)return json({success:false,error:"Database unavailable."},503);
  let data;try{data=await request.json();}catch{return json({success:false,error:"Invalid JSON."},400);}
  const slug=clean(data?.slug,120).toLowerCase(),title=clean(data?.title,180),category=clean(data?.category,60),excerpt=clean(data?.excerpt,320),content=clean(data?.content,20000),status=data?.status;
  if(!validSlug(slug))return json({success:false,error:"Use a URL slug with lowercase letters, numbers and hyphens."},400);
  if(!title||!excerpt||!content)return json({success:false,error:"Title, summary and guide content are required."},400);
  if(!CATEGORIES.includes(category))return json({success:false,error:"Choose a valid category."},400);
  if(!["draft","published"].includes(status))return json({success:false,error:"Invalid publishing status."},400);
  try{
    const result=await env.DB.prepare("INSERT INTO guides (slug,title,category,excerpt,content,status) VALUES (?,?,?,?,?,?)").bind(slug,title,category,excerpt,content,status).run();
    return json({success:true,id:result.meta?.last_row_id,message:status==="published"?"Guide published.":"Draft saved."},201);
  }catch(error){
    if(String(error?.message||"").toLowerCase().includes("unique"))return json({success:false,error:"That URL slug is already in use."},409);
    console.error("Guide create error:",error);return json({success:false,error:"Could not save guide."},500);
  }
}

export async function onRequestPatch({request,env}){
  if(!env.DB)return json({success:false,error:"Database unavailable."},503);
  let data;try{data=await request.json();}catch{return json({success:false,error:"Invalid JSON."},400);}
  const id=Number(data?.id),slug=clean(data?.slug,120).toLowerCase(),title=clean(data?.title,180),category=clean(data?.category,60),excerpt=clean(data?.excerpt,320),content=clean(data?.content,20000),status=data?.status;
  if(!Number.isInteger(id)||id<1||!validSlug(slug)||!title||!excerpt||!content||!CATEGORIES.includes(category)||!["draft","published"].includes(status))return json({success:false,error:"Check all guide fields and try again."},400);
  try{
    const result=await env.DB.prepare("UPDATE guides SET slug=?,title=?,category=?,excerpt=?,content=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(slug,title,category,excerpt,content,status,id).run();
    if(!result.meta?.changes)return json({success:false,error:"Guide not found."},404);
    return json({success:true,message:status==="published"?"Guide updated and published.":"Guide saved as draft."});
  }catch(error){
    if(String(error?.message||"").toLowerCase().includes("unique"))return json({success:false,error:"That URL slug is already in use."},409);
    console.error("Guide update error:",error);return json({success:false,error:"Could not update guide."},500);
  }
}

export async function onRequestDelete({request,env}){
  if(!env.DB)return json({success:false,error:"Database unavailable."},503);
  let data;try{data=await request.json();}catch{return json({success:false,error:"Invalid JSON."},400);}
  const id=Number(data?.id);
  if(!Number.isInteger(id)||id<1)return json({success:false,error:"A valid guide ID is required."},400);
  try{
    const result=await env.DB.prepare("DELETE FROM guides WHERE id=?").bind(id).run();
    if(!result.meta?.changes)return json({success:false,error:"Guide not found."},404);
    return json({success:true,message:"Guide deleted."});
  }catch(error){console.error("Guide delete error:",error);return json({success:false,error:"Could not delete guide."},500);}
}
