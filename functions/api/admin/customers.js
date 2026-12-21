function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});}
function clean(value,max){return typeof value==="string"?value.trim().slice(0,max):"";}

export async function onRequestGet({request,env}){
  if(!env.DB)return json({success:false,error:"Database unavailable."},503);
  const url=new URL(request.url), email=clean(url.searchParams.get("email"),254), q=clean(url.searchParams.get("q"),120);
  try{
    if(email){
      const profile=await env.DB.prepare("SELECT * FROM customer_profiles WHERE customer_email = ? COLLATE NOCASE").bind(email).first();
      const ticketRows=await env.DB.prepare("SELECT ticket_number,customer_name,customer_email,subject,category,priority,status,created_at,updated_at FROM tickets WHERE customer_email = ? COLLATE NOCASE ORDER BY id DESC LIMIT 100").bind(email).all();
      const invoiceRows=await env.DB.prepare("SELECT id,invoice_number,ticket_number,currency,total,payment_status,due_date,created_at FROM invoices WHERE customer_email = ? COLLATE NOCASE ORDER BY id DESC LIMIT 100").bind(email).all();
      const firstTicket=ticketRows.results?.[0];
      const firstInvoice=invoiceRows.results?.[0];
      return json({success:true,customer:{customer_email:email,customer_name:profile?.customer_name||firstTicket?.customer_name||firstInvoice?.customer_name||email,customer_phone:profile?.customer_phone||"",billing_address:profile?.billing_address||"",notes:profile?.notes||"",created_at:profile?.created_at||null,updated_at:profile?.updated_at||null},tickets:ticketRows.results||[],invoices:invoiceRows.results||[]});
    }
    const pattern="%"+q.replace(/[\\%_]/g,"\\$&")+"%";
    const rows=await env.DB.prepare(`WITH all_customers AS (
      SELECT customer_email, customer_name, created_at FROM tickets
      UNION ALL SELECT customer_email, customer_name, created_at FROM invoices
    ), grouped AS (
      SELECT customer_email, MAX(customer_name) AS customer_name, MAX(created_at) AS last_activity
      FROM all_customers GROUP BY customer_email
    )
    SELECT g.customer_email, COALESCE(p.customer_name,g.customer_name) AS customer_name,
      p.customer_phone,p.billing_address,p.notes,g.last_activity,
      (SELECT COUNT(*) FROM tickets t WHERE t.customer_email=g.customer_email) AS ticket_count,
      (SELECT COUNT(*) FROM invoices i WHERE i.customer_email=g.customer_email) AS invoice_count
    FROM grouped g LEFT JOIN customer_profiles p ON p.customer_email=g.customer_email COLLATE NOCASE
    WHERE (?='' OR g.customer_email LIKE ? ESCAPE '\\' OR COALESCE(p.customer_name,g.customer_name) LIKE ? ESCAPE '\\')
    ORDER BY datetime(g.last_activity) DESC LIMIT 200`).bind(q,pattern,pattern).all();
    return json({success:true,customers:rows.results||[],total:(rows.results||[]).length});
  }catch(error){console.error("Customer CRM read error:",error);return json({success:false,error:"Could not load customer records."},500);}
}

export async function onRequestPatch({request,env}){
  if(!env.DB)return json({success:false,error:"Database unavailable."},503);
  let data;try{data=await request.json();}catch{return json({success:false,error:"Invalid JSON."},400);}
  const email=clean(data?.customer_email,254).toLowerCase();
  const name=clean(data?.customer_name,120), phone=clean(data?.customer_phone,40), address=clean(data?.billing_address,250), notes=clean(data?.notes,3000);
  if(!email||email.length>254||!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))return json({success:false,error:"Enter a valid customer email."},400);
  if(!name)return json({success:false,error:"Customer name is required."},400);
  try{
    await env.DB.prepare(`INSERT INTO customer_profiles (customer_email,customer_name,customer_phone,billing_address,notes)
      VALUES (?,?,?,?,?) ON CONFLICT(customer_email) DO UPDATE SET customer_name=excluded.customer_name,customer_phone=excluded.customer_phone,billing_address=excluded.billing_address,notes=excluded.notes,updated_at=CURRENT_TIMESTAMP`).bind(email,name,phone,address,notes).run();
    return json({success:true,message:"Customer profile saved."});
  }catch(error){console.error("Customer CRM save error:",error);return json({success:false,error:"Could not save customer profile."},500);}
}
