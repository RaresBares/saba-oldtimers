#!/usr/bin/env python3
"""Adauga Cloudflare Web Analytics in paginile generate. Ruleaza dupa build.py."""
import hashlib
import re
import sys
from pathlib import Path

PUBLIC = Path(__file__).resolve().parent.parent / "public"
TOKEN = "b463209814bb454eb24efa5a995f7495"  # public, apare in orice pagina
BEACON = "https://static.cloudflareinsights.com/beacon.min.js"
SNIPPET = f"<script type=\"module\" src=\"{BEACON}\" data-cf-beacon='{{\"token\": \"{TOKEN}\"}}'></script>\n"

TEXTE = {
    "index.html": [
        ("Fără cookie-uri, fără reclame, fără instrumente de analiză.",
         "Fără cookie-uri și fără reclame. Numărăm vizitele cu Cloudflare Web Analytics, fără cookie-uri."),
        ("Niciun fișier încărcat de la terți: fonturile, imaginile și scripturile vin de pe acest site.",
         "Fonturile și imaginile vin de pe acest site. Singurul script extern este cel de statistică, de la Cloudflare."),
        ("Site-ul nu colectează și nu stochează date: cererea pleacă din e-mailul dumneavoastră.",
         "Formularul nu trimite nimic către site: cererea pleacă din e-mailul dumneavoastră."),
    ],
    "en.html": [
        ("No cookies, no advertising, no analytics tools.",
         "No cookies and no advertising. We count visits with Cloudflare Web Analytics, without cookies."),
        ("No files loaded from third parties: fonts, images and scripts all come from this site.",
         "Fonts and images come from this site. The only external script is the visit counter, from Cloudflare."),
        ("The site collects and stores no data: your request leaves from your own email.",
         "The form sends nothing to the website: your request leaves from your own email."),
    ],
    "confidentialitate.html": [
        ("Pe scurt: acest site nu colectează nimic. Nu are conturi, cookie-uri, reclame sau instrumente de analiză.",
         "Pe scurt: site-ul nu are conturi, cookie-uri sau reclame. Folosește doar o statistică a vizitelor, fără cookie-uri."),
        ("<h2>Cookie-uri și terți</h2>",
         "<h2>Statistica vizitelor</h2>\n  <p>Folosim Cloudflare Web Analytics ca să știm câte vizite are site-ul, din ce țări, "
         "ce pagini sunt deschise și de pe ce site vin vizitatorii. La deschiderea paginii, browserul se conectează la "
         "Cloudflare, care primește astfel tehnic adresa IP. Potrivit Cloudflare, serviciul nu folosește cookie-uri sau "
         "stocare locală și nu identifică persoanele după adresa IP. Detalii în declarația de confidențialitate Cloudflare.</p>\n"
         "  <h2>Cookie-uri și terți</h2>"),
        ("Site-ul nu setează cookie-uri și nu încarcă nimic de la terți, de aceea nu afișează un banner de consimțământ.",
         "Site-ul nu setează cookie-uri. Singurul fișier încărcat de la terți este scriptul de statistică Cloudflare."),
    ],
    "privacy.html": [
        ("In short: this website collects nothing. It has no accounts, no cookies, no advertising and no analytics tools.",
         "In short: this website has no accounts, no cookies and no advertising. It only counts visits, without cookies."),
        ("<h2>Cookies and third parties</h2>",
         "<h2>Visit statistics</h2>\n  <p>We use Cloudflare Web Analytics to see how many visits the site gets, from which "
         "countries, which pages are opened and which sites visitors come from. When a page opens, your browser connects to "
         "Cloudflare, which technically receives your IP address. According to Cloudflare, the service uses no cookies or "
         "local storage and does not identify people by their IP address. Details are in Cloudflare's privacy policy.</p>\n"
         "  <h2>Cookies and third parties</h2>"),
        ("The site sets no cookies and loads nothing from third parties, which is why there is no consent banner.",
         "The site sets no cookies. The only file loaded from a third party is the Cloudflare statistics script."),
    ],
}

CHECKS = [
    ("Fără scripturi inline și fără surse externe.", "Fără scripturi inline. Singura sursă externă este statistica Cloudflare."),
    ("No inline scripts and no external sources.", "No inline scripts. The only external source is Cloudflare statistics."),
    ("Fără resurse de la terți", "Fără alte resurse de la terți"),
    ("No third-party resources", "No other third-party resources"),
    ("Toate fișierele paginii vin de pe acest site.", "În afară de statistica Cloudflare, toate fișierele vin de pe acest site."),
    ("Every file on this page comes from this website.", "Apart from Cloudflare statistics, every file comes from this website."),
    ("new URL(e.name).origin !== location.origin)",
     "new URL(e.name).origin !== location.origin && !/(^|\\.)cloudflareinsights\\.com$/.test(new URL(e.name).hostname))"),
]


def inlocuieste(text, perechi, nume):
    for vechi, nou in perechi:
        if text.count(vechi) != 1:
            sys.exit(f"{nume}: text negasit sau repetat: {vechi[:60]}")
        text = text.replace(vechi, nou)
    return text


def main():
    checks = PUBLIC / "js" / "checks.js"
    js = checks.read_text(encoding="utf-8")
    if "cloudflareinsights" not in js:
        js = inlocuieste(js, CHECKS, "checks.js")
        checks.write_text(js, encoding="utf-8")
    versiune = hashlib.sha256(js.encode()).hexdigest()[:10]

    pagini = 0
    for f in sorted(PUBLIC.glob("*.html")):
        h = f.read_text(encoding="utf-8")
        if BEACON in h:
            continue
        h = inlocuieste(h, TEXTE.get(f.name, []), f.name)
        h, n = re.subn(r"(script-src 'self'[^;]*)", rf"\1 {BEACON}", h, count=1)
        h, m = re.subn(r"(connect-src 'self'[^;]*)", r"\1 https://cloudflareinsights.com", h, count=1)
        if n != 1 or m != 1 or h.count("</body>") != 1:
            sys.exit(f"{f.name}: nu pot adauga statistica")
        h = re.sub(r"checks\.js\?v=\w+", f"checks.js?v={versiune}", h)
        f.write_text(h.replace("</body>", SNIPPET + "</body>"), encoding="utf-8")
        pagini += 1
    print(f"Statistica adaugata in {pagini} pagini")


if __name__ == "__main__":
    main()
