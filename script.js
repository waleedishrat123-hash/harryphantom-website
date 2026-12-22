// HarryPhantom site configuration
const SITE_CONFIG = { email: "waleedishrat123@gmail.com", whatsappNumber: "923024890090" };
const year = document.getElementById("year"); if (year) year.textContent = new Date().getFullYear();
const menuButton = document.querySelector(".menu-toggle"); const navEl = document.querySelector(".nav");
if (menuButton && navEl) { menuButton.addEventListener("click", () => { const open = navEl.classList.toggle("open"); menuButton.setAttribute("aria-expanded", String(open)); }); navEl.querySelectorAll("a").forEach(link => link.addEventListener("click", () => { navEl.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false"); })); }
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


// Site-wide WhatsApp contact shortcut (opens WhatsApp; not an always-on live-chat service).
if (!document.querySelector(".hp-chat-fab")) {
  const chatLink = document.createElement("a");
  chatLink.className = "hp-chat-fab";
  chatLink.href = "https://wa.me/" + SITE_CONFIG.whatsappNumber;
  chatLink.target = "_blank";
  chatLink.rel = "noopener noreferrer";
  chatLink.setAttribute("aria-label", "Chat with HarryPhantom on WhatsApp");
  chatLink.innerHTML = '<span aria-hidden="true">✆</span><span>Chat on WhatsApp</span>';
  document.body.appendChild(chatLink);
}
