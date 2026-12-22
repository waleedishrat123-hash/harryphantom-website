function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});}

export async function onRequestGet({request,env}){
  if(!env.DB)return json({success:false,error:"Database unavailable."},503);
  const url=new URL(request.url);
  const days=Math.min(Math.max(Number(url.searchParams.get("days"))||30,1),90);
  const cutoff=`-${days} days`;
  try{
    const [ticketTotals,ticketTrend,ticketCategories,priorityMix,aging,invoiceTotals,invoiceCurrencies,overdueInvoices,customerTotals,newCustomers,topCustomers,trafficTotals]=await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN status='open' THEN 1 ELSE 0 END) AS open,SUM(CASE WHEN status='in_progress' THEN 1 ELSE 0 END) AS in_progress,SUM(CASE WHEN status IN ('resolved','closed') THEN 1 ELSE 0 END) AS completed,SUM(CASE WHEN priority='urgent' AND status NOT IN ('resolved','closed') THEN 1 ELSE 0 END) AS urgent FROM tickets").first(),
      env.DB.prepare("SELECT date(created_at) AS day,COUNT(*) AS created,SUM(CASE WHEN status IN ('resolved','closed') THEN 1 ELSE 0 END) AS completed FROM tickets WHERE datetime(created_at)>=datetime('now',?) GROUP BY date(created_at) ORDER BY day").bind(cutoff).all(),
      env.DB.prepare("SELECT COALESCE(category,'Uncategorised') AS category,COUNT(*) AS count FROM tickets WHERE datetime(created_at)>=datetime('now',?) GROUP BY category ORDER BY count DESC LIMIT 8").bind(cutoff).all(),
      env.DB.prepare("SELECT priority,COUNT(*) AS count FROM tickets WHERE status NOT IN ('resolved','closed') GROUP BY priority ORDER BY CASE priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 WHEN 'normal' THEN 3 ELSE 4 END").all(),
      env.DB.prepare("SELECT SUM(CASE WHEN status NOT IN ('resolved','closed') AND datetime(created_at)<datetime('now','-48 hours') THEN 1 ELSE 0 END) AS older_48h,SUM(CASE WHEN status NOT IN ('resolved','closed') AND datetime(created_at)<datetime('now','-7 days') THEN 1 ELSE 0 END) AS older_7d FROM tickets").first(),
      env.DB.prepare("SELECT COUNT(*) AS count,SUM(CASE WHEN payment_status='Paid' THEN 1 ELSE 0 END) AS paid_count,SUM(CASE WHEN payment_status='Unpaid' THEN 1 ELSE 0 END) AS unpaid_count FROM invoices WHERE datetime(created_at)>=datetime('now',?)").bind(cutoff).first(),
      env.DB.prepare("SELECT currency,payment_status,COUNT(*) AS count,COALESCE(SUM(total),0) AS amount FROM invoices WHERE datetime(created_at)>=datetime('now',?) GROUP BY currency,payment_status ORDER BY currency,payment_status").bind(cutoff).all(),
      env.DB.prepare("SELECT invoice_number,customer_name,customer_email,currency,total,due_date,created_at FROM invoices WHERE payment_status='Unpaid' AND due_date IS NOT NULL AND date(due_date)<date('now') ORDER BY date(due_date) ASC LIMIT 10").all(),
      env.DB.prepare("SELECT COUNT(DISTINCT customer_email) AS total FROM (SELECT customer_email FROM tickets UNION SELECT customer_email FROM invoices)").first(),
      env.DB.prepare("SELECT COUNT(DISTINCT customer_email) AS total FROM (SELECT customer_email FROM tickets WHERE datetime(created_at)>=datetime('now',?) UNION SELECT customer_email FROM invoices WHERE datetime(created_at)>=datetime('now',?))").bind(cutoff,cutoff).first(),
      env.DB.prepare("SELECT customer_email,MAX(customer_name) AS customer_name,COUNT(*) AS ticket_count,MAX(created_at) AS last_seen FROM tickets WHERE datetime(created_at)>=datetime('now',?) GROUP BY customer_email ORDER BY ticket_count DESC,last_seen DESC LIMIT 8").bind(cutoff).all(),
      env.DB.prepare("SELECT COUNT(*) AS views,COUNT(DISTINCT session_id) AS visitors FROM analytics_events WHERE datetime(created_at)>=datetime('now',?)").bind(cutoff).first()
    ]);
    const attention=await env.DB.prepare("SELECT ticket_number,customer_name,customer_email,subject,priority,status,created_at,CAST((julianday('now')-julianday(created_at))*24 AS INTEGER) AS age_hours FROM tickets WHERE status NOT IN ('resolved','closed') AND (priority IN ('urgent','high') OR datetime(created_at)<datetime('now','-48 hours')) ORDER BY CASE priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 ELSE 3 END,datetime(created_at) ASC LIMIT 12").all();
    return json({success:true,days,generated_at:new Date().toISOString(),tickets:{...(ticketTotals||{}),aging:aging||{},trend:ticketTrend.results||[],categories:ticketCategories.results||[],priorities:priorityMix.results||[],attention:attention.results||[]},invoices:{...(invoiceTotals||{}),currencies:invoiceCurrencies.results||[],overdue:overdueInvoices.results||[]},customers:{...(customerTotals||{}),new_in_period:newCustomers?.total||0,top:topCustomers.results||[]},traffic:trafficTotals||{views:0,visitors:0}});
  }catch(error){console.error("Operations report error:",error);return json({success:false,error:"Could not build operations report. Check that the tickets, invoices and analytics migrations are applied."},500);}
}
