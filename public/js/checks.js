'use strict';
// Echte Prüfungen, die im Browser des Besuchers gegen diese Seite laufen.
(() => {
  const de = document.documentElement.lang === 'de';
  const L = de
    ? { pass: 'Bestanden', fail: 'Nicht bestanden', info: 'Info',
        https: ['Verschlüsselte Verbindung (HTTPS)', 'Die Seite wird über HTTPS ausgeliefert.', 'Lokale Vorschau ohne HTTPS. Auf der öffentlichen Adresse ist HTTPS Pflicht.'],
        csp: ['Strenge Content-Security-Policy', 'Keine Inline-Skripte, keine fremden Quellen.', 'Die Richtlinie fehlt.'],
        third: ['Keine Ressourcen von Dritten', 'Alle Dateien dieser Seite kommen von dieser Website.', 'fremde Ressourcen geladen.'],
        cookie: ['Keine Cookies', 'Diese Website hat kein Cookie gesetzt.', 'Cookie(s) gefunden.'],
        store: ['Kein lokaler Speicher', 'Die Website legt nichts im Browser ab.', 'Einträge im lokalen Speicher gefunden.'],
        form: ['Formular sendet nichts an die Website', 'Die Richtlinie verbietet das Absenden von Formularen an einen Server.', 'Formularversand ist nicht gesperrt.'],
        note: 'Das sind automatische Prüfungen. Sie ersetzen keinen Penetrationstest und bedeuten nicht „100 % sicher“.' }
    : { pass: 'Trecut', fail: 'Picat', info: 'Info',
        https: ['Conexiune criptată (HTTPS)', 'Pagina este servită prin HTTPS.', 'Previzualizare locală, fără HTTPS. Pe adresa publică, HTTPS este obligatoriu.'],
        csp: ['Politică de conținut (CSP) strictă', 'Fără scripturi inline și fără surse externe.', 'Politica lipsește.'],
        third: ['Fără resurse de la terți', 'Toate fișierele paginii vin de pe acest site.', 'resurse externe încărcate.'],
        cookie: ['Fără cookie-uri', 'Acest site nu a setat niciun cookie.', 'cookie-uri găsite.'],
        store: ['Fără stocare locală', 'Site-ul nu salvează nimic în browser.', 'intrări găsite în stocarea locală.'],
        form: ['Formularul nu trimite nimic către site', 'Politica interzice trimiterea formularelor către un server.', 'Trimiterea formularelor nu este blocată.'],
        note: 'Acestea sunt verificări automate. Nu înlocuiesc un test de penetrare și nu înseamnă „100% sigur”.' };
  const rows = [];
  const add = (state, title, detail) => rows.push({ state, title, detail });
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const csp = (document.querySelector('meta[http-equiv="Content-Security-Policy"]') || {}).content || '';

  add(location.protocol === 'https:' ? 'pass' : (local ? 'info' : 'fail'), L.https[0], location.protocol === 'https:' ? L.https[1] : L.https[2]);
  add(/default-src 'none'/.test(csp) && !/unsafe-(inline|eval)/.test(csp) ? 'pass' : 'fail', L.csp[0], csp ? L.csp[1] : L.csp[2]);
  add(/form-action 'none'/.test(csp) ? 'pass' : 'fail', L.form[0], /form-action 'none'/.test(csp) ? L.form[1] : L.form[2]);
  const third = performance.getEntriesByType('resource').filter((e) => new URL(e.name).origin !== location.origin);
  add(third.length ? 'fail' : 'pass', L.third[0], third.length ? `${third.length} ${L.third[2]}` : L.third[1]);
  const cookies = document.cookie.split(';').filter((c) => c.trim());
  add(cookies.length ? 'info' : 'pass', L.cookie[0], cookies.length ? `${cookies.length} ${L.cookie[2]}` : L.cookie[1]);
  let stored = 0; try { stored = localStorage.length + sessionStorage.length; } catch { /* Speicher gesperrt */ }
  add(stored ? 'info' : 'pass', L.store[0], stored ? `${stored} ${L.store[2]}` : L.store[1]);
  add('info', '', L.note);

  document.getElementById('checks').replaceChildren(...rows.map((r) => {
    const li = document.createElement('li'); li.className = r.state;
    const b = document.createElement('b'); b.textContent = L[r.state];
    const s = document.createElement('span');
    if (r.title) { const t = document.createElement('strong'); t.textContent = r.title; s.append(t); }
    s.append(document.createTextNode(r.detail));
    li.append(b, s);
    return li;
  }));
})();
