// Lista de upgrade-uri. Pentru unul nou: adaugă un obiect aici și piesele lui în model.json (câmpul "u").
// Câmpuri opționale: "seturi" leagă piese din mașină de o variantă, "vezi" = carcase făcute transparente cât se lucrează, "cam1" = camera pentru faza a doua, "tot" = varianta pusă de „Montează tot”.
// tip: "piese" = scoate piesele de bază și montează setul nou; "variante" = câteva modele din care alegi; "aspect" = schimbă doar materialul.
export const UPGRADES = [
  { id: 'frane', tip: 'piese', raze: true, cam: { t: [-0.75, 0.33, 1.4], az: -62, el: 14, d: 2.1 },
    ro: ['Frâne pe disc', 'Tamburii ies, discurile și etrierele intră', 'Discul stă în aer și se răcește mai repede decât tamburul închis. Pedala rămâne mai constantă la coborâri lungi și după treceri prin apă.'],
    de: ['Scheibenbremsen', 'Trommeln raus, Scheiben und Sättel rein', 'Die Scheibe liegt frei und kühlt schneller als die geschlossene Trommel. Das Pedal bleibt bei langen Abfahrten und nach Nässe gleichmässiger.'],
    en: ['Disc brakes', 'Drums off, discs and calipers on', 'A disc sits in the open air and cools faster than a closed drum, so the pedal stays more even on long descents and after water.'] },
  { id: 'servo', tip: 'piese', raze: true, cam: { t: [0.5, 0.72, 0.75], az: 38, el: 26, d: 1.9 },
    ro: ['Servofrână', 'Membrana cu vacuum preia o parte din efort', 'Folosește vacuumul motorului ca să ajute piciorul. Apeși mai ușor pentru aceeași frânare, mai ales după trecerea pe discuri.'],
    de: ['Bremskraftverstärker', 'Unterdruck nimmt dem Fuss Arbeit ab', 'Er nutzt den Unterdruck des Motors. Für dieselbe Bremswirkung braucht es weniger Pedalkraft, vor allem nach dem Umbau auf Scheiben.'],
    en: ['Brake booster', 'Vacuum takes over part of the effort', 'It uses engine vacuum to help your foot, so the same braking takes less pedal force, above all with discs.'] },
  { id: 'directie', tip: 'piese', raze: true, cam: { t: [0.25, 0.4, 1.35], az: 28, el: 8, d: 2.3 },
    ro: ['Servodirecție', 'Pompă, supapă și cilindru hidraulic', 'O pompă antrenată de curea ajută la virare. Se simte cel mai mult la parcare și la viteze mici.'],
    de: ['Servolenkung', 'Pumpe, Ventil und Hydraulikzylinder', 'Eine vom Riemen getriebene Pumpe hilft beim Lenken. Am meisten merkst du es beim Einparken und langsam Fahren.'],
    en: ['Power steering', 'Pump, valve and hydraulic cylinder', 'A belt-driven pump helps you turn the wheel. You notice it most when parking and at low speed.'] },
  { id: 'suspensie', tip: 'piese', raze: true, cam: { t: [0, 0.4, 0], az: -48, el: 10, d: 5.2 },
    ro: ['Suspensie sport', 'Arcuri, amortizoare și bare mai ferme', 'Arcuri mai scurte, amortizoare cu gaz și bare stabilizatoare mai groase. Caroseria se înclină mai puțin în viraje.'],
    de: ['Sportfahrwerk', 'Straffere Federn, Dämpfer und Stabis', 'Kürzere Federn, Gasdruckdämpfer und dickere Stabilisatoren. Die Karosserie neigt sich in Kurven weniger.'],
    en: ['Sport suspension', 'Firmer springs, dampers and bars', 'Shorter springs, gas dampers and thicker anti-roll bars, so the body leans less in corners.'] },
  { id: 'clima', tip: 'piese', raze: true, capota: true, cam: { t: [0, 0.65, 1.35], az: 32, el: 24, d: 3.4 },
    ro: ['Aer condiționat', 'Compresor, condensator și carcasa de sub bord', 'Compresorul se prinde pe motor, condensatorul în fața radiatorului, iar evaporatorul într-o carcasă sub bord, împreună cu încălzirea.'],
    de: ['Klimaanlage', 'Kompressor, Kondensator und Gehäuse unterm Armaturenbrett', 'Der Kompressor sitzt am Motor, der Kondensator vor dem Kühler und der Verdampfer mit der Heizung in einem Gehäuse unter dem Armaturenbrett.'],
    en: ['Air conditioning', 'Compressor, condenser and under-dash case', 'The compressor bolts to the engine, the condenser sits ahead of the radiator, and the evaporator shares an under-dash case with the heater.'] },
  { id: 'diferential', tip: 'variante', tot: 'lsd', raze: true, cam: { t: [0, 0.34, -1.39], az: -128, el: 24, d: 0.95 },
    vezi: ['sasiu_punte_spate', 'sasiu_grup_conic', 'sasiu_rezervor', 'sasiu_traversa_rezervor'], seturi: { original: ['sasiu_coroana_diferential'] },
    ro: ['Grup spate (diferențial)', 'Deschis, autoblocant LSD sau blocant', ''],
    en: ['Rear axle (differential)', 'Open, limited-slip or locking', ''] },
  { id: 'aprindere', tip: 'variante', tot: 'electronic', raze: true, capota: true, cam: { t: [-0.04, 0.8, 1.09], az: -34, el: 50, d: 0.72 },
    vezi: ['motor_capac_delcou'], seturi: { baza: ['motor_bobina'], magnetic: ['motor_bobina'] },
    ro: ['Aprindere (delcou)', 'Platină, magnetic sau electronic', ''],
    en: ['Ignition (distributor)', 'Points, magnetic or electronic', ''] },
  { id: 'injectie', tip: 'variante', tot: 'mono', raze: true, capota: true, cam: { t: [0, 0.8, 0.87], az: 34, el: 36, d: 1.15 },
    vezi: ['motor_filtru_aer', 'motor_element_filtru', 'motor_capac_filtru', 'motor_fluture_filtru', 'nou_baza_filtru_sport', 'nou_element_filtru_sport', 'nou_capac_filtru_sport', 'nou_fluture_filtru_sport'],
    seturi: { baza: ['motor_carburator', 'motor_pompa_benzina'] },
    ro: ['Alimentare', 'Carburator sau injecție', ''],
    en: ['Fuel system', 'Carburettor or fuel injection', ''] },
  { id: 'filtru', tip: 'piese', capota: true, cam: { t: [0, 0.85, 1.25], az: 30, el: 34, d: 1.9 },
    ro: ['Filtru de aer sport', 'Element deschis, capac din aluminiu', 'Aerul intră de jur împrejur, nu doar printr-un gât. Se aude mai tare aspirația, iar filtrul se schimbă ușor.'],
    de: ['Sportluftfilter', 'Offenes Element, Aluminiumdeckel', 'Die Luft strömt rundum ein statt nur durch einen Stutzen. Das Ansauggeräusch wird kerniger, der Filter ist schnell gewechselt.'],
    en: ['Sport air filter', 'Open element, aluminium lid', 'Air comes in all the way round instead of through one snout. The intake sounds louder and the element is quick to change.'] },
  { id: 'evacuare', tip: 'variante', raze: true, cam: { t: [0, 0.3, -0.5], az: -40, el: -12, d: 5.0 },
    ro: ['Evacuare', 'Țeavă de 2 sau 2½ inch', 'Țeava mai groasă lasă gazele să iasă mai ușor și sună mai adânc. Diferența de grosime se vede cel mai bine de dedesubt.'],
    de: ['Auspuff', 'Rohr mit 2 oder 2½ Zoll', 'Das dickere Rohr lässt die Abgase leichter raus und klingt tiefer. Den Unterschied siehst du am besten von unten.'],
    en: ['Exhaust', '2 or 2.5 inch pipe', 'The thicker pipe lets the gases out more easily and sounds deeper. The difference is clearest from below.'] },
  { id: 'jante', tip: 'variante', cam: { t: [-0.85, 0.33, 1.4], az: -70, el: 8, d: 2.6 },
    ro: ['Jante', 'Alege modelul', 'Același butuc și aceeași anvelopă, alt caracter.'],
    de: ['Felgen', 'Modell wählen', 'Gleiche Nabe, gleicher Reifen, anderer Charakter.'],
    en: ['Wheels', 'Pick a design', 'Same hub, same tyre, different character.'] },
  { id: 'lumini', tip: 'aspect', cam: { t: [0, 0.62, 2.1], az: 14, el: 5, d: 3.4 },
    ro: ['Faruri LED', 'Lumină mai albă, consum mai mic', 'Modulul LED ia locul becului clasic, în aceeași carcasă. Pe drum public are nevoie de omologare.'],
    de: ['LED-Scheinwerfer', 'Weisseres Licht, weniger Verbrauch', 'Das LED-Modul ersetzt die klassische Lampe im selben Gehäuse. Auf der Strasse braucht es eine Zulassung.'],
    en: ['LED headlamps', 'Whiter light, lower draw', 'An LED unit replaces the classic bulb in the same housing. It needs approval for road use.'] },
  { id: 'scaune', tip: 'variante', tot: 'recaro', usi: true, dir: [1, 0, 0.12], cam: { t: [0.25, 0.7, -0.2], az: 58, el: 24, d: 2.3 },
    seturi: { baza: ['scaun_sezut_st', 'scaun_sezut_dr', 'scaun_spatar_st', 'scaun_spatar_dr', 'scaun_ornament_st', 'scaun_ornament_dr'], recaro: ['recaro_st', 'recaro_dr'] },
    ro: ['Scaune față', 'Clasice sau sport Recaro', ''],
    en: ['Front seats', 'Classic or Recaro sport', ''] },
  { id: 'interior', tip: 'aspect', usi: true, cam: { t: [0.1, 0.75, -0.1], az: 78, el: 20, d: 2.7 },
    ro: ['Interior', 'Un vinil și trei nuanțe de piele', 'Vinilul e fidel epocii și se curăță ușor. Pielea e mai moale și respiră, dar cere întreținere.'],
    de: ['Innenraum', 'Ein Vinyl und drei Lederfarben', 'Vinyl passt zur Zeit und ist leicht zu reinigen. Leder ist weicher und atmet, will aber gepflegt werden.'],
    en: ['Interior', 'One vinyl and three leathers', 'Vinyl is true to the period and wipes clean. Leather is softer and breathes, but needs care.'] }
];

export const CULORI = [
  { id: 'argintiu', hex: '#d0cec7', ro: 'Argintiu cald', de: 'Warmsilber', en: 'Warm silver' },
  { id: 'piper', hex: '#6b6557', ro: 'Gri piper', de: 'Pfeffergrau', en: 'Pepper grey' },
  { id: 'verde', hex: '#1f3b2f', ro: 'Verde închis', de: 'Dunkelgrün', en: 'Deep green' },
  { id: 'bleu', hex: '#8fb0bd', ro: 'Bleu pastel', de: 'Pastellblau', en: 'Pastel blue' }
];

export const INTERIOR = [
  { id: 'vinil-rosu', hex: '#6a1620', r: 0.42, ro: 'Vinil roșu', de: 'Vinyl rot', en: 'Red vinyl' },
  { id: 'piele-coniac', hex: '#8a4b22', r: 0.62, ro: 'Piele coniac', de: 'Leder cognac', en: 'Cognac leather' },
  { id: 'piele-neagra', hex: '#222022', r: 0.6, ro: 'Piele neagră', de: 'Leder schwarz', en: 'Black leather' },
  { id: 'piele-crem', hex: '#d6c7a8', r: 0.62, ro: 'Piele crem', de: 'Leder creme', en: 'Cream leather' }
];

export const JANTE = [
  { id: 'baza', ro: 'Oțel cu capac', de: 'Stahl mit Kappe', en: 'Steel with cap' },
  { id: 'ferestre', ro: 'Oțel cu cinci ferestre', de: 'Stahl, fünf Fenster', en: 'Five-window steel' },
  { id: 'aliaj', ro: 'Aliaj, cinci spițe', de: 'Alu, fünf Speichen', en: 'Alloy, five-spoke' },
  { id: 'spite', ro: 'Spițe de sârmă', de: 'Drahtspeichen', en: 'Wire spokes' }
];

export const EVACUARE = [
  { id: 'baza', ro: 'Serie, 1¾ inch', de: 'Serie, 1¾ Zoll', en: 'Stock, 1¾ inch' },
  { id: '2in', ro: '2 inch', de: '2 Zoll', en: '2 inch' },
  { id: '2in5', ro: '2½ inch', de: '2½ Zoll', en: '2½ inch' }
];

// d = [ce face, ce câștigi, ce trebuie știut]
export const DIFERENTIAL = [
  { id: 'baza', ro: 'Clasic, deschis', en: 'Classic, open', d: {
    ro: ['Lasă roțile din spate să se învârtă cu viteze diferite în viraj, dar trimite la amândouă aceeași forță.', '', 'Dacă o roată ajunge pe gheață, noroi sau iarbă udă, ea patinează, iar cealaltă aproape nu mai împinge.'],
    en: ['It lets the rear wheels turn at different speeds in a corner, but always sends both the same force.', '', 'If one wheel sits on ice, mud or wet grass, it spins and the other one hardly pushes any more.'] } },
  { id: 'lsd', ro: 'Autoblocant (LSD)', en: 'Limited-slip (LSD)', d: {
    ro: ['Pachete de discuri de fricțiune, strânse de arcuri, frânează diferența de turație dintre cele două roți.', 'Când o roată începe să patineze, o parte din forță trece la cealaltă. Pleci mai sigur de pe loc pe ud și ieși mai curat din viraje, iar la mers liniștit aproape nu-l simți.', 'Cere ulei cu aditiv pentru discuri, iar discurile se uzează în timp și se pot înlocui.'],
    en: ['Spring-loaded friction plates hold back the speed difference between the two wheels.', 'When one wheel starts to spin, part of the force moves to the other. You pull away more surely in the wet and leave corners more cleanly, and in gentle driving you hardly notice it.', 'It needs oil with a friction additive, and the plates wear over time and can be replaced.'] } },
  { id: 'blocant', ro: 'Blocant 100%', en: 'Full locker', d: {
    ro: ['Gheare de oțel leagă rigid cele două roți când accelerezi și eliberează roata din exterior în viraj.', 'Ambele roți trag împreună, chiar dacă una este în aer. Este tracțiunea cea mai mare, bună pentru sprint sau teren greu.', 'Se aude și se simte când cuplează, mai ales în viraje strânse, iar pe carosabil alunecos spatele poate fugi mai ușor. Pentru plimbări, LSD-ul este de obicei alegerea mai plăcută.'],
    en: ['Steel dogs lock the two wheels together under power and release the outer wheel in a corner.', 'Both wheels pull together even if one is in the air. It gives the most traction, good for sprints or rough ground.', 'You hear and feel it engage, above all in tight corners, and on slippery roads the rear can step out more easily. For cruising, an LSD is usually the more pleasant choice.'] } }
];

export const APRINDERE = [
  { id: 'baza', ro: 'Clasic, cu platină', en: 'Classic points', d: {
    ro: ['Două contacte mecanice, deschise de o camă, întrerup curentul bobinei la fiecare scânteie.', '', 'Contactele se ard și se uzează, așa că jocul și avansul trebuie reglate periodic. La turații mari scânteia slăbește.'],
    en: ['Two mechanical contacts, opened by a cam, break the coil current for every spark.', '', 'The contacts burn and wear, so the gap and timing need regular adjustment. At high revs the spark gets weaker.'] } },
  { id: 'magnetic', ro: 'Magnetic', en: 'Magnetic', d: {
    ro: ['Un inel cu magneți pe ax și un senzor iau locul platinei și al condensatorului, sub același capac.', 'Nu mai există contacte care se uzează: avansul rămâne cel reglat, motorul pornește mai ușor și merge mai rotund. Din afară, delcoul arată ca înainte.', 'Bobina trebuie să se potrivească cu modulul, iar polaritatea greșită îl poate arde.'],
    en: ['A ring of magnets on the shaft and a sensor replace the points and condenser, under the same cap.', 'There are no contacts left to wear: the timing stays where it was set, the engine starts more easily and runs more smoothly. From outside the distributor looks the same.', 'The coil has to match the module, and reversed polarity can burn it out.'] } },
  { id: 'electronic', ro: 'Electronic', en: 'Electronic', d: {
    ro: ['Un rotor cu opt dinți și un captator comandă un modul electronic, care lucrează cu o bobină de energie mare.', 'Scânteia este mai puternică și rămâne constantă până la turații mari. Aprinde mai sigur amestecul la rece și în sarcină, fără reglaje periodice la contacte.', 'Se schimbă mai multe piese și se văd: modul, bobină, cablaj. Pentru o restaurare fidelă, varianta magnetică este mai discretă.'],
    en: ['An eight-tooth rotor and a pickup drive an electronic module that works with a high-energy coil.', 'The spark is stronger and stays constant up to high revs. It lights the mixture more reliably when cold and under load, with no contacts to adjust.', 'More parts change and they show: module, coil, wiring. For a faithful restoration the magnetic version is more discreet.'] } }
];

export const INJECTIE = [
  { id: 'baza', ro: 'Carburator clasic', en: 'Classic carburettor', d: {
    ro: ['Aerul aspirat de motor trage benzina prin jicloare. Simplu, fără electronică și fidel epocii.', '', 'Amestecul se schimbă cu temperatura și altitudinea. Are nevoie de șoc la rece și de reglaje, iar după o pauză lungă pornește mai greu.'],
    en: ['Air drawn in by the engine pulls fuel through the jets. Simple, no electronics and true to the period.', '', 'The mixture shifts with temperature and altitude. It needs a choke when cold and regular tuning, and starts less willingly after a long rest.'] } },
  { id: 'mono', ro: 'Injecție monopunct', en: 'Single-point injection', cam1: { t: [0.36, 0.5, -1.75], az: 128, el: 30, d: 1.5 }, d: {
    ro: ['Corpul cu injectoare se prinde în locul carburatorului, iar un calculator dozează benzina după sonda lambda.', 'Pornește la rece fără șoc, ține ralantiul stabil și răspunde curat la accelerație. Amestecul se corectează singur la munte sau pe căldură, iar consumul scade de obicei.', 'Are nevoie de pompă electrică lângă rezervor, conducte pentru presiune, sondă lambda în evacuare și o instalație electrică în stare bună.'],
    en: ['The injector body bolts on in place of the carburettor, and a computer meters the fuel using an oxygen sensor.', 'It starts cold without a choke, holds a steady idle and answers the throttle cleanly. The mixture corrects itself in the mountains or in the heat, and consumption usually drops.', 'It needs an electric pump near the tank, lines rated for pressure, an oxygen sensor in the exhaust and wiring in good order.'] } }
];

export const SCAUNE = [
  { id: 'baza', ro: 'Clasice', en: 'Classic', d: {
    ro: ['Perne late și moi, ca în epocă. Comode la plimbare și potrivite pentru o restaurare fidelă.', '', 'Nu țin corpul în viraje și nu au tetiere.'],
    en: ['Wide, soft cushions, true to the period. Comfortable for cruising and right for a faithful restoration.', '', 'They do not hold you in corners and have no headrests.'] } },
  { id: 'recaro', ro: 'Recaro, sport', en: 'Recaro sport', d: {
    ro: ['Scaune sport cu margini înalte, mijloc plisat și tetiere. Marginile iau culoarea aleasă la interior.', 'Corpul rămâne pe loc în viraje, spatele obosește mai puțin la drum lung, iar tetiera protejează gâtul la un impact din spate.', 'Au nevoie de console potrivite podelei. Forma din model este orientativă, nu un anumit model Recaro. Păstrează scaunele originale, contează la valoarea mașinii.'],
    en: ['Sport seats with tall bolsters, a pleated centre and headrests. The bolsters take the colour chosen for the interior.', 'You stay in place through corners, your back tires less on long drives, and the headrest protects your neck in a rear impact.', 'They need brackets that suit the floor. The shape in the model is a guide, not one particular Recaro model. Keep the original seats, they matter for the value of the car.'] } }
];

export const TEXT = {
  ro: { titlu: 'Oldtimerul tău, piesă cu piesă', sub: 'Apasă pe un upgrade și vezi-l montat pe mașină.', monteaza: 'Montează', scoate: 'Montat, scoate', exploda: 'Explodează', aduna: 'Asamblează', raze: 'Raze X', capota: 'Capota', tot: 'Montează tot', reset: 'De la zero', prez: 'Pornește prezentarea', stop: 'Oprește', sunet: 'Sunet', culoare: 'Vopsea', incarc: 'Se încarcă mașina', gata: 'montate din', nota: 'Model generic, pentru prezentare. Montajul real depinde de mașină și poate cere omologare.', eroare: 'Modelul 3D nu s-a putut încărca. Reîncarcă pagina.', upg: 'Upgrade-uri', desf: 'Cât de desfăcută', castigi: 'Ce câștigi:', stiut: 'De știut:' },
  de: { titlu: 'Dein Oldtimer, Stück für Stück', sub: 'Tippe auf ein Upgrade und sieh, wie es ans Auto kommt.', monteaza: 'Einbauen', scoate: 'Eingebaut, ausbauen', exploda: 'Zerlegen', aduna: 'Zusammenbauen', raze: 'Röntgen', capota: 'Haube', tot: 'Alles einbauen', reset: 'Zurücksetzen', prez: 'Präsentation starten', stop: 'Anhalten', sunet: 'Ton', culoare: 'Lack', incarc: 'Das Auto wird geladen', gata: 'eingebaut von', nota: 'Generisches Modell zur Präsentation. Der echte Umbau hängt vom Auto ab und kann eine Zulassung brauchen.', eroare: 'Das 3D-Modell konnte nicht geladen werden. Lade die Seite neu.', upg: 'Upgrades', desf: 'Wie weit zerlegt' },
  en: { titlu: 'Your classic, piece by piece', sub: 'Tap an upgrade and watch it go onto the car.', monteaza: 'Fit it', scoate: 'Fitted, remove', exploda: 'Explode', aduna: 'Assemble', raze: 'X-ray', capota: 'Bonnet', tot: 'Fit everything', reset: 'Start over', prez: 'Start the show', stop: 'Stop', sunet: 'Sound', culoare: 'Paint', incarc: 'Loading the car', gata: 'fitted of', nota: 'Generic model for presentation. The real conversion depends on the car and may need approval.', eroare: 'The 3D model could not be loaded. Reload the page.', upg: 'Upgrades', desf: 'How far apart', castigi: 'What you gain:', stiut: 'Good to know:' }
};
