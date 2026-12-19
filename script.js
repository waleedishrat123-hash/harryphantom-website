// HarryPhantom site settings — replace these with your real contact details.
const SITE_CONFIG = {
  email: "waleedishrat123@gmail.com",
  whatsappNumber: "923024990090" // Example format: 923001234567 (no + or spaces)
};

document.getElementById("year").textContent = new Date().getFullYear();

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));

const emailLink = document.querySelector(".email-link");
emailLink.href = `mailto:${SITE_CONFIG.email}`;
emailLink.textContent = SITE_CONFIG.email;

const whatsappLink = document.querySelector(".whatsapp-link");
if (/^[0-9]{8,15}$/.test(SITE_CONFIG.whatsappNumber)) {
  whatsappLink.href = `https://wa.me/${SITE_CONFIG.whatsappNumber}`;
} else {
  whatsappLink.href = `mailto:${SITE_CONFIG.email}?subject=WhatsApp%20support%20enquiry`;
  whatsappLink.title = "Set your WhatsApp number in script.js to activate this link.";
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

document.getElementById("contactForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const subject = encodeURIComponent(`HarryPhantom enquiry — ${data.get("topic")}`);
  const body = encodeURIComponent(
`Name: ${data.get("name")}
Email: ${data.get("email")}
Service: ${data.get("topic")}

Message:
${data.get("message")}

— Sent from HarryPhantom website`
  );
  document.querySelector(".form-feedback").textContent = "Opening your email app with the enquiry details…";
  window.location.href = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`;
});
