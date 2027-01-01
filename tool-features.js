/* Shared web-app features for every tool page. Data stays in this browser. */
(() => {
  "use strict";
  const main = document.querySelector("main");
  if (!main || !document.body.classList.contains("tool-workspace")) return;
  const slug = location.pathname.replace(/\.html$/, "").replace(/\/+$/, "").split("/").pop() || "tool";
  const name = (document.querySelector("h1")?.textContent || document.title).split("—")[0].trim();
  // Never store anything typed into tools that handle secrets.
  const secret = /password|jwt|api-request|base64|url-encoder/.test(slug);
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const fields = () => [...main.querySelectorAll("input,select,textarea")].filter(e =>
    !e.closest(".hp-app") && !e.readOnly && !["password", "file", "button", "submit", "hidden"].includes(e.type));
  const fire = e => ["input", "change"].forEach(t => e.dispatchEvent(new Event(t, { bubbles: true })));
  const snap = () => fields().map(e => (/checkbox|radio/.test(e.type) ? e.checked : e.value));
  const restore = v => fields().forEach((e, i) => { if (v[i] === undefined) return; if (/checkbox|radio/.test(e.type)) e.checked = v[i]; else e.value = v[i]; fire(e); });
  const output = () => [...main.querySelectorAll('textarea[readonly],pre,output,table,[id*="result" i],[id*="output" i],[class*="stat-card" i],[class*="result" i]')]
    .filter((e, _, all) => !e.closest(".hp-app") && e.offsetParent && !all.some(o => o !== e && o.contains(e)))
    .map(e => (e.value ?? e.innerText).trim()).filter(Boolean).join("\n\n");

  const bar = document.createElement("div");
  bar.className = "hp-app";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", name + " actions");
  const note = document.createElement("span");
  note.className = "hp-app-note";
  note.setAttribute("role", "status");
  const say = t => { note.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => (note.textContent = ""), 3000); };
  const add = (label, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = () => fn(b); bar.append(b); return b; };
  const save = (text, file, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };

  let favs = read("hp_fav_tools", []);
  const isFav = () => favs.some(f => f.slug === slug);
  add(isFav() ? "★ Favourited" : "☆ Favourite", b => {
    favs = isFav() ? favs.filter(f => f.slug !== slug) : [...favs, { slug, name }];
    write("hp_fav_tools", favs); b.textContent = isFav() ? "★ Favourited" : "☆ Favourite"; links();
  });
  add("⧉ Copy result", async () => { const t = output(); if (!t) return say("No text result yet"); try { await navigator.clipboard.writeText(t); say("Copied"); } catch { say("Copy was blocked"); } });
  add("⤓ Download result", () => { const t = output(); t ? save(t, slug + "-result.txt", "text/plain") : say("No text result yet"); });
  if (main.querySelector("table")) add("▦ Export table", () => {
    const table = [...main.querySelectorAll("table")].find(t => t.offsetParent);
    if (!table) return say("No table on this tool");
    const cell = c => { let v = c.innerText.trim(); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    save([...table.rows].map(r => [...r.cells].map(cell).join(",")).join("\n"), slug + ".csv", "text/csv");
  });
  const text = () => fields().find(e => e.tagName === "TEXTAREA");
  const load = async file => {
    const box = text();
    if (!box || !file) return;
    if (file.size > 2e6 || !(/^text|json|xml|csv/.test(file.type) || /\.(txt|csv|json|xml|md|log|html|css|js|sql|svg)$/i.test(file.name))) return say("Use a text file under 2 MB");
    box.value = await file.text(); fire(box); say("Loaded " + file.name);
  };
  if (text()) {
    const pick = Object.assign(document.createElement("input"), { type: "file", onchange: () => { load(pick.files[0]); pick.value = ""; } });
    add("⇪ Open file", () => pick.click());
    main.addEventListener("dragover", e => { if (e.target.tagName === "TEXTAREA") e.preventDefault(); });
    main.addEventListener("drop", e => { if (e.target === text() && e.dataTransfer.files[0]) { e.preventDefault(); load(e.dataTransfer.files[0]); } });
  }
  if (!secret && fields().length) {
    add("💾 Save inputs", () => say(write("hp_saved_" + slug, snap()) ? "Saved on this device" : "Could not save"));
    add("↺ Load saved", () => { const v = read("hp_saved_" + slug); v ? (restore(v), say("Loaded")) : say("Nothing saved yet"); });
  }
  let undo;
  if (fields().length) {
    add("✕ Clear", () => { undo = snap(); fields().forEach(e => { if (/checkbox|radio/.test(e.type)) e.checked = e.defaultChecked; else if (e.tagName === "SELECT") e.selectedIndex = 0; else if (e.type !== "range" && e.type !== "color") e.value = ""; fire(e); }); say("Cleared"); });
    add("↶ Undo clear", () => (undo ? (restore(undo), say("Restored")) : say("Nothing to undo")));
  }
  add("⛶ Fullscreen", () => (document.fullscreenElement ? document.exitFullscreen() : main.requestFullscreen?.()));
  add("⎙ Print", () => window.print());
  bar.append(note);

  const list = document.createElement("nav");
  list.className = "hp-app hp-app-links";
  list.setAttribute("aria-label", "Favourite and recent tools");
  const recent = [{ slug, name }, ...read("hp_recent_tools", []).filter(r => r.slug !== slug)].slice(0, 6);
  write("hp_recent_tools", recent);
  function links() {
    list.replaceChildren();
    [["Favourites", favs], ["Recent", recent.filter(r => r.slug !== slug)]].forEach(([title, items]) => {
      if (!items.length) return;
      list.append(Object.assign(document.createElement("b"), { textContent: title }));
      items.forEach(i => list.append(Object.assign(document.createElement("a"), { href: "/" + encodeURIComponent(i.slug), textContent: i.name })));
    });
  }
  links();
  const hero = main.querySelector(".page-hero,.tool-hero") || main.querySelector("h1")?.closest("section,header");
  hero ? hero.after(bar, list) : main.prepend(bar, list);

  document.addEventListener("keydown", e => {
    if (!e.altKey) return;
    const key = { KeyC: "Copy", KeyD: "Download", KeyF: "Fullscreen" }[e.code];
    const b = key && [...bar.querySelectorAll("button")].find(x => x.textContent.includes(key));
    if (b) { e.preventDefault(); b.click(); }
  });
  bar.title = "Shortcuts: Alt+C copy, Alt+D download, Alt+F fullscreen";
})();
