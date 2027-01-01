/* Site-wide interface helpers: quick search, scroll progress, back to top, card glow. */
(() => {
  "use strict";
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const bar = el("div", { className: "hp-progress" });
  const up = el("button", { type: "button", className: "hp-up", textContent: "↑", hidden: true });
  up.setAttribute("aria-label", "Back to top");
  up.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  const open = el("button", { type: "button", className: "hp-find", textContent: "⌕ Find a tool" });
  const dialog = el("dialog", { className: "hp-palette" });
  dialog.setAttribute("aria-label", "Find a tool");
  const input = el("input", { type: "search", placeholder: "Search tools… e.g. PDF, VAT, DNS" });
  input.setAttribute("aria-label", "Search tools");
  const list = el("div", { className: "hp-results" });
  dialog.append(input, list);
  document.body.append(bar, up, open, dialog);

  let tools;
  const draw = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = (tools || []).filter(t => words.every(w => (t.n + " " + t.d).toLowerCase().includes(w))).slice(0, 8);
    list.replaceChildren(...hits.map(t => {
      const a = el("a", { href: t.u });
      a.append(el("b", { textContent: t.n }), el("span", { textContent: t.d }));
      return a;
    }));
    if (!hits.length) list.append(el("p", { textContent: tools ? "No matching tool." : "Loading…" }));
  };
  const show = async () => {
    if (dialog.open) return;
    dialog.showModal(); input.value = ""; draw(); input.focus();
    if (!tools) {
      try { const r = await fetch("/tools.json"); if (!r.ok) throw 0; tools = await r.json(); draw(); }
      catch { list.replaceChildren(el("a", { href: "/it-tools", textContent: "Browse all tools" })); }
    }
  };
  open.onclick = show;
  input.oninput = draw;
  input.onkeydown = e => { if (e.key === "Enter") list.querySelector("a")?.click(); };
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); show(); } });

  const scroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.scale = (max > 0 ? scrollY / max : 0) + " 1";
    up.hidden = scrollY < 600;
  };
  addEventListener("scroll", scroll, { passive: true });
  scroll();
  addEventListener("pointermove", e => {
    const card = e.target.closest?.(".content-card,.package-card,.guide-card,.tool-card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  }, { passive: true });
})();
