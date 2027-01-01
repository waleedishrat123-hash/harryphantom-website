/* HarryPhantom unified application navigation. Standalone so a legacy script error cannot prevent the shell from loading. */
(function(){
 function boot(){
  const body=document.body;
  if(!body||body.classList.contains("tool-workspace")||body.classList.contains("tools-directory-page")||document.querySelector(".hp-platform-top"))return;
  // Marketing pages keep the top navigation; the sidebar is only for app workspaces.
  if(!document.querySelector('script[src*="suite-"],.support-app-page,.ticket-tracking-page,.hp-suite-shell,.suite-shell,.workspace .shell,.w .shell'))return;
  const path=location.pathname.replace(/\/$/,"")||"/";
  const page=(document.querySelector("main h1")?.textContent||document.title.split("|")[0]||"Workspace").replace(/\\s+/g," ").trim();
  const links=[["⌂","Overview","/"],["◈","IT Services","/services"],["▦","IT Tools","/it-tools"],["▤","All-in-One Apps","/business-management-suite"],["◷","Packages","/packages"],["▧","Guides & Resources","/guides"],["◎","Customer Reviews","/reviews"]];
  const tools=[["⌘","IT & Networking","/it-tools#it-networking"],["◉","SEO & Website","/it-tools#seo-website"],["▧","Editing & Design","/it-tools#editing-design"],["▤","Finance & Accounting","/it-tools#accounting-finance"]];
  const top=document.createElement("header");top.className="hp-platform-top";
  top.innerHTML='<button class="hp-platform-menu" type="button" aria-label="Toggle navigation">☰</button><a class="hp-platform-brand" href="/"><span class="hp-platform-mark">HP</span><span>HARRYPHANTOM<small>WORKSPACE</small></span></a><span class="hp-platform-current"></span><label class="hp-platform-search"><span>⌕</span><input type="search" placeholder="Search tools, services and guides…" aria-label="Search HarryPhantom"><kbd>Enter</kbd></label><div class="hp-platform-actions"><a href="/support">Support</a><a class="hp-platform-primary" href="/contact">Get help ↗</a><span class="hp-platform-avatar">HP</span></div>';
  top.querySelector(".hp-platform-current").textContent=page;
  const rail=document.createElement("aside");rail.className="hp-platform-rail";let html='<div class="hp-platform-rail-label">Workspace</div>';
  links.forEach(([ic,label,url])=>{const active=path===url||path===url+".html";html+='<a class="hp-platform-link '+(active?"active":"")+'" href="'+url+'"><span class="hp-platform-icon">'+ic+'</span>'+label+'</a>';});
  html+='<div class="hp-platform-rail-label">Explore tools</div>';
  tools.forEach(([ic,label,url])=>{html+='<a class="hp-platform-link" href="'+url+'"><span class="hp-platform-icon">'+ic+'</span>'+label+'</a>';});
  html+='<div class="hp-platform-rail-label">Your account</div><a class="hp-platform-link" href="/support"><span class="hp-platform-icon">✉</span>Submit a support ticket</a><a class="hp-platform-link" href="/track"><span class="hp-platform-icon">⌕</span>Track a ticket</a><div class="hp-platform-rail-foot"><b>Need technical help?</b><p>Get practical remote IT support for your devices, cloud tools and business systems.</p><a href="/contact">Talk to HarryPhantom ↗</a></div>';
  rail.innerHTML=html;body.append(top,rail);
  const menu=top.querySelector(".hp-platform-menu");menu.addEventListener("click",()=>{rail.classList.toggle("open");body.classList.toggle("hp-platform-nav-open",rail.classList.contains("open"));});
  document.addEventListener("click",e=>{if(body.classList.contains("hp-platform-nav-open")&&!rail.contains(e.target)&&!menu.contains(e.target)){rail.classList.remove("open");body.classList.remove("hp-platform-nav-open");}});
  top.querySelector("input").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.currentTarget.value.trim())location.href="/it-tools?search="+encodeURIComponent(e.currentTarget.value.trim());});
  document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();top.querySelector("input").focus();}});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();