#!/usr/bin/env python3
"""Erzeugt die statische Saba-Oldtimers-Website (RO + DE) in ../public.

Aufruf:  python3 tools/build.py
Texte stehen unten in T (ro/de). Nach Änderungen neu ausführen und die erzeugten HTML-Dateien committen.
"""
import html, os, re

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
TEL, TEL_SHOW, MAIL = '+40771702956', '0771 702 956', 'sabaoldtimers@gmail.com'
FB, IG = 'https://www.facebook.com/ROSAUTO/', 'https://www.instagram.com/saba_oldtimers'
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; "
       "font-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'none'")

# ───────────────────────── Texte ─────────────────────────
T = {
 'ro': dict(
  lang='ro', home='index.html', other='de.html', other_label='DE', other_name='Deutsch', privacy='confidentialitate.html',
  title='Saba Oldtimers — Restaurări auto de epocă, Fălticeni',
  desc='Atelier de restaurare pentru automobile clasice în Fălticeni, Suceava: sablare, caroserie, vopsitorie, tapițerie și mecanică. Redăm viață legendelor.',
  skip='Sari la conținut', menu='Meniu', nav_aria='Navigare principală',
  n_serv='Servicii', n_mach='Mach 1', n_work='Proiecte', n_roads='Drumuri', n_comm='Comunitate', n_contact='Contact',
  hero_alt='Ford Mustang negru restaurat, în atelierul Saba Oldtimers',
  hero_eyebrow='Atelier de restaurare · Fălticeni, Suceava', hero_h='Redăm viață <em>legendelor.</em>',
  hero_lead='Sablare, caroserie, vopsitorie, tapițerie și mecanică pentru automobile clasice — sub același acoperiș, cu fiecare etapă la vedere.',
  cta_quote='Cere o evaluare', cta_call='Sună acum', strip_aria='Pe scurt',
  s1='Sub un singur acoperiș', s1b='de la sablare la tapițerie', s2='Română · Deutsch · English', s2b='vorbim limba dumneavoastră',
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
 'de': dict(
  lang='de', home='de.html', other='index.html', other_label='RO', other_name='Română', privacy='datenschutz.html',
  title='Saba Oldtimers — Oldtimer-Restaurierung in Fălticeni, Rumänien',
  desc='Restaurierungswerkstatt für klassische Automobile in Fălticeni, Rumänien: Sandstrahlen, Karosserie, Lackierung, Polsterei und Mechanik. Wir erwecken Legenden zu neuem Leben.',
  skip='Zum Inhalt springen', menu='Menü', nav_aria='Hauptnavigation',
  n_serv='Leistungen', n_mach='Mach 1', n_work='Projekte', n_roads='Straßen', n_comm='Community', n_contact='Kontakt',
  hero_alt='Restaurierter schwarzer Ford Mustang in der Werkstatt von Saba Oldtimers',
  hero_eyebrow='Restaurierungswerkstatt · Fălticeni, Rumänien', hero_h='Wir erwecken Legenden <em>zu neuem Leben.</em>',
  hero_lead='Sandstrahlen, Karosserie, Lackierung, Polsterei und Mechanik für klassische Automobile — unter einem Dach, jeder Arbeitsschritt nachvollziehbar.',
  cta_quote='Einschätzung anfragen', cta_call='Jetzt anrufen', strip_aria='Auf einen Blick',
  s1='Alles unter einem Dach', s1b='vom Sandstrahlen bis zur Polsterei', s2='Română · Deutsch · English', s2b='wir sprechen Ihre Sprache',
  s3='Amerikanische Klassiker', s3b='Mustang, Mach 1, F-Serie',
  marquee=['Sandstrahlen', 'Karosserie', 'Lackierung', 'Polsterei', 'Mechanik', '3D-konstruierte Teile'],
  p_eyebrow='Wir kommen Ihnen entgegen', p_h='Das Auto gehört Ihnen. <em>Den Weg gehen wir gemeinsam.</em>',
  p1='Direkt mit der Werkstatt sprechen', p1t='Keine Hotline, keine endlosen Formulare. Ein Anruf oder eine Nachricht, und Sie erfahren von den Leuten, die am Auto arbeiten, was möglich ist.',
  p2='Einschätzung anhand weniger Fotos', p2t='Sie beschreiben uns das Auto und Ihre Wünsche. Wir melden uns mit ersten Eindrücken und vereinbaren einen Werkstattbesuch, wann es Ihnen passt.',
  p3='Jeder Schritt sichtbar', p3t='Wir veröffentlichen Fotos aus der Werkstatt, während die Arbeit vorangeht: von der gestrahlten Karosserie bis zur letzten Naht.',
  sv_eyebrow='Leistungen', sv_h='Alles, was ein Klassiker braucht, <em>an einem Ort.</em>',
  services=[
   ('112', 'Bis aufs blanke Metall gestrahlte Mustang-Karosserie', 'Sandstrahlen', 'Wir entfernen Rost und alte Schichten bis aufs blanke Metall. Erst dann zeigt sich der wahre Zustand der Karosserie.'),
   ('109', 'Mustang-Fastback-Karosserie in Arbeit', 'Karosserie und Blecharbeiten', 'Böden, Kotflügel, Schweller und Bleche werden instand gesetzt oder ersetzt und nach Originalmaß ausgerichtet.'),
   ('010', 'Frisch rot lackierte Karosserieteile', 'Lackierung in der Kabine', 'Grundierung, Basislack und Klarlack in eigener Lackierkabine, auf der Karosserie und auf jedem Teil einzeln.'),
   ('172', 'Zweifarbig neu bezogene Sitzbänke', 'Polsterei und Innenraum', 'Sitze, Türverkleidungen, Teppiche und Himmel im Stil der Epoche, mit genähten und geprägten Details.'),
   ('139', 'Überholter V8-Motor', 'Mechanik und Motor', 'Motoren, Getriebe, Bremsen und Fahrwerke werden überholt und in einen Motorraum gesetzt, der so sauber ist wie das Äußere.'),
   ('067', '3D-Modell eines Karosserieteils', '3D-konstruierte Teile', 'Wenn ein Teil nicht mehr zu bekommen ist, vermessen wir es, konstruieren es am Rechner und bauen es nach.')],
  st_eyebrow='Gerade in der Werkstatt', st_h='Ford Mustang Mach 1, 1969 — <em>vom Metall zur Farbe.</em>',
  st_lead='Drei Mach 1 stehen derzeit in unserer Restaurierungslinie. Die Fotos zeigen den Weg einer Karosserie durch die Werkstatt, Schritt für Schritt.',
  story=[('132', 'Ankunft', 'So kommt er an', 'Müder Lack, Bleche aus drei Epochen und viele Unbekannte darunter.'),
         ('111', 'Strahlen', 'Sandstrahlen', 'Die Karosserie liegt blank. Nichts bleibt verborgen.'),
         ('109', 'Karosserie', 'Karosserie', 'Das Blech wird instand gesetzt, die Flächen gerichtet und vorbereitet.'),
         ('096', 'Grundierung', 'Grundierung', 'Die Grundierung ebnet die Karosserie und schützt sie.'),
         ('008', 'Kabine', 'In der Kabine', 'Die Karosserie steht abgeklebt in der Lackierkabine, bereit für die Farbe.'),
         ('021', 'Farbe', 'Farbe', 'Das endgültige Rot, frisch aufgetragen. Es folgen Politur und Montage.')],
  w_eyebrow='Projekte', w_h='Autos, die <em>durch unsere Hände gegangen sind.</em>', w_filter='Projekte filtern',
  f_all='Alle', f_aramiu='Mustang Coupé kupfer', f_negru='Mustang Coupé schwarz', f_mach1='Mach 1 · 1969', f_f100='Ford Pick-up', f_detalii='Details',
  r_eyebrow='Nach der Restaurierung', r_h='Restauriert in Fălticeni. <em>Gemacht für Rumäniens Straßen.</em>',
  r_lead='Ein Klassiker gehört nicht unter die Plane. Vom Werkstatttor führt der Weg zu Schlössern, über die Berge und wieder nach Hause.',
  r_photo='Foto', r_crop='zugeschnitten',
  pr_eyebrow='So arbeiten wir', pr_h='Acht Schritte, <em>keine Überraschungen.</em>', pr_lead='Sie wissen von Anfang an, was mit Ihrem Auto geschieht und in welcher Reihenfolge.',
  steps=[('Anfrage', 'Sie schreiben oder rufen an und erzählen uns vom Auto.'), ('Begutachtung', 'Wir sehen uns das Auto an und klären, was es wirklich braucht.'),
         ('Kostenvoranschlag', 'Sie erhalten die vorgeschlagenen Arbeiten in Etappen, bevor wir beginnen.'), ('Zerlegen und Strahlen', 'Das Auto wird zerlegt, die Karosserie blank gestrahlt.'),
         ('Karosserie', 'Wir setzen das Blech instand und richten jedes Teil aus.'), ('Lackierung', 'Grundierung, Farbe und Klarlack in der Kabine.'),
         ('Montage und Polsterei', 'Mechanik, Innenraum und Chrom kehren an ihren Platz zurück.'), ('Probefahrt und Übergabe', 'Wir prüfen alles und übergeben Ihnen die Schlüssel.')],
  c_eyebrow='Community', c_h='Die Werkstatt, <em>Tag für Tag, auf Facebook.</em>',
  c_lead='Dort erscheinen die ersten Fotos von jedem Auto, das die Werkstatt betritt oder verlässt. Folgen Sie uns und schreiben Sie uns jederzeit.',
  c_follow='Auf Facebook folgen', c_ig='Instagram', c_from='Von unserer Seite (übersetzt)',
  posts=[('Dezember 2026', 'Heute verabschieden wir uns von einem besonderen Mustang! Der Ford Mustang Coupé 1967 Deluxe in seinem wunderschönen Blau hat heute unsere Werkstatt verlassen und ist auf dem Weg zu seinem Besitzer.'),
         ('Dezember 2026', 'Nächste Woche kommt ein weiterer Mustang vom Sandstrahlen: ein Coupé von 1969 mit dem legendären 351er V8. Es folgt die Instandsetzung der Karosserie.')],
  ct_eyebrow='Kontakt', ct_h='Erzählen Sie uns <em>von Ihrem Auto.</em>',
  ct_lead='Am schnellsten erreichen Sie uns telefonisch. Wenn Sie lieber schreiben, füllen Sie das Formular aus: Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht.',
  l_phone='Telefon', l_mail='E-Mail', l_shop='Werkstatt', l_lang='Sprachen', l_follow='Folgen', l_map='In Karten öffnen →', county='Kreis Suceava, Rumänien',
  fm_h='Einschätzung anfragen', fm_name='Name', fm_car='Fahrzeug', fm_car_ph='z. B. Ford Mustang Coupé 1967', fm_want='Was Sie wünschen', fm_msg='Details (optional)',
  fm_msg_ph='Zustand des Autos, bereits erledigte Arbeiten, Ihr Ziel…',
  fm_opts=['Komplettrestaurierung', 'Sandstrahlen', 'Karosserie', 'Lackierung', 'Polsterei', 'Mechanik', 'Sonstiges'],
  fm_send='E-Mail vorbereiten', fm_subject='Anfrage Einschätzung',
  fm_ok='Ihr E-Mail-Programm wurde mit der vorbereiteten Nachricht geöffnet. Falls nichts passiert ist, schreiben Sie an sabaoldtimers@gmail.com oder rufen Sie +40 771 702 956 an.',
  fm_hint='Das Formular sendet nichts an die Website: Die Nachricht geht aus Ihrem eigenen E-Mail-Postfach hinaus.',
  t_eyebrow='Datenschutz und Sicherheit', t_h='Eine Website, die <em>Sie nicht verfolgt.</em>',
  trust=['Keine Cookies, keine Werbung, keine Analysewerkzeuge.', 'Keine Dateien von Dritten: Schriften, Bilder und Skripte kommen von dieser Website.',
         'Die Website erhebt und speichert keine Daten: Ihre Anfrage geht aus Ihrem E-Mail-Postfach hinaus.', 'Strenge Content-Security-Policy (CSP), auf der folgenden Seite überprüfbar.'],
  t_btn='Prüfungen ansehen',
  ft_tag='Respekt vor der Geschichte.', ft_site='Website', ft_firm='Firmendaten', ft_privacy='Datenschutz und Sicherheit', ft_credits='Bildnachweise',
  ft_anpc='ANPC — alternative Streitbeilegung (Rumänien)', ft_copy='Fotos aus unserer Werkstatt. Die drei Bilder von Schlössern und Straßen: Wikimedia Commons, siehe Bildnachweise.',
  fab='Werkstatt anrufen', lb_aria='Vergrößertes Foto', lb_close='Schließen', lb_prev='Vorheriges Foto', lb_next='Nächstes Foto',
  pv_title='Datenschutz und Sicherheit', pv_h='Ihre <em>Daten</em>',
  pv_lead='Kurz gesagt: Diese Website erhebt nichts. Es gibt keine Konten, keine Cookies, keine Werbung und keine Analysewerkzeuge.',
  pv_checks_h='Prüfungen in Echtzeit', pv_checks_lead='Die folgenden Tests laufen jetzt in Ihrem Browser gegen diese Seite.',
  pv_body='''<h2>Verantwortlich für die Website</h2>
  <p>SABA OLDTIMERS EXPERT S.R.L., rumänische Steuernummer (CUI) 47329728, Werkstatt: Strada Țarancuței nr. 19, 725200 Fălticeni, Kreis Suceava, Rumänien. Kontakt: <a href="mailto:%(mail)s">%(mail)s</a>, <a href="tel:%(tel)s">+40 771 702 956</a>.</p>
  <h2>Welche Daten uns erreichen</h2>
  <ul><li><strong>Das Anfrageformular</strong> sendet nichts an die Website. Es bereitet eine E-Mail in Ihrem Programm vor; die Daten erreichen uns nur, wenn Sie diese E-Mail absenden. Wir verwenden sie, um Ihnen zu antworten.</li>
  <li><strong>Telefonnummer und E-Mail-Adresse</strong>, die Sie uns nennen, verwenden wir ausschließlich für das Gespräch über Ihr Fahrzeug.</li></ul>
  <h2>Hosting</h2>
  <p>Die Website liegt bei GitHub Pages. Wie jeder Hoster verarbeitet GitHub technisch die IP-Adresse der Besucher in Server-Logdateien. Näheres steht in der Datenschutzerklärung von GitHub.</p>
  <h2>Cookies und Dritte</h2>
  <p>Die Website setzt keine Cookies und lädt nichts von Dritten, deshalb gibt es kein Einwilligungsbanner. Links zu Facebook, Instagram und Karten öffnen sich erst, wenn Sie darauf klicken; dort gelten die Regeln dieser Dienste.</p>
  <h2>Ihre Rechte</h2>
  <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Widerspruch für die Daten, die Sie uns geschickt haben. Schreiben Sie uns an die obige Adresse. Beschwerden nimmt die rumänische Aufsichtsbehörde ANSPDCP entgegen (<a href="https://www.dataprotection.ro/" rel="noopener" target="_blank">dataprotection.ro</a>).</p>
  <h2>Hinweis</h2>
  <p>Dieser Text ist ein Ausgangspunkt und sollte vor der Veröffentlichung juristisch geprüft werden, auch im Hinblick auf eine Anbieterkennzeichnung.</p>''',
  cr_title='Bildnachweise', cr_h='Bild<em>nachweise</em>',
  cr_lead='Die Werkstattfotos gehören Saba Oldtimers. Die folgenden drei Bilder stammen von Wikimedia Commons und werden unter den genannten Lizenzen verwendet; sie wurden verkleinert und zugeschnitten.',
  e404_h='Dieser Weg <em>führt nirgendwohin.</em>', e404_t='Die gesuchte Seite gibt es nicht oder sie wurde verschoben.', e404_b='Zur Startseite',
 ),
}

# Galerie: (Bild, Kategorie, RO, DE, Form)
SHOTS = [
 ('148', 'aramiu', 'Mustang Coupé arămiu — față, capotă ridicată', 'Mustang Coupé kupfer — Front, Haube offen', 'wide'),
 ('032', 'negru', 'Mustang Coupé negru — în atelier', 'Mustang Coupé schwarz — in der Werkstatt', ''),
 ('058', 'aramiu', 'Bord și volan refăcute', 'Armaturenbrett und Lenkrad, neu aufgebaut', 'tall'),
 ('021', 'mach1', 'Mach 1 — culoarea finală, în cabină', 'Mach 1 — Endlack in der Kabine', ''),
 ('137', 'aramiu', 'Mustang Coupé arămiu — profil', 'Mustang Coupé kupfer — Profil', ''),
 ('040', 'negru', 'Mustang Coupé negru — trei sferturi spate', 'Mustang Coupé schwarz — Heck schräg', 'wide'),
 ('139', 'aramiu', 'Motor V8 recondiționat', 'Überholter V8-Motor', ''),
 ('166', 'f100', 'Ford pick-up — la sosirea în atelier', 'Ford Pick-up — bei der Ankunft', 'tall'),
 ('132', 'mach1', 'Mach 1 — înainte de restaurare', 'Mach 1 — vor der Restaurierung', ''),
 ('144', 'aramiu', 'Interior în două tonuri', 'Zweifarbiger Innenraum', ''),
 ('111', 'mach1', 'Mach 1 — caroserie sablată', 'Mach 1 — gestrahlte Karosserie', ''),
 ('038', 'negru', 'Interior negru cu paspoal roșu', 'Schwarzer Innenraum mit rotem Keder', ''),
 ('020', 'mach1', 'Mach 1 — compartiment motor vopsit', 'Mach 1 — lackierter Motorraum', 'wide'),
 ('174', 'detalii', 'Tapițerie embosată', 'Geprägtes Polster', ''),
 ('164', 'f100', 'Ford pick-up — patina anilor', 'Ford Pick-up — Patina der Jahre', ''),
 ('109', 'mach1', 'Mach 1 — caroserie în lucru', 'Mach 1 — Karosserie in Arbeit', ''),
 ('145', 'aramiu', 'Mustang Coupé arămiu — spate', 'Mustang Coupé kupfer — Heck', ''),
 ('041', 'negru', 'Mustang Coupé negru — spate', 'Mustang Coupé schwarz — Heck', ''),
 ('031', 'negru', 'Compartiment motor', 'Motorraum', ''),
 ('000', 'detalii', 'Podea și evacuare refăcute', 'Unterboden und Auspuff, neu aufgebaut', ''),
 ('096', 'mach1', 'Mach 1 — în grund', 'Mach 1 — grundiert', ''),
 ('008', 'mach1', 'Mach 1 — în cabina de vopsit', 'Mach 1 — in der Lackierkabine', ''),
 ('010', 'mach1', 'Elemente vopsite separat', 'Einzeln lackierte Teile', ''),
 ('135', 'mach1', 'Mach 1 — la sosire', 'Mach 1 — bei der Ankunft', ''),
 ('138', 'aramiu', 'Mustang Coupé arămiu', 'Mustang Coupé kupfer', ''),
 ('146', 'aramiu', 'Mustang Coupé arămiu — trei sferturi față', 'Mustang Coupé kupfer — Front schräg', ''),
 ('142', 'aramiu', 'Mustang Coupé arămiu — spate', 'Mustang Coupé kupfer — Heckansicht', ''),
 ('055', 'aramiu', 'Banchetă spate retapițată', 'Neu bezogene Rückbank', 'tall'),
 ('036', 'negru', 'Mustang Coupé negru — profil', 'Mustang Coupé schwarz — Profil', ''),
 ('035', 'negru', 'Jante și anvelope de epocă', 'Zeitgenössische Felgen und Reifen', ''),
 ('044', 'negru', 'Mustang Coupé negru — față', 'Mustang Coupé schwarz — Front', ''),
 ('165', 'f100', 'Ford pick-up — cabină', 'Ford Pick-up — Kabine', ''),
 ('160', 'f100', 'Ford pick-up — detaliu', 'Ford Pick-up — Detail', ''),
 ('157', 'f100', 'Ford pick-up — șasiu', 'Ford Pick-up — Rahmen', ''),
 ('003', 'detalii', 'Punte spate și evacuare', 'Hinterachse und Auspuff', ''),
 ('172', 'detalii', 'Scaune retapițate', 'Neu bezogene Sitze', ''),
 ('178', 'detalii', 'Bloc motor V8', 'V8-Motorblock', 'tall'),
 ('078', 'detalii', 'Panouri noi de caroserie', 'Neue Karosseriebleche', ''),
 ('026', 'detalii', 'Tester de epocă pentru aprindere', 'Historischer Zündungstester', 'tall'),
]

# Fremdbilder: (Datei, RO-Titel, DE-Titel, RO-Ort, DE-Ort, Autor, Lizenz, Lizenz-URL, Quelle)
BYSA4, BYSA3 = 'https://creativecommons.org/licenses/by-sa/4.0', 'https://creativecommons.org/licenses/by-sa/3.0'
C = 'https://commons.wikimedia.org/wiki/File:'
ROADS = [
 ('loc-peles', 'Castelul Peleș', 'Schloss Peleș', 'Sinaia, Prahova', 'Sinaia, Rumänien', 'Myrabella', 'CC BY-SA 3.0', BYSA3, C + '01_Chateau_Peles.jpg'),
 ('loc-corvin', 'Castelul Corvinilor', 'Burg Hunedoara', 'Hunedoara', 'Hunedoara, Rumänien', 'Pudelek', 'CC BY-SA 4.0', BYSA4, C + 'Hunedoara_Castle_(Vajdahunyadi_v%C3%A1r)_by_Pudelek.jpg'),
 ('loc-drum', 'Transfăgărășan', 'Transfăgărășan', 'Munții Făgăraș', 'Făgăraș-Gebirge', 'rob Stoeltje', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', C + 'Curing_road_trough_the_valley_(15235142965).jpg'),
]
e = html.escape


def head(t, title, desc, page, robots=False, alt=None):
    alts = ''.join(f'\n<link rel="alternate" hreflang="{l}" href="{h}">' for l, h in (alt or {}).items())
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
<link rel="stylesheet" href="css/site.css">
'''


def nav(t, solid=False, sub=False):
    p = t['home'] if sub else ''
    return f'''<a class="skip" href="#continut">{t['skip']}</a>
<header class="nav{' is-solid' if solid else ''}" id="nav">
  <a class="brand" href="{t['home']}" aria-label="Saba Oldtimers"><span class="brand-mark">Saba</span><span class="brand-sub">Oldtimers</span></a>
  <button class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="navLinks" aria-label="{t['menu']}"><span></span><span></span></button>
  <nav class="nav-links" id="navLinks" aria-label="{t['nav_aria']}">
    <a href="{p}#servicii">{t['n_serv']}</a>
    <a href="{p}#proiecte">{t['n_work']}</a>
    <a href="{p}#drumuri">{t['n_roads']}</a>
    <a href="{p}#comunitate">{t['n_comm']}</a>
    <a href="{p}#contact">{t['n_contact']}</a>
    <a href="{t['other']}" class="nav-account" lang="{'de' if t['lang'] == 'ro' else 'ro'}" hreflang="{'de' if t['lang'] == 'ro' else 'ro'}" title="{t['other_name']}">{t['other_label']}</a>
    <a href="tel:{TEL}" class="nav-phone">{TEL_SHOW}</a>
  </nav>
</header>
'''


def footer_small(t):
    return f'''<footer class="footer">
  <p class="wrap footer-copy">© <span id="year">2026</span> Saba Oldtimers · SABA OLDTIMERS EXPERT S.R.L. · <a href="{t['home']}">Saba Oldtimers</a> · <a href="{t['privacy']}">{t['ft_privacy']}</a> · <a href="credite.html">{t['ft_credits']}</a> · <a href="tel:{TEL}">+40 771 702 956</a></p>
</footer>
<script src="js/site.js" defer></script>'''


def credit(t, c):
    return (f'<small>{t["r_photo"]}: <a href="{c[8]}" rel="noopener" target="_blank">{e(c[5])}</a>, '
            f'<a href="{c[7]}" rel="noopener license" target="_blank">{c[6]}</a>, {t["r_crop"]}</small>')


def index(t):
    L = 1 if t['lang'] == 'ro' else 2
    ld = ('{"@context":"https://schema.org","@type":"AutoRepair","name":"Saba Oldtimers","legalName":"SABA OLDTIMERS EXPERT S.R.L.",'
          f'"telephone":"{TEL}","email":"{MAIL}","address":{{"@type":"PostalAddress","streetAddress":"Strada Țarancuței nr. 19",'
          '"addressLocality":"Fălticeni","addressRegion":"Suceava","postalCode":"725200","addressCountry":"RO"},'
          f'"knowsLanguage":["ro","de","en"],"sameAs":["{FB}","{IG}"]}}')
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
    alt = {'ro': 'index.html', 'de': 'de.html', 'x-default': 'index.html'}
    return head(t, t['title'], t['desc'], t['home'], alt=alt) + f'''<meta property="og:title" content="Saba Oldtimers">
<meta property="og:description" content="{e(t['desc'])}">
<meta property="og:type" content="website">
<meta property="og:image" content="img/p032-l.webp">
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
        <div><dt>{t['l_lang']}</dt><dd>Română · Deutsch · English</dd></div>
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

<script src="js/site.js" defer></script>
</body>
</html>
'''


def sub(t, title, body, extra_js=''):
    return (head(t, f'{title} — Saba Oldtimers', title, '', robots=False) + '</head>\n<body>\n' + nav(t, solid=True, sub=True)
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
    return sub(t, t['pv_title'], body, '\n<script src="js/checks.js" defer></script>')


def credits():
    ro, de = T['ro'], T['de']
    rows = ''.join(f'<li class="info"><b><img src="img/{c[0]}-s.webp" alt="" loading="lazy"></b><span><strong>{c[1]} / {c[2]}</strong>'
                   f'<a href="{c[8]}" rel="noopener" target="_blank">{e(c[5])}, Wikimedia Commons</a> · <a href="{c[7]}" rel="noopener license" target="_blank">{c[6]}</a></span></li>'
                   for c in ROADS)
    body = f'''<p class="eyebrow">{ro['cr_title']} · {de['cr_title']}</p>
<h1>{ro['cr_h']}</h1>
<p class="lead">{ro['cr_lead']}</p>
<p class="lead" lang="de">{de['cr_lead']}</p>
<ul class="checks credits">{rows}</ul>'''
    return sub(ro, f"{ro['cr_title']} / {de['cr_title']}", body)


def notfound():
    ro, de = T['ro'], T['de']
    body = f'''<p class="eyebrow">404</p>
<h1>{ro['e404_h']}</h1>
<p class="lead">{ro['e404_t']}</p>
<p class="lead" lang="de">{de['e404_h'].replace('<em>', '').replace('</em>', '')} {de['e404_t']}</p>
<p class="hero-cta"><a class="btn btn-primary" href="index.html">{ro['e404_b']}</a> <a class="btn btn-ghost" href="de.html">{de['e404_b']}</a></p>'''
    return sub(ro, '404', body)


def write(name, content):
    assert not re.search(r'(href|src)="/', content), f'absoluter Pfad in {name}'  # GitHub Pages liegt in einem Unterordner
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        f.write(content)
    print('geschrieben:', name, len(content))


if __name__ == '__main__':
    write('index.html', index(T['ro']))
    write('de.html', index(T['de']))
    write('confidentialitate.html', privacy(T['ro']))
    write('datenschutz.html', privacy(T['de']))
    write('credite.html', credits())
    write('404.html', notfound())
    write('robots.txt', 'User-agent: *\nAllow: /\n')
    write('.nojekyll', '')
