# Saba Oldtimers — site static (RO + EN)

Site-ul atelierului Saba Oldtimers (Fălticeni). Complet static: fără server, fără bază de date, fără dependențe.
Se publică pe GitHub Pages prin GitHub Actions, la fiecare push pe `main`.

## Structură

| Cale | Conținut |
|---|---|
| `public/` | Site-ul gata generat. Acest director se publică. |
| `public/index.html`, `public/en.html` | Pagina principală, în română și engleză |
| `public/proiecte.html`, `public/projects.html` | Lista tuturor proiectelor, cu filtru pe mărci |
| `public/proiect-*.html`, `public/project-*.html` | Câte o pagină pentru fiecare proiect, cu etapele în ordine cronologică |
| `public/img/f/` | Fotografiile de pe pagina de Facebook a atelierului, în format WebP (mare și miniatură) |
| `tools/build.py` | Generează toate paginile HTML din texte și din `tools/data/projects.json` |
| `tools/data/projects.json` | Proiectele: nume, an, descriere, etape (dată, text RO/EN, fotografii) |
| `.github/workflows/pages.yml` | Publică `public/` la fiecare push pe `main` |

## Vizualizare locală

```bash
python3 -m http.server 4180 --directory public
```

## Cum se modifică

- **Texte generale și servicii:** în `tools/build.py`, dicționarele `T` și `EXTRA` (`ro` și `en`).
- **Proiecte:** în `tools/data/projects.json`. Fiecare proiect are `name`, `year`, `make`, `tag_ro`/`tag_en`, `cover`
  și lista `updates`. O etapă are `date`, textul `ro`, textul `en` și lista `photos` (identificatorul fotografiei, lățime, înălțime).
  - mutarea unei fotografii la alt proiect: se mută intrarea ei din `photos` într-o etapă a celuilalt proiect;
  - redenumirea unui proiect: se schimbă `name`, `short`, `year` (adresa paginii vine din `slug`);
  - proiectele cu `"featured": true` apar pe prima pagină (primele șase).

După orice modificare:

```bash
python3 tools/build.py
```

Fișierele HTML din `public/` nu se modifică de mână: se regenerează la fiecare rulare și la fiecare publicare.

## De unde vin datele

Fotografiile și textele sunt cele publicate de atelier pe pagina de Facebook (facebook.com/ROSAUTO):
1.218 fotografii din 125 de postări (iunie 2024 – decembrie 2026, plus zece din 2016). Dintre ele, 1.150 sunt pe site.

Textele în română sunt cele din postări, din care s-au scos emoji-urile, hashtagurile și semnătura.
Textele în engleză sunt rezumate scurte, scrise la construirea site-ului.

Nu au fost preluate: fotografii care nu sunt din atelier (un Porsche pe stradă, imagini cu case, afișe),
fotografii de la întâlniri de mașini, un cadru de bicicletă, listele de prețuri pentru cromare și un
Mustang decapotabil roșu care nu a putut fi legat de niciun proiect.

## De verificat de către atelier

Gruparea pe proiecte s-a făcut după textul postărilor și după aspectul mașinilor. Unde postarea nu avea text,
atribuirea este o deducție. În special:

- **Ford Mustang Coupé 1967 (negru):** s-a presupus că mașina albastră dezechipată în noiembrie 2025 este cea
  devenită neagră în 2026.
- **Ford Mustang Mach 1 1969:** toate exemplarele sunt pe o singură pagină, fiindcă nu se pot deosebi sigur din fotografii.
- **Ford Mustang Cabriolet:** postările spun o dată 1968 și o dată 1969; pagina nu afișează un an.
- **Triumph TR3A:** blocul motor verde (decembrie 2024) și chiulasa (iulie 2024) au fost atribuite acestui proiect.
- **Mercedes-Benz 190 SL:** fotografiile cu caroseria văzută de dedesubt (iulie 2025) au fost atribuite acestui proiect.
- **Motor Ford 302 V8:** este pagină separată, fiindcă postările nu spun pentru ce mașină este.
- **Jaguar E-Type și Morgan:** sunt fotografii de prezentare din septembrie 2025; prețurile din postare nu au fost preluate.
- **Servicii:** lista a fost scrisă pornind de la ce a spus atelierul și de la ce se vede în postări; trebuie confirmată punct cu punct.
- Datele firmei din subsol (CUI 47329728, Reg. Com. J2022002521336) provin din registre publice online.
- Acordul proprietarilor pentru fotografiile mașinilor lor și textul de confidențialitate (de văzut de un jurist).

## Publicare

Fiecare push pe `main` republică site-ul. Adresa: https://raresbares.github.io/saba-oldtimers/
Pentru un domeniu propriu: Settings → Pages → Custom domain, apoi se schimbă `BASE` în `tools/build.py`.

## Ce nu poate un site static

- Nu are conturi și portal pentru clienți; pentru acestea e nevoie de un server.
- Formularul nu trimite nimic: deschide programul de e-mail al vizitatorului, cu mesajul pregătit.
