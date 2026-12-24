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

- Explicațiile tehnice de la diferențial, aprindere, injecție, scaune sport, bare antiruliu, suspensie spate, shaker și eleron din configurator (`public/cfg/upgrades.js`) și textele de la cutia C6.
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

## Motorul 3D de pe prima pagină

Secțiunea „Un V8, piesă cu piesă” arată un model 3D al unui Ford 351 Windsor V8 din 1969, care se desface și se
reasamblează pe măsură ce vizitatorul derulează pagina.

| Cale | Conținut |
|---|---|
| `public/js/engine.js` | Afișarea 3D (WebGL2, fără biblioteci externe), materialele și legătura cu derularea |
| `public/models/v8.gz.bin` | Modelul pentru ecrane mari (aprox. 459.000 de triunghiuri, 3,8 MB) |
| `public/models/v8m.gz.bin` | Modelul mai ușor pentru telefoane (aprox. 215.000 de triunghiuri, 1,9 MB) |

- Modelul provine dintr-un fișier STL cu 588 de corpuri separate (2,9 milioane de triunghiuri), simplificat pentru web.
  Materialele (vopsea albastră Ford, fontă, aluminiu, oțel, cauciuc etc.) au fost atribuite după denumirile pieselor din proiectul CAD.
- Modelul se încarcă abia când vizitatorul se apropie de secțiune.
- Fără WebGL2 sau fără JavaScript, secțiunea arată o fotografie și textele. Cu „mișcare redusă” activată în sistem,
  modelul apare asamblat, fără animație.
- Textele din secțiune sunt în `tools/build.py`, la `e3_steps`.

## Cutia automată Ford C6 de pe prima pagină

A doua secțiune 3D folosește același `public/js/engine.js` (setările sunt în atributele `data-…` ale secțiunii, funcția
`gearbox` din `tools/build.py`). Modelul nu vine dintr-un fișier CAD: `tools/c6.mjs` îl construiește din cod, după
arhitectura cutiei. Cotele sunt aproximative, deci este o ilustrație, nu un releveu. Regenerare:

```
node tools/c6.mjs public/models/c6.gz.bin 1
node tools/c6.mjs public/models/c6m.gz.bin 0.55
```

## Configuratorul 3D

Pagini: `public/configurator.html` (RO) și `public/configurator-en.html` (EN), generate de `tools/build.py` (funcția `configurator`).

| Cale | Conținut |
|---|---|
| `public/cfg/app.js` | Toată logica: montaj, cameră, explozie, raze X, sunet, prezentare |
| `public/cfg/upgrades.js` | Upgrade-uri, camere, culori și texte |
| `public/cfg/masina.json`, `model.json` | Modelul 3D (GLB în Base64) și datele celor 1257 de piese |
| `public/cfg/lib/`, `fonts/` | three.js r180, Lobster și Barlow, cu licențele lor |
| `public/cfg/piese.js` | Piesele construite din cod: diferențial (deschis, LSD, blocant), aprindere (platină, magnetic, electronic), injecție monopunct, scaune sport în stil Recaro, suspensii spate (lamelară sport, patru brațe, braț de cuplu cu Panhard), shaker, eleron (forme orientative). Explicațiile lor sunt în `upgrades.js`, câmpul `d` |
| `public/cfg/sunet.js` | Sunetele de montaj, calculate din cod, fără fișiere audio |
| `public/css/configurator.css` | Aspectul, izolat sub `.cfg` |

Diferențe față de pachetul original:
- limba vine de la pagină (RO/EN), nu din `localStorage`; textele în germană au rămas în `upgrades.js`, dar nu se folosesc;
- importurile sunt relative, ca politica CSP să nu aibă nevoie de scripturi inline; doar pe această pagină CSP permite `wasm-unsafe-eval` (decodorul modelului);
- o animație nouă de cameră, raze, capotă sau vopsea o oprește pe cea veche; Raze X și Capota sunt ignorate cât timp se montează ceva;
- rotirea din prezentare depinde de timp, nu de frecvența ecranului;
- capota are un decupaj permanent (`GOL` din `piese.js`), astupat de un petic din aceeași tablă; când se montează shakerul, peticul se sparge în cioburi (`pregatesteCapota`, `ciob`, `shaker` din `app.js`);
- pe telefon pagina urcă la mașină când se alege un upgrade, iar derularea verticală peste scenă funcționează.

`window.saba` (acces pentru teste) există doar pe `localhost`.

## Publicare

Fiecare push pe `main` republică site-ul. Adresa: https://raresbares.github.io/saba-oldtimers/
Pentru un domeniu propriu: Settings → Pages → Custom domain, apoi se schimbă `BASE` în `tools/build.py`.

## Ce nu poate un site static

- Nu are conturi și portal pentru clienți; pentru acestea e nevoie de un server.
- Formularul nu trimite nimic: deschide programul de e-mail al vizitatorului, cu mesajul pregătit.
