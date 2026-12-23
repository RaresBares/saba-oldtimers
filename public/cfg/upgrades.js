// Lista de upgrade-uri. Pentru unul nou: adaugă un obiect aici și piesele lui în model.json (câmpul "u").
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

export const TEXT = {
  ro: { titlu: 'Oldtimerul tău, piesă cu piesă', sub: 'Apasă pe un upgrade și vezi-l montat pe mașină.', monteaza: 'Montează', scoate: 'Montat, scoate', exploda: 'Explodează', aduna: 'Asamblează', raze: 'Raze X', capota: 'Capota', tot: 'Montează tot', reset: 'De la zero', prez: 'Pornește prezentarea', stop: 'Oprește', sunet: 'Sunet', culoare: 'Vopsea', incarc: 'Se încarcă mașina', gata: 'montate din', nota: 'Model generic, pentru prezentare. Montajul real depinde de mașină și poate cere omologare.', eroare: 'Modelul 3D nu s-a putut încărca. Reîncarcă pagina.', upg: 'Upgrade-uri', desf: 'Cât de desfăcută' },
  de: { titlu: 'Dein Oldtimer, Stück für Stück', sub: 'Tippe auf ein Upgrade und sieh, wie es ans Auto kommt.', monteaza: 'Einbauen', scoate: 'Eingebaut, ausbauen', exploda: 'Zerlegen', aduna: 'Zusammenbauen', raze: 'Röntgen', capota: 'Haube', tot: 'Alles einbauen', reset: 'Zurücksetzen', prez: 'Präsentation starten', stop: 'Anhalten', sunet: 'Ton', culoare: 'Lack', incarc: 'Das Auto wird geladen', gata: 'eingebaut von', nota: 'Generisches Modell zur Präsentation. Der echte Umbau hängt vom Auto ab und kann eine Zulassung brauchen.', eroare: 'Das 3D-Modell konnte nicht geladen werden. Lade die Seite neu.', upg: 'Upgrades', desf: 'Wie weit zerlegt' },
  en: { titlu: 'Your classic, piece by piece', sub: 'Tap an upgrade and watch it go onto the car.', monteaza: 'Fit it', scoate: 'Fitted, remove', exploda: 'Explode', aduna: 'Assemble', raze: 'X-ray', capota: 'Bonnet', tot: 'Fit everything', reset: 'Start over', prez: 'Start the show', stop: 'Stop', sunet: 'Sound', culoare: 'Paint', incarc: 'Loading the car', gata: 'fitted of', nota: 'Generic model for presentation. The real conversion depends on the car and may need approval.', eroare: 'The 3D model could not be loaded. Reload the page.', upg: 'Upgrades', desf: 'How far apart' }
};
