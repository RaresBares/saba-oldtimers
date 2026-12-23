# Saba Oldtimers — statische Website (RO + EN)

Zusammengeführte Website der Werkstatt Saba Oldtimers (Fălticeni, Rumänien). Rein statisch: kein Server,
keine Datenbank, keine Abhängigkeiten. Veröffentlichung über GitHub Pages per GitHub Actions.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `public/` | Die fertige Website. Dieser Ordner wird veröffentlicht. |
| `public/index.html`, `public/en.html` | Startseite rumänisch und englisch |
| `public/confidentialitate.html`, `public/privacy.html` | Datenschutz und Sicherheitsprüfungen |
| `public/credite.html` | Bildnachweise |
| `public/img/` | Werkstattfotos von der Facebook-Seite (`p*.webp`) und drei Fotos von Wikimedia Commons (`loc-*.webp`) |
| `tools/build.py` | Erzeugt alle HTML-Seiten aus den Texten (rumänisch und englisch) |
| `.github/workflows/pages.yml` | Veröffentlicht `public/` bei jedem Push auf `main` |

## Lokal ansehen

```bash
python3 -m http.server 4180 --directory public
```

## Texte ändern

Alle Texte stehen in `tools/build.py` im Wörterbuch `T` (`ro` und `en`). Danach:

```bash
python3 tools/build.py
```

Die HTML-Dateien in `public/` nicht von Hand ändern: Der Workflow erzeugt sie bei jedem Push neu.

## Veröffentlichen auf GitHub Pages

1. Diesen Ordner (`web/`) als eigenes Repository zu GitHub hochladen, Branch `main`.
2. Im Repository unter Settings → Pages bei „Source“ den Eintrag „GitHub Actions“ wählen.
3. Jeder Push auf `main` veröffentlicht die Seite. Die Adresse steht danach im Actions-Lauf.

Alle Pfade sind relativ, die Seite funktioniert deshalb auch unter `https://<name>.github.io/<repo>/`.
Für eine eigene Domain: Settings → Pages → Custom domain, und „Enforce HTTPS“ aktivieren.

## Was eine statische Seite nicht kann

- **Keine Benutzerkonten und kein Kundenportal.** Dafür braucht es einen Server. Die Server-Variante mit
  Konten liegt weiterhin im Nachbarordner `site/`.
- **Das Formular sendet nichts.** Es öffnet das E-Mail-Programm des Besuchers mit der fertigen Nachricht.
  Wer kein E-Mail-Programm eingerichtet hat, sieht Telefonnummer und Adresse als Ausweg.
- **Sicherheits-Header** wie HSTS oder `frame-ancestors` setzt GitHub Pages, nicht die Seite. Die
  Content-Security-Policy steht als Meta-Tag in jeder Seite.

## Aus der früheren Community-Seite (`~/Desktop/saba-oldtimers`) übernommen

Übernommen: das Laufband und der Facebook-/Community-Abschnitt.
Nicht übernommen, weil dort als Platzhalter oder erfunden gekennzeichnet: „Seit 1987“, Mitglieder- und
Fahrzeugzahlen, die Termine 2027, die Beispiel-Beiträge sowie die fremden Oldtimer-Fotos.
Die deutsche Sprachfassung wurde später auf Wunsch durch eine englische ersetzt.
Die Zitate im Community-Abschnitt sind echte Beiträge der Facebook-Seite vom Dezember 2026.

## Vor der Veröffentlichung prüfen

- Firmendaten im Fuß (CUI 47329728, Reg. Com. J2022002521336) stammen aus öffentlichen Online-Registern.
- Leistungstexte sind aus Fotos und Facebook-Beiträgen abgeleitet.
- Bezeichnungen der Fahrzeuge in der Galerie (außer Mach 1 1969 und den zitierten Beiträgen).
- Einverständnis der Fahrzeugbesitzer für die Fotos.
- Datenschutztext juristisch prüfen lassen.

## Bildnachweise (Wikimedia Commons)

Die Lizenzen verlangen Namensnennung; die Nachweise unter den Bildern und auf `credite.html` müssen bleiben.

| Datei | Motiv | Autor | Lizenz |
|---|---|---|---|
| `img/loc-peles-*.webp` | Schloss Peleș | Myrabella | CC BY-SA 3.0 |
| `img/loc-corvin-*.webp` | Burg Hunedoara | Pudelek | CC BY-SA 4.0 |
| `img/loc-drum-*.webp` | Transfăgărășan | rob Stoeltje | CC BY 2.0 |
