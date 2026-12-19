# HarryPhantom — Website

A responsive, animated static website for HarryPhantom. Built with HTML, CSS and vanilla JavaScript.

## Preview locally
1. Extract the ZIP.
2. Open `index.html` in a browser.
3. For a local development server, open this folder in VS Code and use the Live Server extension, or run `python -m http.server 8000` in this folder and visit `http://localhost:8000`.

## Before publishing — important
Open `script.js` and update:
- `email`: the email address that should receive enquiries.
- `whatsappNumber`: your WhatsApp number in international format, digits only, no `+`, spaces or dashes. Example: `923001234567`.

The contact form currently uses the visitor's email app (`mailto:`). It does not store or transmit submissions to a server. A true online form that works without the visitor having an email app requires a form backend/provider; free tiers are available but have limits.

## Free deployment with Cloudflare Pages
1. Create a GitHub account and a new public repository named `harryphantom-website`.
2. Upload the contents of this folder (not the ZIP itself) to the repository root.
3. Create/sign in to a Cloudflare account and open **Workers & Pages → Create → Pages → Connect to Git**.
4. Select the repository. Use these settings:
   - Framework preset: **None**
   - Build command: leave blank
   - Build output directory: `/` (or `.` if the dashboard requests it)
5. Deploy. Cloudflare will provide a free `*.pages.dev` address.
6. For future changes, edit the files and push them to GitHub; Cloudflare will redeploy automatically.

## Files
- `index.html` — page structure and content
- `styles.css` — responsive design, visual effects and animations
- `script.js` — mobile navigation, reveal animations and contact form
