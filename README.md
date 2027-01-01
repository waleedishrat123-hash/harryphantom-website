# HarryPhantom — Worldwide SEO Edition

Static multi-page website built with HTML, CSS and vanilla JavaScript for Cloudflare Pages.

## Pages
- `index.html` — Remote IT support homepage
- `services.html` — service directory
- `remote-it-support.html` — remote support landing page
- `it-helpdesk.html` — IT helpdesk landing page
- `business-it-support.html` — business IT support landing page
- `windows-mac-support.html` — Windows and macOS support
- `cloud-support.html` — Microsoft 365 and Google Workspace support
- `packages.html` — quote-based support packages
- `about.html` — company and Founder & CEO profile
- `contact.html` — contact and enquiry page

## Contact configuration
Public contact details are set in `script.js`.

## Deploy
Upload the contents of this folder to the root of the connected GitHub repository. Cloudflare Pages should automatically deploy on commit. No build command is required for this static HTML site; use `.` as the build output directory if the dashboard requires it.

## SEO notes
Every page has a unique title, meta description, canonical URL, Open Graph metadata and crawlable internal links. `sitemap.xml` lists the public pages; `robots.txt` references it. After deploying on `https://harryphantom.com`, verify the domain in Google Search Console and submit `/sitemap.xml`.

SEO does not guarantee rankings. Publish genuinely useful updates, earn relevant mentions/links, keep business information accurate and review Search Console performance. Do not add fabricated reviews, client logos, certifications, office addresses, response-time guarantees or service claims.

## Backend
Cloudflare Pages Functions in `functions/` handle tickets, tracking, chat, reviews, newsletter and analytics. Data is stored in D1 (`migrations/`), email is sent through Resend, and admin routes are protected by Cloudflare Access.

## Editing styles
Pages load `styles.min.css`. After editing `styles.css` or a file it imports, run `sh build-css.sh` and commit the result.
