#!/usr/bin/env python3
"""Erzeugt die statische Saba-Oldtimers-Website (RO + EN) in ../public.

Aufruf:  python3 tools/build.py
Texte stehen unten in T (ro/en). Nach Änderungen neu ausführen und die erzeugten HTML-Dateien committen.
"""
import hashlib, html, json, os, re

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
BASE = 'https://raresbares.github.io/saba-oldtimers/'  # bei eigener Domain hier anpassen
TEL, TEL_SHOW, MAIL = '+40771702956', '+40 771 702 956', 'sabaoldtimers@gmail.com'
FB, IG = 'https://www.facebook.com/ROSAUTO/', 'https://www.instagram.com/saba_oldtimers'
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; "
       "font-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'none'")

# ───────────────────────── Texte ─────────────────────────
T = {
 'ro': dict(
  lang='ro', home='index.html', other='en.html', other_label='EN', other_name='English', privacy='confidentialitate.html',
  title='Saba Oldtimers — Restaurări auto de epocă, Fălticeni',
  desc='Atelier de restaurare pentru automobile clasice în Fălticeni, Suceava: sablare, caroserie, vopsitorie, tapițerie și mecanică. Redăm viață legendelor.',
  skip='Sari la conținut', menu='Meniu', nav_aria='Navigare principală',
  n_serv='Servicii', n_mach='Mach 1', n_work='Proiecte', n_roads='Drumuri', n_comm='Comunitate', n_contact='Contact',
  hero_alt='Ford Mustang Coupé Deluxe 1967, albastru, după restaurare',
  hero_eyebrow='Atelier de restaurare · Fălticeni, Suceava', hero_h='Redăm viață <em>legendelor.</em>',
  hero_lead='Sablare, caroserie, vopsitorie, tapițerie și mecanică pentru automobile clasice — sub același acoperiș, cu fiecare etapă la vedere.',
  cta_quote='Cere o evaluare', cta_call='Sună acum', strip_aria='Pe scurt',
  s1='Sub un singur acoperiș', s1b='de la sablare la tapițerie', s2='Română · English · Deutsch', s2b='vorbim limba dumneavoastră',
  s3='Clasice americane', s3b='Mustang, Mach 1, F-Series',
  marquee=['Sablare', 'Caroserie', 'Vopsitorie', 'Tapițerie', 'Mecanică', 'Piese proiectate 3D'],
  p_eyebrow='Venim în întâmpinarea dumneavoastră', p_h='Mașina este a dumneavoastră. <em>Drumul îl facem împreună.</em>',
  p1='Vorbiți direct cu atelierul', p1t='Fără centrale și formulare interminabile. Un telefon sau un mesaj și aflați, de la cei care lucrează pe mașină, ce se poate face.',
  p2='Evaluare pornind de la câteva poze', p2t='Ne descrieți mașina și ce vă doriți. Revenim cu primele observații și stabilim împreună o vizită în atelier, când vă este comod.',
  p3='Fiecare etapă, la vedere', p3t='Publicăm fotografii din atelier pe măsură ce lucrările avansează: de la caroseria sablată până la ultima cusătură.',
  sv_eyebrow='Servicii', sv_h='Tot ce are nevoie o mașină clasică, <em>într-un singur loc.</em>',
  services=[
   ('112', 'Caroserie de Mustang sablată până la metal curat', 'Sablare', 'Îndepărtăm rugina și straturile vechi până la metal curat. Abia atunci se vede adevărata stare a caroseriei.'),
   ('109', 'Caroserie de Mustang fastback în lucru', 'Caroserie și tinichigerie', 'Podele, aripi, praguri și panouri refăcute sau înlocuite, aliniate la cotele originale.'),
   ('010', 'Elemente de caroserie proaspăt vopsite în roșu', 'Vopsitorie în cabină', 'Grund, strat de bază și lac aplicate în cabină proprie, pe caroserie și pe fiecare element în parte.'),
   ('172', 'Banchete retapițate în două tonuri', 'Tapițerie și interior', 'Scaune, fețe de uși, mochete și plafoane refăcute în spiritul epocii, cu detalii cusute și embosate.'),
   ('139', 'Motor V8 recondiționat', 'Mecanică și motor', 'Motoare, transmisii, frâne și suspensii recondiționate, montate într-un compartiment motor la fel de curat ca exteriorul.'),
   ('067', 'Model 3D al unei piese de caroserie', 'Piese proiectate 3D', 'Când o piesă nu se mai găsește, o măsurăm, o modelăm pe calculator și o reconstruim.')],
  st_eyebrow='În atelier acum', st_h='Ford Mustang Mach 1, 1969 — <em>de la metal la culoare.</em>',
  st_lead='Trei exemplare Mach 1 se află în linia noastră de restaurare. Fotografiile de mai jos arată drumul unei caroserii prin atelier, etapă cu etapă.',
  story=[('132', 'Sosire', 'Așa sosește', 'Vopsea obosită, panouri din trei epoci diferite și multe necunoscute sub ele.'),
         ('111', 'Sablare', 'Sablare', 'Caroseria ajunge la metal curat. Nimic nu mai rămâne ascuns.'),
         ('109', 'Caroserie', 'Caroserie', 'Tabla este refăcută, iar suprafețele sunt îndreptate și pregătite.'),
         ('096', 'Grund', 'Grund', 'Straturile de grund uniformizează caroseria și o protejează.'),
         ('008', 'Cabină', 'În cabină', 'Caroseria intră în cabina de vopsit, mascată și pregătită pentru culoare.'),
         ('021', 'Culoare', 'Culoare', 'Roșul final, proaspăt aplicat. Urmează lustruirea și asamblarea.')],
  w_eyebrow='Proiecte', w_h='Mașini care au trecut <em>prin mâinile noastre.</em>', w_filter='Filtrează proiectele',
  f_all='Toate', f_aramiu='Mustang Coupé arămiu', f_negru='Mustang Coupé negru', f_mach1='Mach 1 · 1969', f_f100='Ford pick-up', f_detalii='Detalii',
  r_eyebrow='După restaurare', r_h='Restaurate la Fălticeni. <em>Făcute pentru drumurile României.</em>',
  r_lead='O mașină clasică nu este făcută să stea sub husă. De la poarta atelierului, drumul duce spre castele, peste munți și înapoi acasă.',
  r_photo='Foto', r_crop='decupată',
  pr_eyebrow='Cum lucrăm', pr_h='Opt etape, <em>nicio surpriză.</em>', pr_lead='Știți de la început prin ce trece mașina și în ce ordine.',
  steps=[('Cerere', 'Ne scrieți sau ne sunați și ne spuneți despre mașină.'), ('Evaluare', 'Vedem mașina și stabilim ce are nevoie cu adevărat.'),
         ('Deviz', 'Primiți lucrările propuse, pe etape, înainte de a începe.'), ('Demontare și sablare', 'Mașina este desfăcută, iar caroseria ajunge la metal.'),
         ('Caroserie', 'Refacem tabla și aliniem fiecare panou.'), ('Vopsitorie', 'Grund, culoare și lac, în cabină.'),
         ('Asamblare și tapițerie', 'Mecanica, interiorul și cromul revin la locul lor.'), ('Probe și predare', 'Verificăm totul și vă predăm cheile.')],
  c_eyebrow='Comunitate', c_h='Atelierul, <em>zi de zi, pe Facebook.</em>',
  c_lead='Acolo apar primele fotografii cu fiecare mașină care intră sau pleacă din atelier. Urmăriți-ne și scrieți-ne oricând.',
  c_follow='Urmărește pe Facebook', c_ig='Instagram', c_from='De pe pagina noastră',
  posts=[('Decembrie 2026', 'Astăzi ne luăm rămas-bun de la un Mustang special! Ford Mustang Coupé 1967 Deluxe, în superba sa culoare albastră, a părăsit astăzi atelierul nostru și a plecat spre proprietarul său.'),
         ('Decembrie 2026', 'Săptămâna viitoare este rândul unui nou Mustang să iasă de la sablare: un Coupé din 1969, echipat cu legendarul motor 351 V8. Urmează etapa de refacere a caroseriei.')],
  ct_eyebrow='Contact', ct_h='Povestiți-ne <em>despre mașina dumneavoastră.</em>',
  ct_lead='Cel mai repede ajungeți la noi prin telefon. Dacă preferați în scris, completați formularul: se deschide programul dumneavoastră de e-mail, cu mesajul gata pregătit.',
  l_phone='Telefon', l_mail='E-mail', l_shop='Atelier', l_lang='Limbi', l_follow='Urmăriți-ne', l_map='Deschide în hărți →', county='jud. Suceava',
  fm_h='Cerere de evaluare', fm_name='Nume', fm_car='Mașina', fm_car_ph='ex. Ford Mustang Coupé 1967', fm_want='Ce vă doriți', fm_msg='Detalii (opțional)',
  fm_msg_ph='Starea mașinii, ce s-a lucrat deja, ce vă doriți la final…',
  fm_opts=['Restaurare completă', 'Sablare', 'Caroserie', 'Vopsitorie', 'Tapițerie', 'Mecanică', 'Altceva'],
  fm_send='Pregătește e-mailul', fm_subject='Cerere de evaluare',
  fm_ok='S-a deschis programul de e-mail cu mesajul pregătit. Dacă nu s-a deschis nimic, scrieți-ne la sabaoldtimers@gmail.com sau sunați la +40 771 702 956.',
  fm_hint='Formularul nu trimite nimic către site: mesajul pleacă din propriul dumneavoastră e-mail.',
  t_eyebrow='Confidențialitate și securitate', t_h='Un site care <em>nu vă urmărește.</em>',
  trust=['Fără cookie-uri, fără reclame, fără instrumente de analiză.', 'Niciun fișier încărcat de la terți: fonturile, imaginile și scripturile vin de pe acest site.',
         'Site-ul nu colectează și nu stochează date: cererea pleacă din e-mailul dumneavoastră.', 'Politică de conținut strictă (CSP), verificabilă în pagina de mai jos.'],
  t_btn='Vezi verificările',
  ft_tag='Respect pentru istorie.', ft_site='Site', ft_firm='Date firmă', ft_privacy='Confidențialitate și securitate', ft_credits='Credite foto',
  ft_anpc='ANPC — Soluționarea alternativă a litigiilor', ft_copy='Fotografii din atelierul nostru. Cele trei imagini cu castele și drumuri: Wikimedia Commons, vezi creditele foto.',
  fab='Sună atelierul', lb_aria='Fotografie mărită', lb_close='Închide', lb_prev='Fotografia anterioară', lb_next='Fotografia următoare',
  # pagina de confidențialitate
  pv_title='Confidențialitate și securitate', pv_h='Datele <em>dumneavoastră</em>',
  pv_lead='Pe scurt: acest site nu colectează nimic. Nu are conturi, cookie-uri, reclame sau instrumente de analiză.',
  pv_checks_h='Verificări în timp real', pv_checks_lead='Testele de mai jos rulează acum, în browserul dumneavoastră, asupra acestei pagini.',
  pv_body='''<h2>Cine răspunde de site</h2>
  <p>SABA OLDTIMERS EXPERT S.R.L., CUI 47329728, cu atelierul în Strada Țarancuței nr. 19, 725200 Fălticeni, jud. Suceava. Contact: <a href="mailto:%(mail)s">%(mail)s</a>, <a href="tel:%(tel)s">+40 771 702 956</a>.</p>
  <h2>Ce date ajung la noi</h2>
  <ul><li><strong>Formularul de evaluare</strong> nu trimite nimic către site. El pregătește un e-mail în programul dumneavoastră; datele ajung la noi doar dacă trimiteți acel e-mail. Le folosim pentru a vă răspunde.</li>
  <li><strong>Telefonul și e-mailul</strong> pe care ni le dați le folosim doar pentru a discuta despre mașina dumneavoastră.</li></ul>
  <h2>Găzduire</h2>
  <p>Site-ul este găzduit pe GitHub Pages. Ca orice furnizor de găzduire, GitHub prelucrează tehnic adresa IP a vizitatorului în jurnalele serverului. Detalii în declarația de confidențialitate GitHub.</p>
  <h2>Cookie-uri și terți</h2>
  <p>Site-ul nu setează cookie-uri și nu încarcă nimic de la terți, de aceea nu afișează un banner de consimțământ. Linkurile către Facebook, Instagram și hărți se deschid doar când le apăsați; de acolo se aplică regulile acelor servicii.</p>
  <h2>Drepturile dumneavoastră</h2>
  <p>Aveți dreptul de acces, rectificare, ștergere și opoziție pentru datele pe care ni le-ați trimis. Ne scrieți la adresa de mai sus. Puteți depune plângere la ANSPDCP (<a href="https://www.dataprotection.ro/" rel="noopener" target="_blank">dataprotection.ro</a>).</p>
  <h2>Notă</h2>
  <p>Acest text este un punct de plecare și trebuie verificat de un jurist înainte de publicare.</p>''',
  cr_title='Credite foto', cr_h='Credite <em>foto</em>',
  cr_lead='Fotografiile din atelier aparțin Saba Oldtimers. Cele trei imagini de mai jos provin de la Wikimedia Commons și sunt folosite sub licențele indicate; au fost redimensionate și decupate.',
  e404_h='Drumul acesta <em>nu duce nicăieri.</em>', e404_t='Pagina pe care o căutați nu există sau a fost mutată.', e404_b='Înapoi acasă',
 ),
 'en': dict(
  lang='en', home='en.html', other='index.html', other_label='RO', other_name='Română', privacy='privacy.html',
  title='Saba Oldtimers — Classic car restoration in Fălticeni, Romania',
  desc='Restoration workshop for classic cars in Fălticeni, Romania: media blasting, bodywork, paint, upholstery and mechanics. We bring legends back to life.',
  skip='Skip to content', menu='Menu', nav_aria='Main navigation',
  n_serv='Services', n_mach='Mach 1', n_work='Projects', n_roads='Roads', n_comm='Community', n_contact='Contact',
  hero_alt='Blue 1967 Ford Mustang Coupé Deluxe after restoration',
  hero_eyebrow='Restoration workshop · Fălticeni, Romania', hero_h='We bring legends <em>back to life.</em>',
  hero_lead='Media blasting, bodywork, paint, upholstery and mechanics for classic cars — under one roof, with every stage in plain sight.',
  cta_quote='Request an assessment', cta_call='Call now', strip_aria='At a glance',
  s1='Everything under one roof', s1b='from blasting to upholstery', s2='Română · English · Deutsch', s2b='we speak your language',
  s3='American classics', s3b='Mustang, Mach 1, F-Series',
  marquee=['Media blasting', 'Bodywork', 'Paint', 'Upholstery', 'Mechanics', '3D-designed parts'],
  p_eyebrow='We meet you halfway', p_h='The car is yours. <em>We travel the road together.</em>',
  p1='Talk to the workshop directly', p1t='No call centre, no endless forms. One call or message and you hear what is possible from the people who work on the car.',
  p2='An assessment from a few photos', p2t='Tell us about the car and what you have in mind. We come back with first impressions and arrange a workshop visit when it suits you.',
  p3='Every stage in plain sight', p3t='We publish photos from the workshop as the work moves forward: from the blasted shell to the last stitch.',
  sv_eyebrow='Services', sv_h='Everything a classic car needs, <em>in one place.</em>',
  services=[
   ('112', 'Mustang shell blasted to bare metal', 'Media blasting', 'We strip rust and old layers down to bare metal. Only then does the true condition of the body show.'),
   ('109', 'Mustang fastback shell in progress', 'Bodywork and metalwork', 'Floors, wings, sills and panels repaired or replaced, and aligned to the original dimensions.'),
   ('010', 'Body panels freshly painted red', 'Paint in our own booth', 'Primer, base coat and clear coat applied in our own booth, on the shell and on every panel separately.'),
   ('172', 'Two-tone reupholstered seats', 'Upholstery and interior', 'Seats, door cards, carpets and headliners redone in period style, with stitched and embossed details.'),
   ('139', 'Rebuilt V8 engine', 'Mechanics and engine', 'Engines, gearboxes, brakes and suspension rebuilt and fitted into an engine bay as clean as the outside.'),
   ('067', '3D model of a body part', '3D-designed parts', 'When a part can no longer be found, we measure it, model it on the computer and rebuild it.')],
  st_eyebrow='In the workshop now', st_h='Ford Mustang Mach 1, 1969 — <em>from metal to colour.</em>',
  st_lead='Three Mach 1s are in our restoration line. The photos below follow a body shell through the workshop, stage by stage.',
  story=[('132', 'Arrival', 'How it arrives', 'Tired paint, panels from three different eras and many unknowns underneath.'),
         ('111', 'Blasting', 'Media blasting', 'The shell is down to bare metal. Nothing stays hidden.'),
         ('109', 'Bodywork', 'Bodywork', 'The metal is repaired and the surfaces are straightened and prepared.'),
         ('096', 'Primer', 'Primer', 'Coats of primer even out the body and protect it.'),
         ('008', 'Booth', 'In the booth', 'The shell goes into the paint booth, masked and ready for colour.'),
         ('021', 'Colour', 'Colour', 'The final red, freshly applied. Polishing and assembly come next.')],
  w_eyebrow='Projects', w_h='Cars that have passed <em>through our hands.</em>', w_filter='Filter projects',
  f_all='All', f_aramiu='Mustang Coupé, copper', f_negru='Mustang Coupé, black', f_mach1='Mach 1 · 1969', f_f100='Ford pick-up', f_detalii='Details',
  r_eyebrow='After the restoration', r_h="Restored in Fălticeni. <em>Made for Romania's roads.</em>",
  r_lead='A classic car is not made to sit under a cover. From the workshop gate, the road leads to castles, over the mountains and back home.',
  r_photo='Photo', r_crop='cropped',
  pr_eyebrow='How we work', pr_h='Eight stages, <em>no surprises.</em>', pr_lead='You know from the start what happens to the car and in which order.',
  steps=[('Enquiry', 'You write or call and tell us about the car.'), ('Assessment', 'We look at the car and establish what it really needs.'),
         ('Estimate', 'You receive the proposed work, stage by stage, before we begin.'), ('Strip-down and blasting', 'The car is taken apart and the shell goes to bare metal.'),
         ('Bodywork', 'We repair the metal and align every panel.'), ('Paint', 'Primer, colour and clear coat, in the booth.'),
         ('Assembly and upholstery', 'Mechanics, interior and chrome go back in place.'), ('Testing and handover', 'We check everything and hand you the keys.')],
  c_eyebrow='Community', c_h='The workshop, <em>day by day, on Facebook.</em>',
  c_lead='That is where the first photos appear of every car entering or leaving the workshop. Follow us and write to us any time.',
  c_follow='Follow on Facebook', c_ig='Instagram', c_from='From our page (translated)',
  posts=[('December 2026', 'Today we say goodbye to a special Mustang! The Ford Mustang Coupé 1967 Deluxe, in its superb blue, left our workshop today and is on its way to its owner.'),
         ('December 2026', 'Next week it is the turn of another Mustang to come out of blasting: a 1969 Coupé with the legendary 351 V8. The bodywork stage comes next.')],
  ct_eyebrow='Contact', ct_h='Tell us <em>about your car.</em>',
  ct_lead='The quickest way to reach us is by phone. If you prefer to write, fill in the form: your email program opens with the message ready.',
  l_phone='Phone', l_mail='Email', l_shop='Workshop', l_lang='Languages', l_follow='Follow us', l_map='Open in maps →', county='Suceava County, Romania',
  fm_h='Request an assessment', fm_name='Name', fm_car='Car', fm_car_ph='e.g. Ford Mustang Coupé 1967', fm_want='What you need', fm_msg='Details (optional)',
  fm_msg_ph='Condition of the car, work already done, what you want in the end…',
  fm_opts=['Full restoration', 'Media blasting', 'Bodywork', 'Paint', 'Upholstery', 'Mechanics', 'Something else'],
  fm_send='Prepare the email', fm_subject='Assessment request',
  fm_ok='Your email program has opened with the message prepared. If nothing happened, write to sabaoldtimers@gmail.com or call +40 771 702 956.',
  fm_hint='The form sends nothing to the website: the message leaves from your own email account.',
  t_eyebrow='Privacy and security', t_h='A website that <em>does not track you.</em>',
  trust=['No cookies, no advertising, no analytics tools.', 'No files loaded from third parties: fonts, images and scripts all come from this site.',
         'The site collects and stores no data: your request leaves from your own email.', 'A strict Content Security Policy (CSP), which you can verify on the page below.'],
  t_btn='See the checks',
  ft_tag='Respect for history.', ft_site='Site', ft_firm='Company details', ft_privacy='Privacy and security', ft_credits='Photo credits',
  ft_anpc='ANPC — alternative dispute resolution (Romania)', ft_copy='Photos from our workshop. The three images of castles and roads: Wikimedia Commons, see photo credits.',
  fab='Call the workshop', lb_aria='Enlarged photo', lb_close='Close', lb_prev='Previous photo', lb_next='Next photo',
  pv_title='Privacy and security', pv_h='Your <em>data</em>',
  pv_lead='In short: this website collects nothing. It has no accounts, no cookies, no advertising and no analytics tools.',
  pv_checks_h='Live checks', pv_checks_lead='The tests below run right now, in your browser, against this page.',
  pv_body='''<h2>Who is responsible for the site</h2>
  <p>SABA OLDTIMERS EXPERT S.R.L., Romanian tax number (CUI) 47329728, workshop at Strada Țarancuței nr. 19, 725200 Fălticeni, Suceava County, Romania. Contact: <a href="mailto:%(mail)s">%(mail)s</a>, <a href="tel:%(tel)s">+40 771 702 956</a>.</p>
  <h2>What data reaches us</h2>
  <ul><li><strong>The assessment form</strong> sends nothing to the website. It prepares an email in your own program; the data reaches us only if you send that email. We use it to reply to you.</li>
  <li><strong>The phone number and email address</strong> you give us are used only to talk about your car.</li></ul>
  <h2>Hosting</h2>
  <p>The site is hosted on GitHub Pages. Like any host, GitHub technically processes visitors' IP addresses in its server logs. Details are in GitHub's privacy statement.</p>
  <h2>Cookies and third parties</h2>
  <p>The site sets no cookies and loads nothing from third parties, which is why there is no consent banner. Links to Facebook, Instagram and maps open only when you click them; from there the rules of those services apply.</p>
  <h2>Your rights</h2>
  <p>You have the right to access, correct, delete and object to the use of the data you sent us. Write to us at the address above. You can lodge a complaint with the Romanian supervisory authority ANSPDCP (<a href="https://www.dataprotection.ro/" rel="noopener" target="_blank">dataprotection.ro</a>).</p>
  <h2>Note</h2>
  <p>This text is a starting point and should be reviewed by a lawyer before publication.</p>''',
  cr_title='Photo credits', cr_h='Photo <em>credits</em>',
  cr_lead='The workshop photos belong to Saba Oldtimers. The three images below come from Wikimedia Commons and are used under the licences shown; they were resized and cropped.',
  e404_h='This road <em>leads nowhere.</em>', e404_t='The page you are looking for does not exist or has been moved.', e404_b='Back to the home page',
 ),
}

# ───────────────────────── Texte suplimentare (servicii, proiecte) ─────────────────────────
EXTRA = {
 'ro': dict(
  n_proc='Cum lucrăm',
  sv_eyebrow='Servicii', sv_h='Tot ce ține de o restaurare, <em>de la prima piuliță la ultima cusătură.</em>',
  sv_lead='Facem restaurări complete și lucrări parțiale. Caroseria, vopseaua, mecanica, partea de rulare și interiorul se lucrează în același atelier, în aceeași ordine în care le vedeți mai jos.',
  svc=[
   ('plan', 'Evaluare și demontare', ['Evaluarea mașinii și a istoricului ei', 'Plan de restaurare pe etape, cu deviz', 'Demontare completă', 'Etichetarea și inventarierea pieselor', 'Fotografii din fiecare etapă']),
   ('body', 'Caroserie', ['Sablare, decapare și curățare cu laser, până la metal curat', 'Tinichigerie: podele, praguri, aripi, lonjeroane', 'Panouri înlocuite sau confecționate', 'Sudură și refacerea structurii', 'Alinierea ușilor, a capotelor și a rosturilor', 'Protecție anticorozivă: grund epoxidic, cavități, șasiu']),
   ('paint', 'Vopsitorie', ['Pregătire, chit și șlefuire', 'Grund, strat de bază și lac, în cabină proprie', 'Culoarea originală sau una la alegere', 'Elemente și compartiment motor vopsite separat', 'Polish și finisaj final']),
   ('engine', 'Motor și transmisie', ['Recondiționarea completă a motorului', 'Carburație, aprindere, răcire și ungere', 'Cutii manuale și automate, ambreiaj, cardan, diferențial', 'Alimentare, rezervor și evacuare', 'Diagnoză și reglaje pe tester de epocă']),
   ('chassis', 'Partea de rulare', ['Suspensie față și spate', 'Direcție', 'Frâne: etriere, tamburi, conducte, servo', 'Punți, rulmenți și articulații', 'Șasiu: sablare, vopsire, protecție', 'Jante și anvelope']),
   ('electric', 'Instalație electrică', ['Cablaj refăcut sau înlocuit', 'Iluminat și semnalizare', 'Instrumente de bord și ceasuri', 'Demaror, alternator sau dinam', 'Aprindere și reglaje']),
   ('interior', 'Interior, piele și tapițerie', ['Tapițerie în piele sau material, după modelul original', 'Scaune, banchete și fețe de uși', 'Plafon, mochete și portbagaj', 'Izolare fonică și termică a caroseriei', 'Bord, volan și ornamente', 'Capote și prelate pentru decapotabile']),
   ('finish', 'Finisaje, piese și predare', ['Crom, finisaje cromate, ornamente și embleme', 'Geamuri, chedere și garnituri', 'Procurare de piese originale și de schimb', 'Piese proiectate 3D și confecționate când nu se mai găsesc', 'Asamblare finală, probe de drum și predare']),
  ],
  pj_eyebrow='Proiecte', pj_h='Fiecare mașină, <em>cu povestea ei.</em>',
  pj_lead='Mașinile care au trecut prin atelier, cu fotografii din fiecare etapă, în ordinea în care au avansat lucrările.',
  pj_all_title='Proiecte', pj_all_h='Toate <em>proiectele</em>',
  pj_more='Vezi toate proiectele', pj_view='Vezi proiectul', pj_filter='Filtrează după marcă', pj_any='Toate',
  pj_photos=('fotografie', 'fotografii'), pj_updates=('etapă', 'etape'), pj_period='Perioadă', pj_nphotos='Fotografii', pj_nupdates='Etape documentate',
  pj_timeline='Cum a avansat', pj_back='Toate proiectele', pj_prev='Proiectul anterior', pj_next='Proiectul următor',
  pj_cta_h='Aveți o mașină <em>care așteaptă?</em>', pj_cta_t='Povestiți-ne despre ea și vă spunem ce se poate face.',
  pj_title_suffix='restaurare', pj_alt='fotografie din atelier', pj_source='Fotografii și texte publicate de atelier pe măsură ce lucrările au avansat.',
  months=['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'],
  proj_page='proiect-', proj_index='proiecte.html',
  cfg_page='configurator.html', n_cfg='Configurator', cfg_title='Configurator 3D', cfg_desc='Alegeți upgrade-uri pentru un oldtimer și vedeți-le montate în 3D: frâne pe disc, servodirecție, diferențial autoblocant, aprindere electronică, injecție, jante, interior.',
  cfg_h='Oldtimerul tău, piesă cu piesă', cfg_sub='Apasă pe un upgrade și vezi-l montat pe mașină.', cfg_load='Se încarcă mașina', cfg_upg='Upgrade-uri', cfg_paint='Vopsea', cfg_nojs='Configuratorul are nevoie de JavaScript.',
  ft_copy='Toate fotografiile sunt din atelierul nostru.',
  e3_eyebrow='Model 3D · Ford 351 Windsor V8, 1969', e3_loading='Se încarcă modelul 3D…', e3_note='Model 3D ilustrativ · derulați', e3_alt='Motor V8 recondiționat, pe stand',
  e3_steps=[
   ('Un V8, <em>piesă cu piesă.</em>', 'Derulați și motorul se desface în fața dumneavoastră. Așa arată un 351 Windsor înainte să ajungă sub capota unui Mustang din 1969.'),
   ('Îl desfacem <em>până la ultimul șurub.</em>', 'Chiulase, colector de admisie, baie de ulei, distribuție: fiecare ansamblu este scos, curățat și pus deoparte, în ordine.'),
   ('Sute de piese, <em>niciuna trecută cu vederea.</em>', 'Pistoane, biele, arbore cotit, supape, arcuri. Fiecare piesă este măsurată și verificată înainte de a merge mai departe.'),
   ('Apoi îl <em>asamblăm la loc.</em>', 'Cu garnituri noi, strâns la cuplurile corecte, reglat și gata de pornire.'),
  ],
  g3_eyebrow='Model 3D · Ford C6, cutie automată cu 3 trepte',
  g3_steps=[
   ('Și cutia, <em>până la ultimul disc.</em>', 'O Ford C6: trei trepte, carcasă din aluminiu turnată dintr-o singură bucată, făcută pentru V8-uri mari. Derulați și se desface.'),
   ('Întâi <em>convertizorul și baia.</em>', 'Convertizorul iese primul. Urmează baia, filtrul și blocul de supape, cu toate canalele lui.'),
   ('Trei ambreiaje, o bandă, <em>două seturi planetare.</em>', 'Fiecare disc de fricțiune, fiecare piston și fiecare bucșă este verificată. Ce este uzat se înlocuiește.'),
   ('Și <em>înapoi în carcasă.</em>', 'Cu jocurile măsurate și garnituri noi, cutia se închide și merge înapoi pe mașină.'),
  ],
  p3t='Publicăm fotografii din atelier pe măsură ce lucrările avansează. Le găsiți aici, grupate pe proiecte, de la caroseria sablată până la ultima cusătură.',
 ),
 'en': dict(
  n_proc='How we work',
  sv_eyebrow='Services', sv_h='Everything a restoration involves, <em>from the first bolt to the last stitch.</em>',
  sv_lead='We take on full restorations and partial work. Bodywork, paint, mechanics, running gear and interior are all done in the same workshop, in the order you see below.',
  svc=[
   ('plan', 'Assessment and strip-down', ['Assessment of the car and its history', 'A staged restoration plan with an estimate', 'Complete strip-down', 'Labelling and inventory of every part', 'Photos of each stage']),
   ('body', 'Bodywork', ['Media blasting, stripping and laser cleaning, down to bare metal', 'Metalwork: floors, sills, wings, chassis rails', 'Panels replaced or fabricated', 'Welding and structural repair', 'Alignment of doors, bonnets and panel gaps', 'Corrosion protection: epoxy primer, cavities, chassis']),
   ('paint', 'Paint', ['Preparation, filler and sanding', 'Primer, base coat and clear coat in our own booth', 'The original colour or one of your choice', 'Panels and engine bay painted separately', 'Polishing and final finish']),
   ('engine', 'Engine and drivetrain', ['Complete engine rebuild', 'Carburation, ignition, cooling and lubrication', 'Manual and automatic gearboxes, clutch, propshaft, differential', 'Fuel system, tank and exhaust', 'Diagnostics and tuning on a period tester']),
   ('chassis', 'Running gear', ['Front and rear suspension', 'Steering', 'Brakes: calipers, drums, lines, servo', 'Axles, bearings and joints', 'Chassis: blasting, paint, protection', 'Wheels and tyres']),
   ('electric', 'Electrical system', ['Wiring loom repaired or replaced', 'Lighting and indicators', 'Dashboard instruments and gauges', 'Starter, alternator or dynamo', 'Ignition and tuning']),
   ('interior', 'Interior, leather and upholstery', ['Upholstery in leather or fabric, to the original pattern', 'Seats, benches and door cards', 'Headliner, carpets and boot', 'Sound and heat insulation of the body', 'Dashboard, steering wheel and trim', 'Hoods and tonneau covers for convertibles']),
   ('finish', 'Finishing, parts and handover', ['Chrome, chrome finishes, trim and badges', 'Glass, seals and rubbers', 'Sourcing original and replacement parts', '3D-designed and fabricated parts when none can be found', 'Final assembly, road testing and handover']),
  ],
  pj_eyebrow='Projects', pj_h='Every car, <em>with its own story.</em>',
  pj_lead='The cars that have been through the workshop, with photos of each stage, in the order the work progressed.',
  pj_all_title='Projects', pj_all_h='All <em>projects</em>',
  pj_more='See all projects', pj_view='View project', pj_filter='Filter by make', pj_any='All',
  pj_photos=('photo', 'photos'), pj_updates=('stage', 'stages'), pj_period='Period', pj_nphotos='Photos', pj_nupdates='Documented stages',
  pj_timeline='How it progressed', pj_back='All projects', pj_prev='Previous project', pj_next='Next project',
  pj_cta_h='Do you have a car <em>that is waiting?</em>', pj_cta_t='Tell us about it and we will tell you what can be done.',
  pj_title_suffix='restoration', pj_alt='workshop photo', pj_source='Photos and notes published by the workshop as the work progressed.',
  months=['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  proj_page='project-', proj_index='projects.html',
  cfg_page='configurator-en.html', n_cfg='Configurator', cfg_title='3D configurator', cfg_desc='Pick upgrades for a classic car and watch them go on in 3D: disc brakes, power steering, limited-slip differential, electronic ignition, fuel injection, wheels, interior.',
  cfg_h='Your classic, piece by piece', cfg_sub='Tap an upgrade and watch it go onto the car.', cfg_load='Loading the car', cfg_upg='Upgrades', cfg_paint='Paint', cfg_nojs='The configurator needs JavaScript.',
  ft_copy='All photos are from our own workshop.',
  e3_eyebrow='3D model · Ford 351 Windsor V8, 1969', e3_loading='Loading the 3D model…', e3_note='Illustrative 3D model · scroll', e3_alt='Rebuilt V8 engine on a stand',
  e3_steps=[
   ('A V8, <em>piece by piece.</em>', 'Scroll and the engine comes apart in front of you. This is a 351 Windsor before it goes under the bonnet of a 1969 Mustang.'),
   ('We take it apart <em>down to the last bolt.</em>', 'Heads, intake manifold, oil pan, timing gear: every assembly is removed, cleaned and set aside, in order.'),
   ('Hundreds of parts, <em>none overlooked.</em>', 'Pistons, rods, crankshaft, valves, springs. Each part is measured and checked before it moves on.'),
   ('Then we <em>put it back together.</em>', 'With new gaskets, torqued to spec, tuned and ready to start.'),
  ],
  g3_eyebrow='3D model · Ford C6 three-speed automatic',
  g3_steps=[
   ('The gearbox too, <em>down to the last plate.</em>', 'A Ford C6: three speeds, a one-piece cast aluminium case, built for big V8s. Scroll and it comes apart.'),
   ('First <em>the converter and the pan.</em>', 'The torque converter comes out first. Then the pan, the filter and the valve body with all its passages.'),
   ('Three clutches, one band, <em>two planetary sets.</em>', 'Every friction plate, every piston and every bushing is checked. Whatever is worn gets replaced.'),
   ('And <em>back into the case.</em>', 'With clearances measured and new seals, the gearbox is closed up and goes back on the car.'),
  ],
  p3t='We publish photos from the workshop as the work moves forward. You will find them here, grouped by project, from the blasted shell to the last stitch.',
 ),
}
for _l in EXTRA:
    T[_l].update(EXTRA[_l])

DATA = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'projects.json'), encoding='utf-8'))
PROJECTS = DATA['projects']
NCARS = sum(1 for _p in PROJECTS if _p['make'] != 'Atelier')
PHOTO = {}   # fbid -> (w, h)
for _p in PROJECTS:
    for _u in _p['updates']:
        for _f, _w, _h in _u['photos']:
            PHOTO[_f] = (_w, _h)
for _f, _w, _h in DATA.get('extra_photos', []):
    PHOTO[_f] = (_w, _h)

e = html.escape


def ver(rel):
    with open(os.path.join(OUT, rel), 'rb') as f:
        return f'{rel}?v={hashlib.sha256(f.read()).hexdigest()[:10]}'


def L(t):
    return t['lang']


def plural(n, forms):
    return f'{n} {forms[0] if n == 1 else forms[1]}'


def fdate(t, iso, day=True):
    y, m, d = (int(x) for x in iso.split('-'))
    return f"{d} {t['months'][m - 1]} {y}" if day else f"{t['months'][m - 1]} {y}"


def period(t, p):
    a, b = p['updates'][0]['date'], p['updates'][-1]['date']
    fa, fb = fdate(t, a, False), fdate(t, b, False)
    return fa if fa == fb else f'{fa} – {fb}'


def nphotos(p):
    return sum(len(u['photos']) for u in p['updates'])


def nm(t, p, key='name'):
    return p.get(f'{key}_{L(t)}', p[key])


def purl(t, p):
    return f"{t['proj_page']}{p['slug']}.html"


def img(fid, size='s', alt='', cls='', eager=False, sizes=None):
    w, h = PHOTO.get(fid, (4, 3))
    sm, lg = f'img/f/{fid}-s.webp', f'img/f/{fid}.webp'
    attrs = [f'class="{cls}"'] if cls else []
    attrs.append(f'src="{sm if size == "s" else lg}"')
    if sizes:
        attrs.append(f'srcset="{sm} 560w, {lg} 1500w" sizes="{sizes}"')
    attrs += [f'alt="{e(alt)}"', f'width="{w}"', f'height="{h}"']
    attrs.append('fetchpriority="high"' if eager else 'loading="lazy" decoding="async"')
    return '<img ' + ' '.join(attrs) + '>'


def head(t, title, desc, page, robots=False, alt=None, og=None, csp=CSP, css=()):
    alts = ''.join(f'\n<link rel="alternate" hreflang="{l}" href="{BASE}{h}">' for l, h in (alt or {}).items())
    if page is not None:
        alts += f'\n<link rel="canonical" href="{BASE}{"" if page == "index.html" else page}">'
    ogimg = f'\n<meta property="og:image" content="{BASE}img/f/{og}.webp">' if og else ''
    return f'''<!DOCTYPE html>
<html lang="{t['lang']}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="website">{ogimg}
<meta name="theme-color" content="#0f0e0c">{'' if not robots else chr(10) + '<meta name="robots" content="noindex">'}{alts}
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="format-detection" content="telephone=no">
<link rel="stylesheet" href="{ver("css/site.css")}">{''.join(f'{chr(10)}<link rel="stylesheet" href="{ver(c)}">' for c in css)}
'''


def nav(t, solid=False, sub=False, langs=('index.html', 'en.html'), current=''):
    p = t['home'] if sub else ''
    cur = t['lang']

    def lang_link(code, href, short, long_):
        on = ' aria-current="true"' if code == cur else ''
        return f'<a href="{href}" lang="{code}" hreflang="{code}"{on} aria-label="{long_}" title="{long_}">{short}</a>'
    pj_on = ' aria-current="page"' if current == 'projects' else ''
    cf_on = ' aria-current="page"' if current == 'cfg' else ''
    return f"""<a class="skip" href="#continut">{t['skip']}</a>
<header class="nav{' is-solid' if solid else ''}" id="nav">
  <a class="brand" href="{t['home']}" aria-label="Saba Oldtimers"><span class="brand-mark">Saba</span><span class="brand-sub">Oldtimers</span></a>
  <div class="nav-tools">
    <div class="lang" role="group" aria-label="Limbă / Language">{lang_link('ro', langs[0], 'RO', 'Română')}{lang_link('en', langs[1], 'EN', 'English')}</div>
    <button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="navLinks" aria-label="{t['menu']}" data-open="{t['menu']}" data-close="{t['lb_close']}"><span></span><span></span></button>
  </div>
  <nav class="nav-links" id="navLinks" aria-label="{t['nav_aria']}">
    <a href="{p}#servicii">{t['n_serv']}</a>
    <a href="{t['proj_index']}"{pj_on} data-spy="#proiecte">{t['n_work']}</a>
    <a href="{t['cfg_page']}"{cf_on}>{t['n_cfg']}</a>
    <a href="{p}#proces">{t['n_proc']}</a>
    <a href="{p}#comunitate">{t['n_comm']}</a>
    <a href="{p}#contact">{t['n_contact']}</a>
    <a href="tel:{TEL}" class="nav-phone">{TEL_SHOW}</a>
  </nav>
</header>
"""


def footer(t, sub=False):
    p = t['home'] if sub else ''
    return f'''<footer class="footer">
  <div class="wrap footer-grid">
    <div>
      <a class="brand" href="{t['home']}"><span class="brand-mark">Saba</span><span class="brand-sub">Oldtimers</span></a>
      <p class="footer-tag">{t['ft_tag']}</p>
    </div>
    <div>
      <h4>{t['l_shop']}</h4>
      <p>Strada Țarancuței nr. 19<br>725200 Fălticeni, {t['county']}</p>
      <p><a href="tel:{TEL}">+40 771 702 956</a><br><a href="mailto:{MAIL}">{MAIL}</a></p>
    </div>
    <div>
      <h4>{t['ft_site']}</h4>
      <p><a href="{p}#servicii">{t['n_serv']}</a><br><a href="{t['proj_index']}">{t['n_work']}</a><br><a href="{t['cfg_page']}">{t['n_cfg']}</a><br><a href="{p}#proces">{t['n_proc']}</a><br><a href="{t['privacy']}">{t['ft_privacy']}</a><br><a href="{FB}" rel="noopener" target="_blank">Facebook</a> · <a href="{IG}" rel="noopener" target="_blank">Instagram</a></p>
    </div>
    <div>
      <h4>{t['ft_firm']}</h4>
      <p>SABA OLDTIMERS EXPERT S.R.L.<br>CUI 47329728<br>Reg. Com. J2022002521336</p>
      <p><a href="https://anpc.ro/ce-este-sal/" rel="noopener" target="_blank">{t['ft_anpc']}</a></p>
    </div>
  </div>
  <p class="wrap footer-copy">© <span id="year">2026</span> Saba Oldtimers. {t['ft_copy']}</p>
</footer>

<a class="call-fab" href="tel:{TEL}">{t['fab']}</a>
'''


def lightbox(t):
    return f'''<dialog class="lightbox" id="lightbox" aria-label="{t['lb_aria']}">
  <button type="button" class="lb-close" id="lbClose" aria-label="{t['lb_close']}">×</button>
  <button type="button" class="lb-nav lb-prev" id="lbPrev" aria-label="{t['lb_prev']}">‹</button>
  <figure><img id="lbImg" alt=""><figcaption id="lbCap"></figcaption></figure>
  <button type="button" class="lb-nav lb-next" id="lbNext" aria-label="{t['lb_next']}">›</button>
</dialog>
'''


def scripts(*names):
    return ''.join(f'\n<script src="{ver(n)}" defer></script>' for n in ('js/site.js',) + names)


def pcard(t, p):
    n, u = nphotos(p), len(p['updates'])
    tag = p.get('tag_' + L(t), '')
    return f'''
      <a class="pcard reveal" href="{purl(t, p)}" data-make="{e(p['make'])}">
        <span class="pcard-img">{img(p['cover'], 's', f"{nm(t, p)} {p.get('year', '')}".strip())}</span>
        <span class="pcard-body">
          <span class="pcard-make">{e(nm(t, p, 'make'))}{' · ' + p['year'] if p.get('year') else ''}</span>
          <strong>{e(nm(t, p, 'short'))}</strong>
          {'<span class="pcard-tag">' + e(tag) + '</span>' if tag else ''}
          <span class="pcard-meta">{plural(n, t['pj_photos'])} · {plural(u, t['pj_updates'])}</span>
        </span>
      </a>'''


def index(t):
    ld = ('{"@context":"https://schema.org","@type":"AutoRepair","name":"Saba Oldtimers","legalName":"SABA OLDTIMERS EXPERT S.R.L.",'
          f'"url":"{BASE}","image":"{BASE}img/f/{DATA["hero"]}.webp","telephone":"{TEL}","email":"{MAIL}","address":{{"@type":"PostalAddress","streetAddress":"Strada Țarancuței nr. 19",'
          '"addressLocality":"Fălticeni","addressRegion":"Suceava","postalCode":"725200","addressCountry":"RO"},'
          f'"knowsLanguage":["ro","en","de"],"sameAs":["{FB}","{IG}"]}}')
    mq = ''.join(f'<span>{m}</span><i>✦</i>' for m in t['marquee'])
    svc = ''.join(f'''
      <article class="svc reveal">
        <span class="svc-img">{img(DATA['svc_img'][key], 's', title)}</span>
        <div class="svc-body">
          <span class="num">{n:02d}</span>
          <h3>{title}</h3>
          <ul>{''.join(f'<li>{i}</li>' for i in items)}</ul>
        </div>
      </article>''' for n, (key, title, items) in enumerate(t['svc'], 1))
    feat = [p for p in PROJECTS if p.get('featured')] or PROJECTS
    cards = ''.join(pcard(t, p) for p in feat[:6])
    steps = ''.join(f'<li class="reveal"><span>{n}</span><h3>{h}</h3><p>{p}</p></li>' for n, (h, p) in enumerate(t['steps'], 1))
    posts = ''.join(f'<blockquote class="post reveal"><p>{e(p)}</p><footer>Saba Oldtimers · {d}</footer></blockquote>' for d, p in t['posts'])
    opts = ''.join(f'<option>{o}</option>' for o in t['fm_opts'])
    trust = ''.join(f'<li>{x}</li>' for x in t['trust'])
    alt = {'ro': '', 'en': 'en.html', 'x-default': ''}
    hero = DATA['hero']
    total = sum(nphotos(p) for p in PROJECTS)
    return head(t, t['title'], t['desc'], t['home'], alt=alt, og=hero) + f'''<link rel="preload" as="image" href="img/f/{hero}.webp" imagesrcset="img/f/{hero}-s.webp 560w, img/f/{hero}.webp 1500w" imagesizes="(min-width: 900px) 66vw, 100vw" fetchpriority="high">
<script type="application/ld+json">{ld}</script>
</head>
<body>
{nav(t)}
<main id="continut">

<section class="hero">
  {img(hero, 'l', t['hero_alt'], 'hero-img', eager=True, sizes='(min-width: 900px) 66vw, 100vw')}
  <div class="hero-shade"></div>
  <div class="hero-body wrap">
    <p class="eyebrow">{t['hero_eyebrow']}</p>
    <h1>{t['hero_h']}</h1>
    <p class="hero-lead">{t['hero_lead']}</p>
    <div class="hero-cta">
      <a class="btn btn-primary" href="#contact">{t['cta_quote']}</a>
      <a class="btn btn-ghost" href="tel:{TEL}">{t['cta_call']} · {TEL_SHOW}</a>
    </div>
  </div>
  <ul class="hero-strip wrap" aria-label="{t['strip_aria']}">
    <li><strong>{t['s1']}</strong><span>{t['s1b']}</span></li>
    <li><strong>{t['s2']}</strong><span>{t['s2b']}</span></li>
    <li><strong>{NCARS} {t['n_work'].lower()}</strong><span>{plural(total, t['pj_photos'])}</span></li>
  </ul>
</section>

<div class="marquee" aria-hidden="true"><div class="marquee-track">{mq}{mq}</div></div>

<section class="promise wrap" aria-labelledby="promiseTitle">
  <div class="section-head reveal">
    <p class="eyebrow">{t['p_eyebrow']}</p>
    <h2 id="promiseTitle">{t['p_h']}</h2>
  </div>
  <div class="promise-grid">
    <article class="promise-card reveal"><span class="num">01</span><h3>{t['p1']}</h3><p>{t['p1t']}</p></article>
    <article class="promise-card reveal"><span class="num">02</span><h3>{t['p2']}</h3><p>{t['p2t']}</p></article>
    <article class="promise-card reveal"><span class="num">03</span><h3>{t['p3']}</h3><p>{t['p3t']}</p></article>
  </div>
</section>

<section class="services" id="servicii" aria-labelledby="servTitle">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">{t['sv_eyebrow']}</p>
      <h2 id="servTitle">{t['sv_h']}</h2>
      <p class="section-lead">{t['sv_lead']}</p>
    </div>
    <div class="svc-grid">{svc}
    </div>
  </div>
</section>

{engine(t)}
{gearbox(t)}

<section class="work" id="proiecte" aria-labelledby="workTitle">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">{t['pj_eyebrow']}</p>
      <h2 id="workTitle">{t['pj_h']}</h2>
      <p class="section-lead">{t['pj_lead']}</p>
    </div>
    <div class="pgrid">{cards}
    </div>
    <p class="work-more reveal"><a class="btn btn-ghost" href="{t['proj_index']}">{t['pj_more']} ({len(PROJECTS)})</a></p>
  </div>
</section>

<section class="process" id="proces" aria-labelledby="procTitle">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">{t['pr_eyebrow']}</p>
      <h2 id="procTitle">{t['pr_h']}</h2>
      <p class="section-lead">{t['pr_lead']}</p>
    </div>
    <ol class="steps">{steps}</ol>
  </div>
</section>

<section class="community" id="comunitate" aria-labelledby="commTitle">
  <div class="wrap community-grid">
    <div class="reveal">
      <p class="eyebrow">{t['c_eyebrow']}</p>
      <h2 id="commTitle">{t['c_h']}</h2>
      <p class="section-lead">{t['c_lead']}</p>
      <div class="hero-cta">
        <a class="btn btn-primary" href="{FB}" rel="noopener" target="_blank">{t['c_follow']}</a>
        <a class="btn btn-ghost" href="{IG}" rel="noopener" target="_blank">{t['c_ig']}</a>
      </div>
    </div>
    <div class="posts"><p class="eyebrow reveal">{t['c_from']}</p>{posts}</div>
  </div>
</section>

{contact(t)}

<section class="trust wrap" aria-labelledby="trustTitle">
  <div class="trust-box reveal">
    <div><p class="eyebrow">{t['t_eyebrow']}</p><h2 id="trustTitle">{t['t_h']}</h2></div>
    <ul class="trust-list">{trust}</ul>
    <a class="btn btn-ghost" href="{t['privacy']}">{t['t_btn']}</a>
  </div>
</section>

</main>

{footer(t)}{scripts('js/engine.js')}
</body>
</html>
'''


def engine(t):
    eng = next((p for p in PROJECTS if p['slug'] == 'motor-ford-302-v8'), None)
    fallback = img(eng['cover'], 's', t['e3_alt'], 'engine-fallback') if eng else ''
    steps = ''
    for i, (h, p) in enumerate(t['e3_steps']):
        tag = 'h2 id="engineTitle"' if i == 0 else 'h3'
        steps += f'<div class="engine-step{" is-on" if i == 0 else ""}"><{tag}>{h}</{tag.split()[0]}><p>{p}</p></div>'
    return f'''<section class="engine" id="motor" aria-labelledby="engineTitle" data-full="{ver('models/v8.gz.bin')}" data-small="{ver('models/v8m.gz.bin')}">
  <div class="engine-stage">
    <canvas class="engine-canvas" aria-hidden="true"></canvas>
    {fallback}
    <div class="engine-copy wrap">
      <p class="eyebrow">{t['e3_eyebrow']}</p>
      <div class="engine-steps">{steps}</div>
    </div>
    <p class="engine-status" role="status">{t['e3_loading']}</p>
    <p class="engine-note" aria-hidden="true">{t['e3_note']}</p>
    <div class="engine-progress" aria-hidden="true"><i></i></div>
  </div>
</section>'''


def gearbox(t):
    steps = ''
    for i, (h, p) in enumerate(t['g3_steps']):
        tag = 'h2 id="gearTitle"' if i == 0 else 'h3'
        steps += f'<div class="engine-step{" is-on" if i == 0 else ""}"><{tag}>{h}</{tag.split()[0]}><p>{p}</p></div>'
    return f'''<section class="engine" id="cutie" aria-labelledby="gearTitle" data-full="{ver('models/c6.gz.bin')}" data-small="{ver('models/c6m.gz.bin')}" data-k="1" data-yaw="-0.60,-0.22,0.22" data-pitch="0.26,0.06" data-fit="0.90,0.78" data-lead="1.45" data-tall="1.95,0.25,0.30,1.04,1.12">
  <div class="engine-stage">
    <canvas class="engine-canvas" aria-hidden="true"></canvas>
    <div class="engine-copy wrap">
      <p class="eyebrow">{t['g3_eyebrow']}</p>
      <div class="engine-steps">{steps}</div>
    </div>
    <p class="engine-status" role="status">{t['e3_loading']}</p>
    <p class="engine-note" aria-hidden="true">{t['e3_note']}</p>
    <div class="engine-progress" aria-hidden="true"><i></i></div>
  </div>
</section>'''


def contact(t):
    opts = ''.join(f'<option>{o}</option>' for o in t['fm_opts'])
    return f'''<section class="contact" id="contact" aria-labelledby="contactTitle">
  <div class="wrap contact-grid">
    <div class="contact-info reveal">
      <p class="eyebrow">{t['ct_eyebrow']}</p>
      <h2 id="contactTitle">{t['ct_h']}</h2>
      <p class="section-lead">{t['ct_lead']}</p>
      <dl class="contact-list">
        <div><dt>{t['l_phone']}</dt><dd><a href="tel:{TEL}">+40 771 702 956</a></dd></div>
        <div><dt>{t['l_mail']}</dt><dd><a href="mailto:{MAIL}">{MAIL}</a></dd></div>
        <div><dt>{t['l_shop']}</dt><dd>Strada Țarancuței nr. 19<br>725200 Fălticeni, {t['county']}<br><a href="https://www.google.com/maps/search/?api=1&amp;query=Strada+Tarancutei+19+Falticeni" rel="noopener" target="_blank">{t['l_map']}</a></dd></div>
        <div><dt>{t['l_lang']}</dt><dd>Română · English · Deutsch</dd></div>
        <div><dt>{t['l_follow']}</dt><dd><a href="{FB}" rel="noopener" target="_blank">Facebook</a> · <a href="{IG}" rel="noopener" target="_blank">Instagram</a></dd></div>
      </dl>
    </div>
    <form class="form reveal" id="quoteForm" novalidate data-subject="{e(t['fm_subject'])}" data-ok="{e(t['fm_ok'])}">
      <h3>{t['fm_h']}</h3>
      <div class="field-row">
        <label class="field"><span>{t['fm_name']}</span><input name="name" autocomplete="name" required maxlength="80"></label>
        <label class="field"><span>{t['l_phone']}</span><input name="phone" type="tel" autocomplete="tel" required maxlength="20" inputmode="tel"></label>
      </div>
      <div class="field-row">
        <label class="field"><span>{t['fm_car']}</span><input name="car" required maxlength="120" placeholder="{e(t['fm_car_ph'])}"></label>
        <label class="field"><span>{t['fm_want']}</span><select name="service">{opts}</select></label>
      </div>
      <label class="field"><span>{t['fm_msg']}</span><textarea name="message" rows="4" maxlength="2000" placeholder="{e(t['fm_msg_ph'])}"></textarea></label>
      <button class="btn btn-primary" type="submit">{t['fm_send']}</button>
      <p class="form-status" id="quoteStatus" role="status"></p>
      <p class="form-hint">{t['fm_hint']}</p>
    </form>
  </div>
</section>'''


def projects_index(t):
    makes = []
    for p in PROJECTS:
        if p['make'] not in makes:
            makes.append(p['make'])
    mlabel = {p['make']: nm(t, p, 'make') for p in PROJECTS}
    chips = f'<button type="button" class="chip is-on" data-filter="all">{t["pj_any"]} ({len(PROJECTS)})</button>' + ''.join(
        f'<button type="button" class="chip" data-filter="{e(m)}">{e(mlabel[m])} ({sum(1 for p in PROJECTS if p["make"] == m)})</button>' for m in makes)
    cards = ''.join(pcard(t, p) for p in PROJECTS)
    langs = (T['ro']['proj_index'], T['en']['proj_index'])
    alt = {'ro': langs[0], 'en': langs[1]}
    return head(t, f"{t['pj_all_title']} — Saba Oldtimers", t['pj_lead'], t['proj_index'], alt=alt, og=PROJECTS[0]['cover']) + f'''</head>
<body>
{nav(t, solid=True, sub=True, langs=langs, current='projects')}
<main id="continut" class="page">
  <div class="wrap">
    <p class="eyebrow">{t['pj_eyebrow']}</p>
    <h1>{t['pj_all_h']}</h1>
    <p class="lead">{t['pj_lead']}</p>
    <div class="filters" role="group" aria-label="{t['pj_filter']}">{chips}</div>
    <div class="pgrid" id="pgrid">{cards}
    </div>
  </div>
  {cta(t)}
</main>
{footer(t, sub=True)}{scripts()}
</body>
</html>
'''


def cta(t):
    return f'''<section class="wrap pj-cta reveal">
    <h2>{t['pj_cta_h']}</h2>
    <p>{t['pj_cta_t']}</p>
    <div class="hero-cta"><a class="btn btn-primary" href="{t['home']}#contact">{t['cta_quote']}</a><a class="btn btn-ghost" href="tel:{TEL}">{t['cta_call']} · {TEL_SHOW}</a></div>
  </section>'''


def paragraphs(text):
    return ''.join(f'<p>{e(b.strip()).replace(chr(10), "<br>")}</p>' for b in re.split(r'\n\s*\n', text) if b.strip())


def project(t, p, prev, nxt):
    lang = L(t)
    full = f"{nm(t, p)}{' ' + p['year'] if p.get('year') else ''}"
    title = f"{full} — {t['pj_title_suffix']} | Saba Oldtimers"
    tag = p.get('tag_' + lang, '') or t['pj_lead']
    n = 0
    ups = []
    for u in p['updates']:
        text = u.get(lang) or ''
        shots = ''
        for fid, w, h in u['photos']:
            n += 1
            cap = f"{full} · {fdate(t, u['date'])}"
            shots += (f'<button type="button" class="shot" data-full="img/f/{fid}.webp" data-cap="{e(cap)}">'
                      f'{img(fid, "s", f"{full} — {t['pj_alt']} {n}")}</button>')
        ups.append(f'''
      <li class="update">
        <div class="update-date"><time datetime="{u['date']}">{fdate(t, u['date'])}</time><span>{plural(len(u['photos']), t['pj_photos'])}</span></div>
        <div class="update-body">
          {('<div class="update-text">' + paragraphs(text) + '</div>') if text else ''}
          <div class="shots">{shots}</div>
        </div>
      </li>''')
    langs = (T['ro']['proj_page'] + p['slug'] + '.html', T['en']['proj_page'] + p['slug'] + '.html')
    alt = {'ro': langs[0], 'en': langs[1]}

    def side(q, label, cls):
        if not q:
            return f'<span class="pj-side {cls}"></span>'
        return (f'<a class="pj-side {cls}" href="{purl(t, q)}"><span>{label}</span>'
                f'<strong>{e(nm(t, q))}{" " + q["year"] if q.get("year") else ""}</strong></a>')
    return head(t, title, tag, purl(t, p), alt=alt, og=p['cover']) + f'''</head>
<body>
{nav(t, solid=True, sub=True, langs=langs, current='projects')}
<main id="continut" class="page project">
  <div class="wrap">
    <nav class="crumbs" aria-label="breadcrumb"><a href="{t['proj_index']}">{t['pj_back']}</a><span aria-hidden="true">/</span><span>{e(full)}</span></nav>
    <p class="eyebrow">{e(nm(t, p, 'make'))}{' · ' + p['year'] if p.get('year') else ''}</p>
    <h1>{e(nm(t, p))}{' <em>' + p['year'] + '</em>' if p.get('year') else ''}</h1>
    <p class="lead">{e(tag)}</p>
    <dl class="facts">
      <div><dt>{t['pj_period']}</dt><dd>{period(t, p)}</dd></div>
      <div><dt>{t['pj_nphotos']}</dt><dd>{nphotos(p)}</dd></div>
      <div><dt>{t['pj_nupdates']}</dt><dd>{len(p['updates'])}</dd></div>
    </dl>
  </div>
  <figure class="pj-cover wrap">{img(p['cover'], 'l', full, eager=True, sizes='(max-width: 1240px) 100vw, 1240px')}</figure>
  <div class="wrap">
    <h2 class="pj-h">{t['pj_timeline']}</h2>
    <p class="pj-source">{t['pj_source']}</p>
    <ol class="timeline">{''.join(ups)}
    </ol>
    <nav class="pj-nav" aria-label="{t['n_work']}">{side(prev, t['pj_prev'], 'is-prev')}<a class="pj-all" href="{t['proj_index']}">{t['pj_back']}</a>{side(nxt, t['pj_next'], 'is-next')}</nav>
  </div>
  {cta(t)}
</main>
{footer(t, sub=True)}
{lightbox(t)}{scripts()}
</body>
</html>
'''


def sub(t, title, body, extra=(), langs=('index.html', 'en.html')):
    return (head(t, f'{title} — Saba Oldtimers', title, None) + '</head>\n<body>\n' + nav(t, solid=True, sub=True, langs=langs)
            + f'<main id="continut" class="page"><div class="wrap">\n{body}\n</div></main>\n' + footer(t, sub=True) + scripts(*extra) + '\n</body>\n</html>\n')


def configurator(t):
    langs = (T['ro']['cfg_page'], T['en']['cfg_page'])
    # Der Mesh-Decoder ist WebAssembly; diese Ausnahme gilt nur auf dieser Seite
    csp = CSP.replace("script-src 'self'", "script-src 'self' 'wasm-unsafe-eval'")
    return head(t, f"{t['cfg_title']} — Saba Oldtimers", t['cfg_desc'], t['cfg_page'], alt={'ro': langs[0], 'en': langs[1]}, csp=csp, css=('css/configurator.css',)) + f'''</head>
<body class="cfg-page">
{nav(t, solid=True, sub=True, langs=langs, current='cfg')}
<main id="continut">
<div class="cfg" id="cfg" data-upgrades="{ver('cfg/upgrades.js')}" data-piese="{ver('cfg/piese.js')}" data-sunet="{ver('cfg/sunet.js')}" data-model="{ver('cfg/model.json')}" data-masina="{ver('cfg/masina.json')}">
  <section id="stage" aria-label="{t['cfg_title']}">
    <div class="cfg-head"><img src="cfg/logo.svg" alt="Saba Oldtimers" width="190" height="99"><h1 id="t-titlu">{t['cfg_h']}</h1><p id="t-sub">{t['cfg_sub']}</p></div>
    <div id="load" role="status"><span id="t-incarc">{t['cfg_load']}</span> <span id="pct"></span><i><b id="bar"></b></i><noscript>{t['cfg_nojs']}</noscript></div>
    <div id="bang"></div>
    <div id="card" aria-live="polite"><h2 id="c-t"></h2><p id="c-p"></p></div>
    <div id="tools">
      <label id="l-desf" hidden><span id="t-desf"></span><input id="desf" type="range" min="10" max="100" value="60"></label>
      <button type="button" id="b-exp" aria-pressed="false"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M9 9 4 4m0 5V4h5M15 9l5-5m0 5V4h-5M9 15l-5 5m0-5v5h5M15 15l5 5m0-5v5h-5"/></svg><span></span></button>
      <button type="button" id="b-raze" aria-pressed="false"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M3 12h18"/><circle cx="12" cy="12" r="4"/></svg><span></span></button>
      <button type="button" id="b-cap" aria-pressed="false"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 17h18M4 17v-3l4-2h12v5M8 12l9-8"/></svg><span></span></button>
      <button type="button" id="b-sun" aria-pressed="true"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg><span></span></button>
    </div>
  </section>
  <aside>
    <h2><span id="t-upg">{t['cfg_upg']}</span> <span id="cnt"></span></h2>
    <button type="button" id="prez"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path class="play" d="M8 5v14l11-7z"/><path class="stop" d="M7 7h10v10H7z"/></svg><span></span></button>
    <ul id="list"></ul>
    <div><h2 id="t-culoare">{t['cfg_paint']}</h2><div class="opt" id="paint"></div></div>
    <div class="row"><button type="button" id="b-tot"></button><button type="button" id="b-reset"></button></div>
    <p class="nota" id="t-nota"></p>
  </aside>
</div>
</main>
{footer(t, sub=True)}{scripts()}
<script type="module" src="{ver('cfg/app.js')}"></script>
</body>
</html>
'''


def privacy(t):
    body = f'''<p class="eyebrow">{t['t_eyebrow']}</p>
<h1>{t['pv_h']}</h1>
<p class="lead">{t['pv_lead']}</p>
<div class="prose">
  {t['pv_body'] % dict(mail=MAIL, tel=TEL)}
  <h2>{t['pv_checks_h']}</h2>
  <p>{t['pv_checks_lead']}</p>
</div>
<ul class="checks" id="checks"><li class="info"><b>…</b><span>…</span></li></ul>'''
    return sub(t, t['pv_title'], body, ('js/checks.js',), langs=('confidentialitate.html', 'privacy.html'))


def notfound():
    ro, en = T['ro'], T['en']
    body = f'''<p class="eyebrow">404</p>
<h1>{ro['e404_h']}</h1>
<p class="lead">{ro['e404_t']}</p>
<p class="lead" lang="en">{en['e404_h'].replace('<em>', '').replace('</em>', '')} {en['e404_t']}</p>
<p class="hero-cta"><a class="btn btn-primary" href="index.html">{ro['e404_b']}</a> <a class="btn btn-ghost" href="en.html">{en['e404_b']}</a></p>'''
    return sub(ro, '404', body)


WRITTEN = []


def write(name, content):
    assert not re.search(r'(href|src)="/[^/]', content), f'absoluter Pfad in {name}'  # GitHub Pages liegt in einem Unterordner
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        f.write(content)
    WRITTEN.append(name)


if __name__ == '__main__':
    pages = ['', 'en.html']
    write('index.html', index(T['ro']))
    write('en.html', index(T['en']))
    for lang in ('ro', 'en'):
        t = T[lang]
        write(t['proj_index'], projects_index(t))
        pages.append(t['proj_index'])
        write(t['cfg_page'], configurator(t))
        pages.append(t['cfg_page'])
        for i, p in enumerate(PROJECTS):
            write(purl(t, p), project(t, p, PROJECTS[i - 1] if i else None, PROJECTS[i + 1] if i + 1 < len(PROJECTS) else None))
            pages.append(purl(t, p))
    write('confidentialitate.html', privacy(T['ro']))
    write('privacy.html', privacy(T['en']))
    write('404.html', notfound())
    pages += ['confidentialitate.html', 'privacy.html']
    write('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n')
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{BASE}{u}</loc></url>\n' for u in pages) + '</urlset>\n')
    write('.nojekyll', '')
    # veraltete HTML-Seiten entfernen (z. B. umbenannte Projekte)
    for f in os.listdir(OUT):
        if f.endswith('.html') and f not in WRITTEN:
            os.remove(os.path.join(OUT, f))
            print('entfernt:', f)
    print(f'{len(WRITTEN)} Dateien geschrieben, {len(PROJECTS)} Projekte, {sum(nphotos(p) for p in PROJECTS)} Fotos')
