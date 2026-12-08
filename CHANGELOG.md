# Changelog

## 0.1.0-beta.4 — 2026-12-08

### English

- Respect FoF Blog's hide-tags setting in the subforum overview, including nested and secondary blog/wiki categories.
- Preserve normal category visibility when hiding is disabled or FoF Blog is not installed.
- Keep the API payload, stored tags and blog/wiki pages unchanged.
- Add regression tests for mixed parent/child categories, secondary tags, native isBlog attributes and compiled board behavior.

### Deutsch

- FoF Blogs Einstellung zum Ausblenden von Blog-/Wiki-Kategorien auch in der Unterforenübersicht beachten, einschließlich Unterkategorien und sekundärer Tags.
- Normale Sichtbarkeit beibehalten, wenn die Ausblendung deaktiviert oder FoF Blog nicht installiert ist.
- API-Daten, gespeicherte Kategorien und Wiki-Seiten bleiben unverändert.
- Regressionstests für gemischte Eltern-/Kindkategorien, sekundäre Tags, isBlog-Attribute und die gebaute Oberfläche ergänzt.

## 0.1.0-beta.3 — 2026-12-07

### English

- Add an optional subforum overview using existing primary/child tags and native category counts.
- Show descriptions, child links and two recently active discussions with avatars, authors and dates.
- Add a homepage view switch and configurable default; All Discussions continues to open the native feed.
- Add a Subforums section to Kobalt Studio with a live preview and English/German controls.
- Load recent topics lazily with three concurrent requests; keep actor-specific data separate.
- Preserve normal search, filtering, tag pages and pagination; no new migrations.

### Deutsch

- Optionale Unterforen-Übersicht auf Basis vorhandener Haupt-/Unterkategorien und nativer Themenzahlen.
- Beschreibungen, Unterkategorie-Links und zwei zuletzt aktive Themen mit Avatar, Benutzer und Datum.
- Umschalter und konfigurierbare Standardansicht; Alle Diskussionen öffnet den normalen Feed.
- Neuer Bereich Unterforen im Kobalt Studio mit Live-Vorschau sowie deutschen und englischen Einstellungen.
- Letzte Themen bei Sichtbarkeit mit drei parallelen Anfragen nachladen; benutzerbezogene Daten getrennt halten.
- Normale Suche, Filter, Kategorie-Seiten und weitere Ergebnisseiten erhalten; keine neuen Migrationen.

## 0.1.0-beta.2 — 2026-12-02

- Remove Kobalt’s extra three-line excerpt cap so FoF Synopsis controls excerpt length.
- Prevent compact discussion-list overflow from clipping rich text and tag labels.
- Respect Synopsis mobile visibility and style mobile excerpts consistently without duplicating them.
- Verified with FoF Synopsis 2.0.1, rich/plain excerpts, 100/200-character limits and desktop/mobile layouts.

- Zusätzliche Drei-Zeilen-Begrenzung entfernt; die Auszugslänge bleibt bei FoF Synopsis.
- Abschneiden von formatierten Auszügen und Tags durch kompakte Listenregeln behoben.
- Mobil-Einstellung von Synopsis respektieren und mobile Auszüge konsistent darstellen.
- Mit FoF Synopsis 2.0.1, Rich Content/Klartext, 100/200 Zeichen und Desktop-/Mobilansicht geprüft.

## 0.1.0-beta.1 — 2026-11-21

### English

- All Discussions now clears search and discussion filters, including tag, followed-tag and solved filters. The selected sort is retained. This also works for guests and without FoF Follow Tags.
- With Kobalt's support controls enabled, switching categories resets the previous category's Open/Solved selection before loading the next list. Sorting and pagination within the same category retain that selection.
- Added regression checks against the compiled forum bundle.
- Documented Stickiest's separate setting for showing tag stickies in All Discussions. Kobalt does not override tag visibility, ignored categories, access permissions or Stickiest's server-side filtering.

### Deutsch

- „Alle Diskussionen“ entfernt jetzt die aktive Suche und Diskussionsfilter, darunter Kategorie, verfolgte Kategorien und Gelöst-Filter. Die gewählte Sortierung bleibt erhalten. Das funktioniert auch für Gäste und ohne FoF Follow Tags.
- Bei aktivierten Kobalt-Supportfiltern setzt ein Kategorienwechsel die vorherige Auswahl „Offen/Gelöst“ vor dem Laden zurück. Sortieren und Blättern innerhalb derselben Kategorie behalten die Auswahl bei.
- Regressionstests prüfen das fertig gebaute Forumsmodul.
- Die separate Stickiest-Einstellung für Kategorie-Pins in „Alle Diskussionen“ ist dokumentiert. Kobalt überschreibt weder ausgeblendete oder ignorierte Kategorien noch Zugriffsrechte oder die serverseitigen Filter von Stickiest.
