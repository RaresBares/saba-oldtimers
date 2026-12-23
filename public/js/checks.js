'use strict';
// Echte Prüfungen, die im Browser des Besuchers gegen diese Seite laufen.
(() => {
  const en = document.documentElement.lang === 'en';
  const L = en
    ? { pass: 'Passed', fail: 'Failed', info: 'Info',
        https: ['Encrypted connection (HTTPS)', 'The page is served over HTTPS.', 'Local preview without HTTPS. On the public address, HTTPS is mandatory.'],
        csp: ['Strict Content Security Policy', 'No inline scripts and no external sources.', 'The policy is missing.'],
        third: ['No third-party resources', 'Every file on this page comes from this website.', 'external resources loaded.'],
        cookie: ['No cookies', 'This website has set no cookie.', 'cookie(s) found.'],
        store: ['No local storage', 'The website stores nothing in your browser.', 'entries found in local storage.'],
        form: ['The form sends nothing to the website', 'The policy forbids submitting forms to a server.', 'Form submission is not blocked.'],
        note: 'These are automated checks. They do not replace a penetration test and do not mean “100% secure”.' }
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
