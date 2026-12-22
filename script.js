// HarryPhantom site configuration
const SITE_CONFIG = { email: "waleedishrat123@gmail.com", whatsappNumber: "923024890090" };
const year = document.getElementById("year"); if (year) year.textContent = new Date().getFullYear();
const menuButton = document.querySelector(".menu-toggle"); const navEl = document.querySelector(".nav");
if (navEl) {
  // Keep the main navigation short; group useful secondary destinations under Explore.
  const primaryPaths = ["/services", "/packages", "/about", "/contact", "/support", "/book-consultation"];
  const links = Array.from(navEl.querySelectorAll("a"));
  const cta = links.find(a => a.classList.contains("nav-cta")) || links.find(a => a.getAttribute("href") === "/support");
  const primary = links.filter(a => a !== cta && primaryPaths.some(path => a.getAttribute("href") === path));
  const secondary = links.filter(a => !primary.includes(a) && a !== cta);
  const explore = document.createElement("div");
  explore.className = "nav-dropdown";
  const trigger = document.createElement("button");
  trigger.className = "nav-dropdown-trigger";
  trigger.type = "button";
  trigger.textContent = "Explore";
  trigger.setAttribute("aria-expanded", "false");
  const panel = document.createElement("div");
  panel.className = "nav-dropdown-panel";
  panel.hidden = true;
  secondary.forEach(a => panel.appendChild(a));
  if (secondary.length) {
    explore.append(trigger, panel);
    navEl.replaceChildren(...primary, explore, ...(cta ? [cta] : []));
    trigger.addEventListener("click", event => {
      event.stopPropagation();
      const open = panel.hidden;
      panel.hidden = !open;
      explore.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", event => {
      if (!explore.contains(event.target)) {
        explore.classList.remove("is-open");
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        explore.classList.remove("is-open");
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        trigger.focus();
      }
    });
  }
  navEl.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    navEl.classList.remove("open");
    explore.classList.remove("is-open");
    panel.hidden = true;
    if (menuButton) menuButton.setAttribute("aria-expanded", "false");
  }));
}
if (menuButton && navEl) { menuButton.addEventListener("click", () => { const open = navEl.classList.toggle("open"); menuButton.setAttribute("aria-expanded", String(open)); }); }
document.querySelectorAll(".email-link").forEach(a => { a.href = `mailto:${SITE_CONFIG.email}`; a.textContent = SITE_CONFIG.email; });
document.querySelectorAll(".whatsapp-link").forEach(a => { a.href = `https://wa.me/${SITE_CONFIG.whatsappNumber}`; });
if ("IntersectionObserver" in window) { const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } }), { threshold: 0.12 }); document.querySelectorAll(".reveal").forEach(el => observer.observe(el)); } else { document.querySelectorAll(".reveal").forEach(el => el.classList.add("is-visible")); }
const form = document.getElementById("contactForm"); if (form) { const params = new URLSearchParams(window.location.search); const packageValue = params.get("package"); if (packageValue) { const msg = form.querySelector("textarea[name=message]"); if (msg) msg.value = `I am interested in the ${packageValue} package. Please contact me with details.`; } form.addEventListener("submit", event => { event.preventDefault(); const data = new FormData(form); const subject = encodeURIComponent(`HarryPhantom enquiry — ${data.get("topic")}`); const body = encodeURIComponent(`Name: ${data.get("name")}
Email: ${data.get("email")}
Country / time zone: ${data.get("location") || "Not specified"}
Service: ${data.get("topic")}

Message:
${data.get("message")}

— Sent from HarryPhantom website`); const feedback = form.querySelector(".form-feedback"); if (feedback) feedback.textContent = "Opening your email app with the enquiry details…"; window.location.href = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`; }); }

// Anonymous website analytics: one event for every page load.
if (!document.querySelector('script[data-hp-analytics]')) {
  const analyticsScript = document.createElement("script");
  analyticsScript.src = "/analytics-client.js";
  analyticsScript.defer = true;
  analyticsScript.dataset.hpAnalytics = "true";
  document.head.appendChild(analyticsScript);
}




// Persistent customer contact shortcut and asynchronous support chat.
(function(){
 if(document.querySelector(".hp-chat-launcher"))return;
 const root=document.createElement("div");root.className="hp-chat-widget";
 root.innerHTML='<a class="hp-whatsapp-launcher" href="https://wa.me/923024890090" target="_blank" rel="noopener noreferrer" aria-label="Chat with HarryPhantom on WhatsApp"><span aria-hidden="true">◉</span> WhatsApp</a><button class="hp-chat-launcher" type="button" aria-expanded="false">Chat with support <span aria-hidden="true">↗</span></button><section class="hp-chat-panel" hidden aria-label="HarryPhantom chat"><header><strong>HarryPhantom Support</strong><button type="button" class="hp-chat-close" aria-label="Close chat">×</button><small>Send a message. Replies may not be instant.</small></header><div class="hp-chat-content"></div></section>';
 document.body.appendChild(root);
 const launcher=root.querySelector(".hp-chat-launcher"),panel=root.querySelector(".hp-chat-panel"),content=root.querySelector(".hp-chat-content"),close=root.querySelector(".hp-chat-close");
 let token=localStorage.getItem("hp_chat_token")||"",poller=null,lastId=0;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
 function open(){panel.hidden=false;launcher.setAttribute("aria-expanded","true");if(token)renderThread();else renderStart();}
 function shut(){panel.hidden=true;launcher.setAttribute("aria-expanded","false");if(poller){clearInterval(poller);poller=null;}}
 launcher.addEventListener("click",()=>panel.hidden?open():shut());close.addEventListener("click",shut);
 async function api(data){const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||"Chat request failed.");return d;}
 function renderStart(){content.replaceChildren();const intro=el("p","hp-chat-intro","Leave your name, email and question. We will reply when a team member is available.");const form=el("form","hp-chat-form");form.innerHTML='<label>Your name<input name="name" maxlength="100" required autocomplete="name"></label><label>Email address<input name="email" type="email" maxlength="254" required autocomplete="email"></label><label>How can we help?<textarea name="message" maxlength="2000" required rows="3"></textarea></label><button type="submit">Start conversation</button><p class="hp-chat-status" role="status"></p>';content.append(intro,form);form.addEventListener("submit",async e=>{e.preventDefault();const b=form.querySelector("button"),status=form.querySelector(".hp-chat-status"),fd=new FormData(form);b.disabled=true;status.textContent="Sending…";try{const d=await api({action:"start",name:fd.get("name"),email:fd.get("email"),message:fd.get("message")});token=d.token;localStorage.setItem("hp_chat_token",token);renderThread();}catch(err){status.textContent=err.message;b.disabled=false;}});}
 function renderThread(){content.replaceChildren();const log=el("div","hp-chat-log");log.setAttribute("aria-live","polite");const form=el("form","hp-chat-form hp-chat-send");form.innerHTML='<label>Message<textarea name="message" maxlength="2000" required rows="2" placeholder="Write a message…"></textarea></label><button type="submit">Send</button><p class="hp-chat-status" role="status"></p>';content.append(log,form);form.addEventListener("submit",async e=>{e.preventDefault();const input=form.elements.message,b=form.querySelector("button"),status=form.querySelector(".hp-chat-status");b.disabled=true;try{await api({action:"message",token,message:input.value});input.value="";status.textContent="Message sent." ;await poll();}catch(err){status.textContent=err.message;}finally{b.disabled=false;}});poll();if(poller)clearInterval(poller);poller=setInterval(poll,7000);}
 async function poll(){if(!token)return;try{const d=await api({action:"poll",token});const log=content.querySelector(".hp-chat-log");if(!log)return;log.replaceChildren();for(const m of d.messages||[]){lastId=Math.max(lastId,Number(m.id));const b=el("div","hp-chat-bubble "+(m.sender==="admin"?"hp-chat-agent":"hp-chat-visitor"),m.message);log.append(b);}if(d.status==="closed"){const n=el("p","hp-chat-status","This conversation is closed. Please start a new support request.");content.append(n);}log.scrollTop=log.scrollHeight;}catch(e){if(e.message.includes("session")){localStorage.removeItem("hp_chat_token");token="";if(poller)clearInterval(poller);renderStart();}}}
})();
