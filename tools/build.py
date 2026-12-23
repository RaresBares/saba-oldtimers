#!/usr/bin/env python3
"""Erzeugt die statische Saba-Oldtimers-Website (RO + EN) in ../public.

Aufruf:  python3 tools/build.py
Texte stehen unten in T (ro/en). Nach Änderungen neu ausführen und die erzeugten HTML-Dateien committen.
"""
import hashlib, html, os, re

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
BASE = 'https://raresbares.github.io/saba-oldtimers/'  # bei eigener Domain hier anpassen
TEL, TEL_SHOW, MAIL = '+40771702956', '0771 702 956', 'sabaoldtimers@gmail.com'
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
  hero_alt='Ford Mustang negru restaurat, în atelierul Saba Oldtimers',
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
  fm_ok='S-a deschis programul de e-mail cu mesajul pregătit. Dacă nu s-a deschis nimic, scrieți-ne la sabaoldtimers@gmail.com sau sunați la 0771 702 956.',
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
  hero_alt='Restored black Ford Mustang in the Saba Oldtimers workshop',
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

# Galerie: (Bild, Kategorie, RO, EN, Form)
SHOTS = [
 ('148', 'aramiu', 'Mustang Coupé arămiu — față, capotă ridicată', 'Copper Mustang Coupé — front, bonnet up', 'wide'),
 ('032', 'negru', 'Mustang Coupé negru — în atelier', 'Black Mustang Coupé — in the workshop', ''),
 ('058', 'aramiu', 'Bord și volan refăcute', 'Dashboard and steering wheel, rebuilt', 'tall'),
 ('021', 'mach1', 'Mach 1 — culoarea finală, în cabină', 'Mach 1 — final colour, in the booth', ''),
 ('137', 'aramiu', 'Mustang Coupé arămiu — profil', 'Copper Mustang Coupé — profile', ''),
 ('040', 'negru', 'Mustang Coupé negru — trei sferturi spate', 'Black Mustang Coupé — rear three-quarter', 'wide'),
 ('139', 'aramiu', 'Motor V8 recondiționat', 'Rebuilt V8 engine', ''),
 ('166', 'f100', 'Ford pick-up — la sosirea în atelier', 'Ford pick-up — on arrival', 'tall'),
 ('132', 'mach1', 'Mach 1 — înainte de restaurare', 'Mach 1 — before restoration', ''),
 ('144', 'aramiu', 'Interior în două tonuri', 'Two-tone interior', ''),
 ('111', 'mach1', 'Mach 1 — caroserie sablată', 'Mach 1 — blasted shell', ''),
 ('038', 'negru', 'Interior negru cu paspoal roșu', 'Black interior with red piping', ''),
 ('020', 'mach1', 'Mach 1 — compartiment motor vopsit', 'Mach 1 — painted engine bay', 'wide'),
 ('174', 'detalii', 'Tapițerie embosată', 'Embossed upholstery', ''),
 ('164', 'f100', 'Ford pick-up — patina anilor', 'Ford pick-up — the patina of years', ''),
 ('109', 'mach1', 'Mach 1 — caroserie în lucru', 'Mach 1 — bodywork in progress', ''),
 ('145', 'aramiu', 'Mustang Coupé arămiu — spate', 'Copper Mustang Coupé — rear', ''),
 ('041', 'negru', 'Mustang Coupé negru — spate', 'Black Mustang Coupé — rear', ''),
 ('031', 'negru', 'Compartiment motor', 'Engine bay', ''),
 ('000', 'detalii', 'Podea și evacuare refăcute', 'Floor and exhaust, rebuilt', ''),
 ('096', 'mach1', 'Mach 1 — în grund', 'Mach 1 — in primer', ''),
 ('008', 'mach1', 'Mach 1 — în cabina de vopsit', 'Mach 1 — in the paint booth', ''),
 ('010', 'mach1', 'Elemente vopsite separat', 'Panels painted separately', ''),
 ('135', 'mach1', 'Mach 1 — la sosire', 'Mach 1 — on arrival', ''),
 ('138', 'aramiu', 'Mustang Coupé arămiu', 'Copper Mustang Coupé', ''),
 ('146', 'aramiu', 'Mustang Coupé arămiu — trei sferturi față', 'Copper Mustang Coupé — front three-quarter', ''),
 ('142', 'aramiu', 'Mustang Coupé arămiu — spate', 'Copper Mustang Coupé — rear view', ''),
 ('055', 'aramiu', 'Banchetă spate retapițată', 'Reupholstered rear bench', 'tall'),
 ('036', 'negru', 'Mustang Coupé negru — profil', 'Black Mustang Coupé — profile', ''),
 ('035', 'negru', 'Jante și anvelope de epocă', 'Period wheels and tyres', ''),
 ('044', 'negru', 'Mustang Coupé negru — față', 'Black Mustang Coupé — front', ''),
 ('165', 'f100', 'Ford pick-up — cabină', 'Ford pick-up — cab', ''),
 ('160', 'f100', 'Ford pick-up — detaliu', 'Ford pick-up — detail', ''),
 ('157', 'f100', 'Ford pick-up — șasiu', 'Ford pick-up — chassis', ''),
 ('003', 'detalii', 'Punte spate și evacuare', 'Rear axle and exhaust', ''),
 ('172', 'detalii', 'Scaune retapițate', 'Reupholstered seats', ''),
 ('178', 'detalii', 'Bloc motor V8', 'V8 engine block', 'tall'),
 ('078', 'detalii', 'Panouri noi de caroserie', 'New body panels', ''),
 ('026', 'detalii', 'Tester de epocă pentru aprindere', 'Period ignition tester', 'tall'),
]

# Fremdbilder: (Datei, RO-Titel, DE-Titel, RO-Ort, DE-Ort, Autor, Lizenz, Lizenz-URL, Quelle)
BYSA4, BYSA3 = 'https://creativecommons.org/licenses/by-sa/4.0', 'https://creativecommons.org/licenses/by-sa/3.0'
C = 'https://commons.wikimedia.org/wiki/File:'
ROADS = [
 ('loc-peles', 'Castelul Peleș', 'Peleș Castle', 'Sinaia, Prahova', 'Sinaia, Romania', 'Myrabella', 'CC BY-SA 3.0', BYSA3, C + '01_Chateau_Peles.jpg'),
 ('loc-corvin', 'Castelul Corvinilor', 'Corvin Castle', 'Hunedoara', 'Hunedoara, Romania', 'Pudelek', 'CC BY-SA 4.0', BYSA4, C + 'Hunedoara_Castle_(Vajdahunyadi_v%C3%A1r)_by_Pudelek.jpg'),
 ('loc-drum', 'Transfăgărășan', 'Transfăgărășan', 'Munții Făgăraș', 'Făgăraș Mountains', 'rob Stoeltje', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', C + 'Curing_road_trough_the_valley_(15235142965).jpg'),
]
e = html.escape


def ver(rel):
    with open(os.path.join(OUT, rel), 'rb') as f:
        return f'{rel}?v={hashlib.sha256(f.read()).hexdigest()[:10]}'


def head(t, title, desc, page, robots=False, alt=None):
    alts = ''.join(f'\n<link rel="alternate" hreflang="{l}" href="{BASE}{h}">' for l, h in (alt or {}).items())
    if page:
        alts += f'\n<link rel="canonical" href="{BASE}{"" if page == "index.html" else page}">'
    return f'''<!DOCTYPE html>
<html lang="{t['lang']}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#0f0e0c">{'' if not robots else chr(10) + '<meta name="robots" content="noindex">'}{alts}
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="format-detection" content="telephone=no">
<link rel="stylesheet" href="{ver("css/site.css")}">
'''


def nav(t, solid=False, sub=False, langs=('index.html', 'en.html')):
    p = t['home'] if sub else ''
    cur = t['lang']
    def lang_link(code, href, short, long_):
        on = ' aria-current="true"' if code == cur else ''
        return f'<a href="{href}" lang="{code}" hreflang="{code}"{on} aria-label="{long_}" title="{long_}">{short}</a>'
    return f"""<a class="skip" href="#continut">{t['skip']}</a>
<header class="nav{' is-solid' if solid else ''}" id="nav">
  <a class="brand" href="{t['home']}" aria-label="Saba Oldtimers"><span class="brand-mark">Saba</span><span class="brand-sub">Oldtimers</span></a>
  <div class="nav-tools">
    <div class="lang" role="group" aria-label="Limbă / Language">{lang_link('ro', langs[0], 'RO', 'Română')}{lang_link('en', langs[1], 'EN', 'English')}</div>
    <button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="navLinks" aria-label="{t['menu']}" data-open="{t['menu']}" data-close="{t['lb_close']}"><span></span><span></span></button>
  </div>
  <nav class="nav-links" id="navLinks" aria-label="{t['nav_aria']}">
    <a href="{p}#servicii">{t['n_serv']}</a>
    <a href="{p}#proiecte">{t['n_work']}</a>
    <a href="{p}#drumuri">{t['n_roads']}</a>
    <a href="{p}#comunitate">{t['n_comm']}</a>
    <a href="{p}#contact">{t['n_contact']}</a>
    <a href="tel:{TEL}" class="nav-phone">{TEL_SHOW}</a>
  </nav>
</header>
"""


def footer_small(t):
    return f'''<footer class="footer">
  <p class="wrap footer-copy">© <span id="year">2026</span> Saba Oldtimers · SABA OLDTIMERS EXPERT S.R.L. · <a href="{t['home']}">Saba Oldtimers</a> · <a href="{t['privacy']}">{t['ft_privacy']}</a> · <a href="credite.html">{t['ft_credits']}</a> · <a href="tel:{TEL}">+40 771 702 956</a></p>
</footer>
<script src="{ver("js/site.js")}" defer></script>'''


def credit(t, c):
    return (f'<small>{t["r_photo"]}: <a href="{c[8]}" rel="noopener" target="_blank">{e(c[5])}</a>, '
            f'<a href="{c[7]}" rel="noopener license" target="_blank">{c[6]}</a>, {t["r_crop"]}</small>')


def index(t):
    L = 1 if t['lang'] == 'ro' else 2
    ld = ('{"@context":"https://schema.org","@type":"AutoRepair","name":"Saba Oldtimers","legalName":"SABA OLDTIMERS EXPERT S.R.L.",'
          f'"telephone":"{TEL}","email":"{MAIL}","address":{{"@type":"PostalAddress","streetAddress":"Strada Țarancuței nr. 19",'
          '"addressLocality":"Fălticeni","addressRegion":"Suceava","postalCode":"725200","addressCountry":"RO"},'
          f'"knowsLanguage":["ro","en","de"],"sameAs":["{FB}","{IG}"]}}')
    mq = ''.join(f'<span>{m}</span><i>✦</i>' for m in t['marquee'])
    serv = ''.join(f'''
      <article class="serv reveal">
        <img src="img/p{i}-s.webp" alt="{e(a)}" width="720" height="540" loading="lazy">
        <div><h3>{h}</h3><p>{p}</p></div>
      </article>''' for i, a, h, p in t['services'])
    s0 = t['story'][0]
    story = ''.join(f'<li><button type="button"{" class=\"is-on\"" if n == 0 else ""} data-img="{i}" data-name="{e(nm)}" data-text="{e(tx)}">{lb}</button></li>'
                    for n, (i, lb, nm, tx) in enumerate(t['story']))
    shots = ''.join(f'<button type="button" class="shot{(" " + s[4]) if s[4] else ""}" data-cat="{s[1]}" data-full="img/p{s[0]}-l.webp"{"" if n < 18 else " data-more hidden"}>'
                    f'<img src="img/p{s[0]}-s.webp" alt="{e(s[L + 1])}" loading="lazy" decoding="async"><span>{e(s[L + 1])}</span></button>'
                    for n, s in enumerate(SHOTS))
    chips = ''.join(f'<button type="button" class="chip{" is-on" if k == "all" else ""}" data-filter="{k}">{t["f_" + k]}</button>'
                    for k in ('all', 'aramiu', 'negru', 'mach1', 'f100', 'detalii'))
    roads = ''.join(f'''
      <figure class="road reveal">
        <img src="img/{c[0]}-s.webp" srcset="img/{c[0]}-s.webp 900w, img/{c[0]}-l.webp 1600w" sizes="(max-width: 860px) 100vw, 33vw" alt="{e(c[L])}" loading="lazy">
        <figcaption><strong>{c[L]}</strong><span>{c[L + 2]}</span>{credit(t, c)}</figcaption>
      </figure>''' for c in ROADS)
    steps = ''.join(f'<li class="reveal"><span>{n}</span><h3>{h}</h3><p>{p}</p></li>' for n, (h, p) in enumerate(t['steps'], 1))
    posts = ''.join(f'<blockquote class="post reveal"><p>{e(p)}</p><footer>Saba Oldtimers · {d}</footer></blockquote>' for d, p in t['posts'])
    opts = ''.join(f'<option>{o}</option>' for o in t['fm_opts'])
    trust = ''.join(f'<li>{x}</li>' for x in t['trust'])
    alt = {'ro': '', 'en': 'en.html', 'x-default': ''}
    return head(t, t['title'], t['desc'], t['home'], alt=alt) + f'''<meta property="og:title" content="Saba Oldtimers">
<meta property="og:description" content="{e(t['desc'])}">
<meta property="og:type" content="website">
<meta property="og:image" content="{BASE}img/p032-l.webp">
<meta property="og:url" content="{BASE}{"" if t["home"] == "index.html" else t["home"]}">
<link rel="preload" as="image" href="img/p032-l.webp" imagesrcset="img/p032-s.webp 720w, img/p032-l.webp 1600w" imagesizes="100vw" fetchpriority="high">
<script type="application/ld+json">{ld}</script>
</head>
<body>
{nav(t)}
<main id="continut">

<section class="hero">
  <img class="hero-img" src="img/p032-l.webp" srcset="img/p032-s.webp 720w, img/p032-l.webp 1600w" sizes="100vw" alt="{e(t['hero_alt'])}" width="1600" height="1200" fetchpriority="high">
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
    <li><strong>{t['s3']}</strong><span>{t['s3b']}</span></li>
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
    </div>
    <div class="serv-grid">{serv}
    </div>
  </div>
</section>

<section class="story" id="mach1" aria-labelledby="storyTitle">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">{t['st_eyebrow']}</p>
      <h2 id="storyTitle">{t['st_h']}</h2>
      <p class="section-lead">{t['st_lead']}</p>
    </div>
    <div class="story-stage reveal">
      <figure class="story-figure">
        <img id="storyImg" src="img/p{s0[0]}-s.webp" alt="Mustang Mach 1 — {e(s0[2])}" width="1600" height="1200" loading="lazy">
        <figcaption><span id="storyStep">01 / 06</span><strong id="storyName">{s0[2]}</strong><span id="storyText">{s0[3]}</span></figcaption>
      </figure>
      <ol class="story-steps" id="storySteps">{story}</ol>
    </div>
  </div>
</section>

<section class="work wrap" id="proiecte" aria-labelledby="workTitle">
  <div class="section-head reveal">
    <p class="eyebrow">{t['w_eyebrow']}</p>
    <h2 id="workTitle">{t['w_h']}</h2>
  </div>
  <div class="filters reveal" role="group" aria-label="{t['w_filter']}">{chips}</div>
  <div class="gallery" id="gallery">{shots}</div>
</section>

<section class="roads" id="drumuri" aria-labelledby="roadsTitle">
  <div class="wrap">
    <div class="section-head reveal">
      <p class="eyebrow">{t['r_eyebrow']}</p>
      <h2 id="roadsTitle">{t['r_h']}</h2>
      <p class="section-lead">{t['r_lead']}</p>
    </div>
    <div class="roads-grid">{roads}
    </div>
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

<section class="contact" id="contact" aria-labelledby="contactTitle">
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
</section>

<section class="trust wrap" aria-labelledby="trustTitle">
  <div class="trust-box reveal">
    <div><p class="eyebrow">{t['t_eyebrow']}</p><h2 id="trustTitle">{t['t_h']}</h2></div>
    <ul class="trust-list">{trust}</ul>
    <a class="btn btn-ghost" href="{t['privacy']}">{t['t_btn']}</a>
  </div>
</section>

</main>

<footer class="footer">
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
      <p><a href="#servicii">{t['n_serv']}</a><br><a href="#proiecte">{t['n_work']}</a><br><a href="{t['privacy']}">{t['ft_privacy']}</a><br><a href="credite.html">{t['ft_credits']}</a><br><a href="{t['other']}">{t['other_name']}</a></p>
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

<dialog class="lightbox" id="lightbox" aria-label="{t['lb_aria']}">
  <button type="button" class="lb-close" id="lbClose" aria-label="{t['lb_close']}">×</button>
  <button type="button" class="lb-nav lb-prev" id="lbPrev" aria-label="{t['lb_prev']}">‹</button>
  <figure><img id="lbImg" alt=""><figcaption id="lbCap"></figcaption></figure>
  <button type="button" class="lb-nav lb-next" id="lbNext" aria-label="{t['lb_next']}">›</button>
</dialog>

<script src="{ver("js/site.js")}" defer></script>
</body>
</html>
'''


def sub(t, title, body, extra_js='', langs=('index.html', 'en.html')):
    return (head(t, f'{title} — Saba Oldtimers', title, '', robots=False) + '</head>\n<body>\n' + nav(t, solid=True, sub=True, langs=langs)
            + f'<main id="continut" class="page"><div class="wrap">\n{body}\n</div></main>\n' + footer_small(t) + extra_js + '\n</body>\n</html>\n')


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
    return sub(t, t['pv_title'], body, '\n<script src="' + ver('js/checks.js') + '" defer></script>', langs=('confidentialitate.html', 'privacy.html'))


def credits():
    ro, de = T['ro'], T['en']
    rows = ''.join(f'<li class="info"><b><img src="img/{c[0]}-s.webp" alt="" loading="lazy"></b><span><strong>{c[1]} / {c[2]}</strong>'
                   f'<a href="{c[8]}" rel="noopener" target="_blank">{e(c[5])}, Wikimedia Commons</a> · <a href="{c[7]}" rel="noopener license" target="_blank">{c[6]}</a></span></li>'
                   for c in ROADS)
    body = f'''<p class="eyebrow">{ro['cr_title']} · {de['cr_title']}</p>
<h1>{ro['cr_h']}</h1>
<p class="lead">{ro['cr_lead']}</p>
<p class="lead" lang="en">{de['cr_lead']}</p>
<ul class="checks credits">{rows}</ul>'''
    return sub(ro, f"{ro['cr_title']} / {de['cr_title']}", body)


def notfound():
    ro, de = T['ro'], T['en']
    body = f'''<p class="eyebrow">404</p>
<h1>{ro['e404_h']}</h1>
<p class="lead">{ro['e404_t']}</p>
<p class="lead" lang="en">{de['e404_h'].replace('<em>', '').replace('</em>', '')} {de['e404_t']}</p>
<p class="hero-cta"><a class="btn btn-primary" href="index.html">{ro['e404_b']}</a> <a class="btn btn-ghost" href="en.html">{de['e404_b']}</a></p>'''
    return sub(ro, '404', body)


def write(name, content):
    assert not re.search(r'(href|src)="/[^/]', content), f'absoluter Pfad in {name}'  # GitHub Pages liegt in einem Unterordner
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        f.write(content)
    print('geschrieben:', name, len(content))


if __name__ == '__main__':
    write('index.html', index(T['ro']))
    write('en.html', index(T['en']))
    write('confidentialitate.html', privacy(T['ro']))
    write('privacy.html', privacy(T['en']))
    write('credite.html', credits())
    write('404.html', notfound())
    write('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n')
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{BASE}{u}</loc></url>\n' for u in ('', 'en.html', 'confidentialitate.html', 'privacy.html', 'credite.html')) + '</urlset>\n')
    write('.nojekyll', '')
