const CURRENCIES = ["USD","PKR","GBP","AUD","EUR","CAD","AED","SAR"];
const STATUSES = ["Paid","Unpaid"];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: {
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":"no-store"
  }});
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({success:false,error:"Database unavailable."},503);
  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id") || 0);
  try {
    if (id) {
      const invoice = await env.DB.prepare("SELECT * FROM invoices WHERE id = ?").bind(id).first();
      if (!invoice) return json({success:false,error:"Invoice not found."},404);
      let items = [];
      try { items = JSON.parse(invoice.items_json); } catch {}
      return json({success:true,invoice:{...invoice,items}});
    }
    const status = url.searchParams.get("status") || "all";
    if (status !== "all" && !STATUSES.includes(status)) return json({success:false,error:"Invalid payment status."},400);
    const where = status === "all" ? "" : "WHERE payment_status = ?";
    const query = env.DB.prepare("SELECT id,invoice_number,ticket_number,customer_name,customer_email,currency,total,payment_status,due_date,created_at FROM invoices "+where+" ORDER BY id DESC LIMIT 100");
    const result = status === "all" ? await query.all() : await query.bind(status).all();
    const summary = await env.DB.prepare("SELECT COUNT(*) AS count, COALESCE(SUM(total),0) AS total, SUM(CASE WHEN payment_status='Paid' THEN 1 ELSE 0 END) AS paid_count, SUM(CASE WHEN payment_status='Unpaid' THEN 1 ELSE 0 END) AS unpaid_count, COALESCE(SUM(CASE WHEN payment_status='Paid' THEN total ELSE 0 END),0) AS paid_total, COALESCE(SUM(CASE WHEN payment_status='Unpaid' THEN total ELSE 0 END),0) AS unpaid_total FROM invoices").first();
    return json({success:true,invoices:result.results || [],summary:summary || {}});
  } catch (error) {
    console.error("Invoice list error:",error);
    return json({success:false,error:"Could not load invoices."},500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({success:false,error:"Database unavailable."},503);
  let data;
  try { data = await request.json(); } catch { return json({success:false,error:"Invalid JSON."},400); }
  if (!data || typeof data !== "object" || Array.isArray(data)) return json({success:false,error:"Invalid request."},400);
  const ticketNumber = typeof data.ticket_number === "string" ? data.ticket_number.trim() : "";
  const currency = typeof data.currency === "string" ? data.currency : "";
  const items = Array.isArray(data.items) ? data.items : [];
  const discount = Number(data.discount || 0);
  const taxRate = Number(data.tax_rate || 0);
  const paymentStatus = data.payment_status || "Unpaid";
  const dueDate = typeof data.due_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.due_date) ? data.due_date : null;
  const phone = String(data.customer_phone || "").trim().slice(0,40);
  const address = String(data.billing_address || "").trim().slice(0,250);
  const paymentMethod = String(data.payment_method || "").trim().slice(0,200);
  const notes = String(data.notes || "").trim().slice(0,1000);
  if (!ticketNumber || ticketNumber.length > 64) return json({success:false,error:"Select a valid support ticket."},400);
  if (!CURRENCIES.includes(currency)) return json({success:false,error:"Unsupported currency."},400);
  if (!STATUSES.includes(paymentStatus)) return json({success:false,error:"Invalid payment status."},400);
  if (!items.length || items.length > 30) return json({success:false,error:"Add between 1 and 30 invoice line items."},400);
  const cleanItems = [];
  for (const item of items) {
    const description = typeof item.description === "string" ? item.description.trim().slice(0,250) : "";
    const amount = Number(item.amount);
    if (!description || !Number.isFinite(amount) || amount <= 0 || amount > 1000000000) return json({success:false,error:"Each line item needs a description and a valid positive amount."},400);
    cleanItems.push({description,amount:Math.round(amount*100)/100});
  }
  const subtotal = Math.round(cleanItems.reduce((sum,item)=>sum+item.amount,0)*100)/100;
  if (!Number.isFinite(discount) || discount < 0 || discount > subtotal) return json({success:false,error:"Discount must be between zero and subtotal."},400);
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) return json({success:false,error:"Tax rate must be between 0 and 100."},400);
  const cleanDiscount = Math.round(discount*100)/100;
  const taxAmount = Math.round((subtotal-cleanDiscount)*taxRate)/100;
  const total = Math.round((subtotal-cleanDiscount+taxAmount)*100)/100;
  try {
    const ticket = await env.DB.prepare("SELECT ticket_number,customer_name,customer_email FROM tickets WHERE ticket_number = ?").bind(ticketNumber).first();
    if (!ticket) return json({success:false,error:"The selected support ticket was not found."},404);
    const datePart = new Date().toISOString().slice(0,10).replace(/-/g,"");
    const invoiceNumber = "HP-INV-"+datePart+"-"+crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();
    const result = await env.DB.prepare("INSERT INTO invoices (invoice_number,ticket_number,customer_name,customer_email,customer_phone,billing_address,currency,items_json,subtotal,discount,tax_rate,tax_amount,total,payment_status,due_date,payment_method,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(invoiceNumber,ticket.ticket_number,ticket.customer_name,ticket.customer_email,phone,address,currency,JSON.stringify(cleanItems),subtotal,cleanDiscount,taxRate,taxAmount,total,paymentStatus,dueDate,paymentMethod,notes).run();
    return json({success:true,id:result.meta?.last_row_id,invoice_number:invoiceNumber,total,currency,message:"Invoice saved to history."},201);
  } catch (error) {
    console.error("Invoice create error:",error);
    return json({success:false,error:"Could not save invoice."},500);
  }
}

export async function onRequestPatch({ request, env }) {
  if (!env.DB) return json({success:false,error:"Database unavailable."},503);
  let data;
  try { data = await request.json(); } catch { return json({success:false,error:"Invalid JSON."},400); }
  const id = Number(data?.id || 0);
  const status = data?.payment_status;
  if (!Number.isInteger(id) || id < 1 || !STATUSES.includes(status)) return json({success:false,error:"Provide a valid invoice ID and payment status."},400);
  try {
    const result = await env.DB.prepare("UPDATE invoices SET payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").bind(status,id).run();
    if (!result.meta?.changes) return json({success:false,error:"Invoice not found."},404);
    return json({success:true,message:"Invoice payment status updated."});
  } catch (error) {
    console.error("Invoice update error:",error);
    return json({success:false,error:"Could not update invoice."},500);
  }
}
