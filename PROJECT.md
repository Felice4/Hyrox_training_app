# HYROX Performance Coach – Projektdokumentation

> Lebendes Dokument. Wird nach jeder abgeschlossenen Phase aktualisiert.
> Vollständige Anforderungen: [`docs/SPEC.md`](docs/SPEC.md) · Regeln für Claude Code: [`CLAUDE.md`](CLAUDE.md)
> Planung: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/DATABASE.md`](docs/DATABASE.md) · [`docs/GENERATOR.md`](docs/GENERATOR.md)

**Letzte Aktualisierung:** 18.11.2026

---

## 0. Aktueller Stand

| | |
|---|---|
| **Aktuelle Phase** | Phase 6 – Erweiterungen (6.5 Movement Lab) |
| **Letzter verifizierter Meilenstein** | 6.1 HYROX-Simulation und Redesign „Premium Dark“ (vom Nutzer freigegeben) |
| **Nächster Schritt** | Test von 6.8 (geplante Einheit als HYROX-Simulation) und 6.7 (Übung beim Tausch ansehen und selbst dosieren) durch den Nutzer; Übungen 04–06 fürs Movement Lab liefert der Nutzer später; danach liefert der Nutzer weitere Übungen (Name, Gruppe, Beschreibung, Trainingsziel, HYROX-Nutzen, Technikhinweise), Claude trägt sie ein (Ablauf `docs/MOVEMENT.md` §6). Test von 6.3d erst ab dem Wettkampftag (29.01.2027) möglich |
| **Blocker** | keine |
| **Git** | Commit nach jedem Teilschritt mit grünen Prüfungen; Push, sobald der Nutzer den Test bestätigt hat. Stand auf GitHub: Redesign „Premium Dark“. |

---

## 1. Vision und Ziele

Eine private, moderne Fitness-PWA für genau einen Nutzer, **primär für das Smartphone**, die HYROX-Leistung, Kraft, Muskelaufbau und Ausdauer langfristig und systematisch verbessert.

Kern ist ein **regelbasierter Trainingsgenerator**, der innerhalb von Sekunden passende Workouts und Wochenpläne erstellt, Trainingsleistungen dokumentiert und daraus konservative, nachvollziehbare Empfehlungen ableitet. Die App läuft auf Smartphone und Laptop mit automatischer Synchronisierung.

Die vier Hauptziele (Muskelaufbau, Kraft, Ausdauer, HYROX) sind standardmäßig gleich gewichtet; die Gewichtung ist anpassbar.

---

## 2. Funktionsumfang (Überblick)

Details und Akzeptanzkriterien stehen in `docs/SPEC.md` (Abschnittsnummern in Klammern).

- **Login & Sicherheit** – E-Mail/Passwort, keine öffentliche Registrierung, RLS (§2, §12)
- **Onboarding** – Körperdaten, Trainingshintergrund, Ziele, Trainingsbedingungen; später im Profil bearbeitbar (§4)
- **Trainingsgenerator** – spontane Workouts und automatische Wochenpläne mit nachvollziehbarer Logik (§5)
- **Übungsbibliothek** – 200+ Übungen, zentral im Code pflegbar, Import/Sync, Verwaltungsoberfläche (§6)
- **Trainingsmodus** – Sätze, Gewichte, Wiederholungen, Distanz/Zeit, Timer, Austausch, Teilabschluss (§7)
- **Trainingskalender** – Monats-/Wochenansicht, geplant/abgeschlossen/ausgefallen, verschieben (§8)
- **Fortschritt & Statistiken** – Häufigkeit, Kraft, Ausdauer, HYROX, Bestleistungen, Körperdaten (§9)
- **Dashboard** – Startseite mit nächstem Training, Wochenübersicht, Fortschritten (§10)
- **Tagesform-Check-in** – Energie, Muskelkater, Schlaf, Erholung → Intensitätsanpassung (§11)
- **Datenexport** – CSV/JSON (§12)
- **PWA** – installierbar, Mobile-first, Touch-optimiert (§13)
- **Später (nicht in V1)** – KI-Analyse, Wettkampfvorbereitung, Zyklen, Prognosen, Health-Integrationen (§14)

---

## 3. Technologie-Stack

| Bereich | Technologie |
|---|---|
| Frontend | React, TypeScript (strict), Vite |
| Styling | Tailwind CSS, eigene UI-Komponenten |
| Routing | React Router |
| Server-Zustand | TanStack Query |
| Validierung | Zod |
| Datum | date-fns (Locale `de`) |
| Backend / DB | Supabase (PostgreSQL, RLS, RPC-Funktionen) |
| Authentifizierung | Supabase Auth (E-Mail + Passwort, Registrierung deaktiviert) |
| Migrationen | Supabase CLI (`supabase/migrations/`) |
| Diagramme | Recharts |
| Kalender | eigene Monats-/Wochenansicht |
| PWA | vite-plugin-pwa |
| Tests | Vitest |
| Hosting | Cloudflare Pages (Frontend) + Supabase Free Tier |

Begründungen: `docs/ARCHITECTURE.md` §3.

---

## 4. Architektur

Siehe [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Kurzfassung:

- Statische SPA ohne eigenes Backend; Sicherheit über Supabase Auth + RLS.
- Schichten: `features/` (UI je Bereich) → `api/` (einzige Stelle mit Supabase-Aufrufen) → `domain/` (reine, getestete Trainingslogik) und `data/exercises/` (Übungsbibliothek im Code).
- Laufendes Training wird lokal als Entwurf gesichert und am Ende atomar und idempotent per RPC gespeichert.
- Bottom-Navigation: Start · Training · Kalender · Statistik · Mehr.

---

## 5. Datenbankstruktur

Siehe [`docs/DATABASE.md`](docs/DATABASE.md). Tabellen: `profiles`, `training_goals`, `exercises`, `body_measurements`, `readiness_checkins`, `week_plans`, `planned_workouts`, `workout_sessions`, `session_exercises`, `session_sets`, `personal_records`. Alle mit `user_id` und RLS.

---

## 6. Roadmap

Jeder Schritt endet mit: Typprüfung, Tests und Build grün → Testanleitung → Test durch den Nutzer → Commit → Freigabe des nächsten Schritts.

| Phase | Inhalt | Status |
|---|---|---|
| Setup 1–4 | Werkzeuge, Git, Dokumentation, GitHub | ✅ erledigt |
| Phase 1 | Planung: Architektur, DB-Schema, Ordnerstruktur, Generator-Algorithmus, Roadmap | ✅ abgenommen |
| Phase 2 | Funktionsfähige Basisversion | ✅ abgeschlossen |
| Phase 3 | Erweiterung | ✅ abgeschlossen |
| Phase 4 | Fertigstellung | ✅ abgeschlossen |
| Phase 5 | Skill-Ziele und Meilensteine | ✅ abgeschlossen |
| Phase 6 | Erweiterungen nach Wahl | 🔄 in Arbeit |

### Phase 2 – Funktionsfähige Basisversion

| Schritt | Inhalt | Test durch den Nutzer |
|---|---|---|
| **2.1 Projektsetup** ✅ | Vite + React + TS strict, Tailwind mit Design-Tokens, oxlint/Prettier, Vitest, React Router, TanStack Query; Skripte `dev`, `typecheck`, `test`, `build`, `lint`; App-Rahmen mit Bottom-Navigation und leeren Bereichsseiten | App lokal starten, am Handy im Heimnetz öffnen, Navigation durchklicken |
| **2.2 Deployment & PWA-Grundlage** ✅ | Cloudflare Pages mit GitHub verbinden (Auto-Deploy von `main`), Manifest + Icons, App installierbar | HTTPS-Adresse am Handy öffnen, „Zum Startbildschirm hinzufügen", App startet im Vollbild |
| **2.3 Supabase & Login** ✅ | Projekt anlegen (Anleitung), Registrierung aus, Konto manuell anlegen, `.env.local`, Migration 0001 (`profiles`, `training_goals`, RLS), Login/Logout, Routenschutz | Login mit richtigem/falschem Passwort, Abmelden, geschützte Seiten nicht ohne Login erreichbar |
| **2.4 Übungsbibliothek** ✅ | Datenstruktur + Zod-Schema, Wertelisten (Muskeln, Equipment), 200+ Übungen (in Teilschritten), Validierungstests, Migration 0002, Synchronisierung, Bibliotheksseite mit Suche/Filter und Detailansicht | Bibliothek durchsuchen/filtern; Übung im Code ändern → nach Neuladen in der App sichtbar |
| **2.5 Onboarding & Profil** ✅ | Migration 0003, mehrstufiges Onboarding (Körperdaten, Hintergrund, Ziele, Bedingungen, Präferenzen, Bestleistungen), Profilseite zum Bearbeiten | Onboarding durchlaufen, Daten im Profil ändern, nach erneutem Login noch vorhanden |
| **2.6 Trainingsgenerator** ✅ | `domain/generator` mit allen Pflichttests, Generator-Seite mit Eingaben, Vorschau, Erklärung, „Neu erzeugen", Übung austauschen | Verschiedene Schwerpunkte/Dauern erzeugen, Geräte abwählen, Erklärung prüfen |
| **2.7 Trainingsmodus & Speichern** ✅ | Migration 0004 + `save_workout_session`, aktives Training (Sätze, Gewichte, Wdh., Distanz/Zeit), Pausen-/Intervalltimer, Rundenzähler, überspringen/austauschen, pausieren, lokaler Entwurf, Abschluss mit RPE/Notizen/Zusammenfassung, letzte Gewichte & Bestleistungen | Training im Studio-Szenario durchspielen, Seite zwischendurch neu laden, teilweise abschließen, doppelt speichern → nur ein Eintrag |
| **2.8 Dashboard** ✅ | Begrüßung, Buttons, Einheiten dieser Woche, Trainingsbelastung, letzte Workouts, Fortschritte; „Nächstes Training"/„Kommende Tage" mit Leerzustand bis Phase 3 | Dashboard nach einigen Trainings prüfen |

### Phase 3 – Erweiterung

| Schritt | Inhalt |
|---|---|
| **3.1 Wochenplanung** ✅ | Migration 0005, `generateWeekPlan` + Tests, Wochenplan erzeugen/bearbeiten (verschieben, ersetzen, spontane Einheit, ausgefallen), geplantes Training starten |
| **3.2 Trainingskalender** ✅ | Monats-/Wochenansicht, Status-Kennzeichnung, Tagesdetails, zukünftige Einheiten verschieben |
| **3.3 Fortschrittsanalysen** ✅ | Häufigkeit, geplant vs. absolviert, Kraftentwicklung je Übung, Lauf/Ergometer/Pace, HYROX-Stationen, Bestleistungen, Körperwerte erfassen + Verlauf |
| **3.4 Trainingshistorie** ✅ | Liste und Detailansicht absolvierter Trainings, Notizen nachträglich bearbeiten |
| **3.5 Regenerationslogik** ✅ | Migration 0006, Tagesform-Check-in vor dem Training, Anbindung an Generator und Dashboard |
| **3.6 Erweiterte Übungsverwaltung** ✅ | Eigene Übungen anlegen/bearbeiten/archivieren, Bibliotheksübung als eigene kopieren, Präferenzen und Ausblenden |

### Phase 4 – Fertigstellung

| Schritt | Inhalt |
|---|---|
| **4.1 Responsive-Feinschliff** ✅ | Laptop-Layout (Seitenleiste), Feinschliff aller Ansichten, Barrierefreiheit (Kontraste, Fokus) |
| **4.2 PWA vollständig** ✅ | Caching-Strategie, Update-Hinweis bei neuer Version, Offline-Hinweis |
| **4.3 Datenexport** ✅ | CSV/JSON-Export aller Trainingsdaten |
| **4.4 Tests & Sync-Prüfung** ✅ | Testabdeckung der Domäne prüfen, manuelle Checkliste: zweites Gerät, erneuter Login |
| **4.5 Dokumentation** ✅ | `docs/INSTALL.md`: Einrichtung, Deployment, Bibliothek erweitern, Backup |

### Phase 5 – Skill-Ziele und Meilensteine (Konzept: `docs/SKILLS.md`)

Gezielt auf Muscle-Up, Handstand, Spagat & Co. hinarbeiten – das HYROX-, Kraft- und Ausdauertraining hat Vorrang (Wochenverteilung bleibt, Skill-Block höchstens 15 % der Trainingsdauer).

| Schritt | Inhalt |
|---|---|
| **5.1 Skill-Bibliothek** ✅ | Skills mit Stufen und Kriterien in `src/data/skills/`, Meilensteine, neue Übungen für die Stufen (`LIBRARY_VERSION` 3), Zod-Schema und Tests |
| **5.2 Ziele-Bereich** ✅ | Migration 0007 (gewählte Ziele, Stufenverlauf), Seite `/goals`: Ziele auswählen (max. 3 aktiv), Einstufung, Stufenleiter, Meilenstein-Fortschritt; Dashboard-Karte |
| **5.2b Eigene Meilensteine** ✅ | Migration 0008 (`user_milestones`): eigene Meilensteine anlegen, Standard-Meilensteine ändern/ausblenden, „ab heute neu zählen", Stand von Hand eintragen |
| **5.3 Generator & Wochenplan** ✅ | Skill-Block nach Warm-up bzw. im Cool-down mit Zeitbudget, Ermüdung und Tagesform; Wochenplan verteilt aktive Ziele; Tests, dass der Hauptteil erhalten bleibt. Dazu (Wunsch des Nutzers): „Skill üben“ in der Workout-Vorschau und Austausch aus allen ähnlichen Übungen der Bibliothek |
| **5.4 Fortschritt & Abzeichen** ✅ | Automatische Stufenprüfung nach dem Speichern („Stufe geschafft!"), manuelle Bestätigung (z. B. Back Flip), Abzeichen in der Statistik |

### Phase 6 – Erweiterungen (nach Wahl des Nutzers)

| Schritt | Inhalt |
|---|---|
| **6.1 HYROX-Simulation** ✅ | Konzept `docs/SIMULATION.md`: Formate (Komplett, Hälfte 1/2, Kurz), Division beim Start, Rennuhr mit Zwischenzeit je Lauf (inkl. Roxzone) und Station, Vergleich mit der letzten Simulation, größte Zeitverluste, Statistik-Reiter „HYROX"; Migration 0009 `hyrox_simulations` |
| **6.2 Trainer-Sessions und nachgetragene Trainings** 🔄 | Konzept `docs/MANUAL_ENTRY.md`: „+ Eintragen“ an jedem Kalendertag (Trainer-Session oder eigenes Workout mit Übungen und Sätzen), Trainer-Termine im Voraus, Bearbeiten/Löschen mit Neuberechnung der Bestleistungen; Migration 0010 |
| **6.3 Wettkampfvorbereitung** ✅ | Konzept `docs/RACE_PREP.md` (freigegeben 15.11.2026): ein aktiver Wettkampf mit Datum und Variante (Singles/Doubles/Staffel, Open/Pro, Männer/Frauen/Mixed), Phasen bis zum Wettkampf (Aufbau, Spezifisch, Entlastung, Tapering, Wettkampfwoche, Erholung), neue Einheiten (Kompromiss-Lauf, Laufintervalle, Dauerlauf, Stationskraft, Aktivierung), Einstiegstest und Zielzeit-Vorschlag, Lernkarten, Countdown, Ergebnis; Migration 0011 `races` |
| **6.4 Kampfsport-Bibliothek** ⏹ ersetzt | Sieben Kampfsportarten mit Drills, eigene Drills, Kampfsport-Training; Migration 0014. Am 18.11.2026 durch das Movement Lab (6.5) ersetzt |
| **6.5 Movement Lab** 🔄 | Konzept `docs/MOVEMENT.md`: Mobility-, Bewegungs- und Koordinationsübungen in acht Gruppen (vom Entwickler gepflegt, startet leer), Mobility-Einheit, Movement-Übungen auf Wunsch im Warm-up/Cool-down, eigene Videos im privaten Speicher; Migration 0015 |

---

## 7. Abgeschlossene Meilensteine

| Datum | Meilenstein | Commit |
|---|---|---|
| 16.10.2026 | Setup 1 – Node v24.20.0, npm 11.19.0, VS Code 1.141.2, Claude Code 2.1.301, Git 2.55.0 installiert | – |
| 16.10.2026 | Setup 2 – Git-Repository mit `.gitignore` und `.gitattributes` initialisiert | `6daabbe` |
| 16.10.2026 | Setup 3 – Projektdokumentation und VS Code-Einstellungen angelegt | `31a6287` |
| 19.10.2026 | Setup 4 – GitHub-Repository `Felice4/Hyrox_training_app` verbunden | `daa68b2` |
| 19.10.2026 | Phase 1 – Architektur, Datenbankkonzept, Generator-Algorithmus, Roadmap (`docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/GENERATOR.md`) | `bef66eb` |
| 19.10.2026 | Schritt 2.1 – Projektsetup (Vite 8, React 19, TS 7, Tailwind 4, App-Rahmen mit Bottom-Navigation) | `32a4213` |
| 20.10.2026 | Schritt 2.2 – PWA-Grundlage, Deployment über Cloudflare Pages, Installation am Smartphone | `587d7d7` |
| 20.10.2026 | Schritt 2.3 – Supabase-Projekt, Migration 0001 (Profil, Ziele, RLS), Login/Logout, Routenschutz | `4813e72` |
| 21.10.2026 | Schritt 2.4 – Übungsbibliothek: 211 Übungen im Code, Migration 0002 + Abgleich, Bibliotheksseite mit Suche/Filter/Detail | `ed087cb` … `e2e7d9d` |
| 21.10.2026 | Schritt 2.5 – Migration 0003, Onboarding in 5 Schritten, Profilseite | `8886d97` … `058512a` |
| 21.10.2026 | Schritt 2.6 – Trainingsgenerator (Grundlagen, Kern, Generator-Seite) | `4ca67df` … `a180b7b` |
| 23.10.2026 | Schritt 2.7 – Migration 0004, Trainingsmodus, Speichern, Verwerfen, Verlauf für Generator, „Letztes Mal", Rekorde im Profil | `e4fae64` … `d77f6e1` |
| 23.10.2026 | Schritt 2.8 – Dashboard · **Phase 2 abgeschlossen** | `cc1751f` |
| 23.10.2026 | Schritt 3.1 – Migration 0005, Wochenplan-Generator, Wochenplan im Kalender (planen, verschieben, ersetzen, ausgefallen, spontan, starten), Dashboard „Nächstes Training" | `351ca18` … `984cb20` |
| 23.10.2026 | Schritt 3.2 – Kalender mit Monatsansicht, Tagesdetails, Trainingstagen je Woche/Monat | `4882a25` |
| 23.10.2026 | Schritt 3.3 – Statistik: Übersicht, Übungsfortschritt, Rekorde, Körperwerte (Recharts) | `e36eb05` … `abb898b` |
| 23.10.2026 | Schritt 3.4 – Trainingshistorie mit Detailansicht und Notizen | `b57619b` |
| 30.10.2026 | Schritt 3.5 – Migration 0006, Tagesform-Check-in mit Anbindung an Generator, Wochenplan und Dashboard | `3fe8652` |
| 30.10.2026 | Schritt 3.6 – Eigene Übungen, Kopieren, Archivieren, Präferenzen · **Phase 3 abgeschlossen** | `b85f4b3` |
| 03.11.2026 | Schritt 4.1 – Laptop-Layout, Kontraste, Tastaturfokus | `68218de` |
| 03.11.2026 | Schritt 4.2 – Update- und Offline-Hinweis, Caching, Code-Splitting | `4e7874f` |
| 03.11.2026 | Schritt 4.3 – Datenexport JSON/CSV | `80ef783` |
| 03.11.2026 | Schritt 4.4 – Testlücken geschlossen, Sicherheitsprüfung, Prüfliste | `14d625b` |
| 03.11.2026 | Schritt 4.5 – Betriebsanleitung `docs/INSTALL.md` · **Phase 4 abgeschlossen – Version 1 fertig** | (dieser Commit) |

---

## 8. Bekannte Bugs und Einschränkungen

*Keine offenen Bugs in der App.*

Hinweis (Werkzeuge):
- Mit aktivem VPN kann die Supabase-CLI die Datenbank nicht erreichen (hängt bei „Initialising login role…“). Ohne VPN funktioniert `db push`/`db query` normal. Die App selbst ist nicht betroffen.

Behoben:
- 20.10.2026: `VITE_SUPABASE_URL` war mit `/rest/v1/` eingetragen, deshalb schlugen alle Anfragen mit `PGRST125` fehl. `.env.local` ist korrigiert. `src/lib/env.ts` lehnt URLs mit Pfad jetzt mit klarer Meldung ab.

Offene Kleinigkeiten:
- `npm install` warnt vor einem veralteten `glob@11` (kommt über `vite-plugin-pwa` → `workbox-build`, nur Entwicklungswerkzeug, nicht in der App). Verschwindet mit einem Update von workbox.
- Das Haupt-JavaScript-Bundle ist ca. 530 KB groß (151 KB gzip, Stand 4.2); selten genutzte Seiten und die Statistik werden nachgeladen. Vite warnt beim Build noch (Grenze 500 KB) – vor allem Supabase-Client, React und Zod. Kein Handlungsbedarf für die Nutzung.

Rahmenbedingungen (keine Bugs, siehe `docs/ARCHITECTURE.md` §9):
- Supabase Free Tier pausiert Projekte nach 7 Tagen ohne Aktivität (Fortsetzen per Klick, Daten bleiben).
- iOS: PWA-Installation nur über Safari; Timer im Hintergrund werden über Zeitstempel korrekt nachgeführt.

---

## 9. Nächste Aufgaben

1. Optional: In Supabase unter Authentication → URL Configuration die Site URL auf die Cloudflare-Adresse setzen.
1. Schritt 3.1 Wochenplanung:
   - **3.1a** ✅ Migration 0005 (`week_plans`, `planned_workouts`, `workout_sessions.planned_workout_id`, RLS – erledigte Einheiten nicht löschbar) + `replace_week_plan()` (ersetzt nur offene Einheiten ab heute) + `save_workout_session()` markiert die geplante Einheit als erledigt. Eingespielt am 23.10.2026 und in zurückgerollter Transaktion getestet (Erstplan, Neuplanung mitten in der Woche lässt Ausgefallenes stehen, Datum vor heute abgelehnt, Training erledigt geplante Einheit, doppeltes Speichern ohne Dublette, erledigte Einheit nicht löschbar und bei Neuplanung erhalten). Wochenplan-Generator `generateWeekPlan` (`src/domain/generator/weekPlan.ts`, 11 Tests, Details `docs/GENERATOR.md` §5b). Commits `351ca18` + Datenbank-Commit.
   - **3.1b** ✅ umgesetzt: Kalender-Tab mit Wochenansicht (Wochen blättern, KW, absolvierte Trainings, geplante/ausgefallene/verschobene/spontane Einheiten), „Woche planen" bzw. „Woche neu planen" (mit Rückfrage; nur offene Einheiten ab heute werden ersetzt) und „Warum dieser Plan?". Detailseite `/calendar/planned/:id`: Workout ansehen, Übungen tauschen, neu erzeugen, anpassen (Schwerpunkt, Dauer, Intensität …), verschieben (Tage derselben Woche ab heute, ursprüngliches Datum wird gemerkt), „Fällt aus" / „Wieder einplanen", entfernen, Training starten (eine Einheit eines anderen Tages wird dabei auf heute verschoben). Spontane Einheit über „+ Einheit" (`/calendar/new/:date`). Beim Speichern des Trainings wird die geplante Einheit erledigt. Dashboard: „Nächstes Training" aus dem Wochenplan, „Training starten" startet die heute geplante Einheit. Logik in `src/features/calendar/week.ts`, `planning.ts`, `format.ts` (getestet), API `src/api/weekPlans.ts`. Commit `984cb20`, vom Nutzer getestet und gepusht.
1. Schritt 3.2 Trainingskalender:
   - **3.2** ✅ umgesetzt: Umschalter Woche/Monat (Ansicht, Woche, Monat und Tag stehen in der Adresse). Monatsansicht: Raster Mo–So inkl. Randtage, Punkte je Trainingstyp (gefüllt = absolviert, Ring = geplant, grau = ausgefallen), Spalte „Tage" mit Trainingstagen je Woche (öffnet die Woche), Kennzahlen des Monats (Trainingstage, Minuten, offen, ausgefallen, verpasst), Legende, Tagesdetails beim Antippen. Wochenansicht: Kopfzeile „X von Y Trainingstagen · Minuten · offen". In beiden Ansichten lassen sich absolvierte Trainings aufklappen (alle Übungen mit geschafften Sätzen); geplante Einheiten öffnen die Detailseite (verschieben/bearbeiten), „Zurück" führt an die Ausgangsstelle. Trainings werden je Zeitraum geladen (`fetchSessionsBetween`), also auch älter als 90 Tage. Logik in `month.ts` (getestet). Commit `4882a25`, vom Nutzer getestet und gepusht.
1. Schritt 3.3 Fortschrittsanalysen (Statistik-Tab, Reiter Übersicht · Übungen · Rekorde · Körper; Recharts, Seite wird erst beim Öffnen geladen):
   - **3.3a** ✅ Übersicht: Zeitraum 4 Wochen / 12 Wochen / 12 Monate; Kennzahlen Trainings, Trainingszeit, Ø pro Woche, Plan erfüllt (nur fällige Einheiten); Säulendiagramme Trainings, Trainingszeit sowie geplant und absolviert je Woche/Monat; jede Grafik mit Tabellenansicht. Logik `src/domain/progress/frequency.ts` (getestet). Commit `e36eb05`.
   - **3.3b** ✅ Übungen: Auswahl aller trainierten Übungen nach Kraft / HYROX-Stationen / Ausdauer & Ergometer. Verglichen wird nur Vergleichbares: Kraft über das geschätzte Maximalgewicht (Epley, bis 12 Wdh.) plus Volumen und bestes Gewicht je Wiederholungszahl; Lauf/Ergometer über die Pace je Strecke (Rudern/SkiErg je 500 m); Sled/Carry über Gewicht je Strecke. Warm-up/Cool-down zählen nicht (Verlauf enthält jetzt den Block). Logik `src/domain/progress/exercise.ts` (getestet). Commit `61e3786`.
   - **3.3c** ✅ Rekorde: alle Bestleistungen nach Bereich, HYROX-Wettkampfzeit, „manuell"-Kennzeichnung. Körper: Werte erfassen (Gewicht, Körperfett, Taille, Brust, Oberarm, Oberschenkel, Notiz; ein Eintrag pro Tag, leere Felder bleiben unverändert), Verlauf nur für erfasste Werte, Einträge löschen. Commit `abb898b`, vom Nutzer getestet und gepusht.
1. Schritt 3.4 Trainingshistorie:
   - **3.4** ✅ umgesetzt: Liste `/history` (über „Mehr" → Trainingshistorie und „Alle Trainings" auf dem Dashboard), nach Monaten gruppiert, je 20 Trainings mit „Ältere Trainings laden". Detailseite `/history/:id`: Datum und Uhrzeit, aktive Zeit, RPE, Belastung, Notiz (nachträglich bearbeiten), Bestleistungen aus diesem Training, alle Übungen nach Block mit Sätzen (Ist-Werte, Vorgabe bei Abweichung, Satz-RPE, übersprungen, „statt …" bei getauschten Übungen). Erreichbar auch aus dem Kalender („Alle Details und Notiz") und den letzten Trainings auf dem Dashboard; „Zurück" führt an die Ausgangsstelle. API `src/api/sessionHistory.ts` (Umwandlung getestet). Commit `b57619b`, vom Nutzer getestet und gepusht.
1. Schritt 3.5 Regenerationslogik:
   - **3.5** ✅ umgesetzt: Migration 0006 (`readiness_checkins` mit RLS, `workout_sessions.readiness_checkin_id`, `save_workout_session` speichert den Verweis). Eingespielt am 30.10.2026 und in zurückgerollter Transaktion getestet (Anlegen, Aktualisieren derselben ID ohne Dublette, Wert 6 abgelehnt, Training mit Check-in-Verweis, doppeltes Speichern). Check-in-Karte auf Dashboard und Training-Seite: Energie, Muskelkater, Schlaf, Erholung (je 1–5); ein Check-in pro Tag, „Ändern" aktualisiert ihn; Anzeige von Einordnung (Erschöpft / Eher müde / Normal / Gut erholt) und Wirkung, ohne medizinische Aussagen. Generator übernimmt den Check-in automatisch (umschaltbar auf Schnellauswahl). Geplante Einheit am heutigen Tag: „Neu erzeugen"/„Anpassen" nutzen den Check-in, bei niedriger Tagesform Hinweis „Einheit an Tagesform anpassen". Training speichert den Check-in-Verweis. Einordnung `readinessStatus` in `src/domain/readiness` (getestet). Commit `3fe8652`, vom Nutzer getestet und gepusht.
1. Schritt 3.6 Erweiterte Übungsverwaltung:
   - **3.6** ✅ umgesetzt (ohne Migration – RLS erlaubt Insert/Update eigener Zeilen bereits): Eigene Übung anlegen (`/exercises/new`) mit Name, Kategorie, HYROX-Station, Erfassung, Trainingszielen, Bewegungsmuster, Schwierigkeit, Haupt-/Hilfsmuskeln, Geräten, belasteten Regionen, Belastungsbereichen (Sätze, Wdh./Strecke/Dauer/Kalorien, Pause) und optional Beschreibung/Ausführung. Bibliotheksübung „Als eigene Übung kopieren" (`?from=<slug>`), eigene Übung bearbeiten (`/exercises/:slug/edit`) und archivieren (wird nicht mehr eingeplant, Trainings bleiben erhalten; Wiederherstellen in der Übungsliste). Auf jeder Übung: „Im Trainingsgenerator" neutral / bevorzugt / unbeliebt / ausgeblendet. Liste kennzeichnet eigene und abweichende Präferenzen. Für eigene Übungen sind Beschreibung und Ausführung freiwillig (`customExerciseSchema`). Formularlogik `src/features/exercises/customForm.ts` (getestet), Datenbankweg in zurückgerollter Transaktion geprüft (30.10.2026). Commit `b85f4b3`, vom Nutzer getestet und gepusht.
1. Phase 4 – Fertigstellung:
   - **4.1** ✅ umgesetzt: Ab 768 px Breite Seitenleiste links (`SideNav`) statt Bottom-Navigation, Inhalt bis 768 px breit; Dashboard-Abschnitte zweispaltig, Statistik-Kennzahlen vierspaltig, Körperwerte-Formular dreispaltig. Barrierefreiheit: Kontraste gemessen (WCAG AA ≥ 4,5:1 für Text) – Platzhalter, „Ruhetag", Wochenzahl im Monatskalender und abgeschwächte (übersprungene/ausgefallene) Einträge angehoben; Tage außerhalb des Monats ohne Transparenz; einheitlich sichtbarer Tastaturfokus in Akzentfarbe (`:focus-visible`); Link „Zum Inhalt springen"; Systemeinstellung „Bewegung reduzieren" wird respektiert. Commit `68218de`, vom Nutzer getestet und gepusht.
   - **4.2** ✅ umgesetzt: Update erst nach Bestätigung (`registerType: 'prompt'`): Hinweis „Neue Version verfügbar" mit „Aktualisieren"/„Später", stündliche Suche nach Updates; Hinweis, sobald die App offline startbar ist. Offline-Banner auf allen Seiten inkl. Trainingsmodus (`src/app/AppStatus.tsx`, `useOnlineStatus`). Caching: App-Hülle wird vorab gespeichert (52 Dateien, ≈ 1,6 MB), alte Caches werden aufgeräumt, SPA-Fallback auf `index.html`; Supabase-Daten werden bewusst nicht zwischengespeichert; nicht-lateinische Schriftschnitte nicht vorab. Code-Splitting: Kalender-Detailseiten, Historie, Übungsformular, Profil, Onboarding, Trainingsmodus und Statistik als eigene Pakete – Haupt-Bundle 992 → 530 KB (275 → 151 KB gzip). Commit `4e7874f`, gepusht.
   - **4.3** ✅ umgesetzt: Seite `/export` (Mehr → Datenexport). „Daten zusammenstellen" lädt alle eigenen Daten seitenweise (`src/api/export.ts`, max. 1000 Zeilen je Abfrage). JSON = komplette Sicherung (Profil, Ziele, Trainings mit Übungen und Sätzen, Bestleistungen, Körperwerte, Check-ins, Wochenpläne, geplante Einheiten, eigene Übungen, Präferenzen zu Bibliotheksübungen; `format`/`version`/`exportedAt`). CSV für Excel: Trainings, Sätze, Körperwerte, Bestleistungen – Semikolon, Dezimalkomma, UTF-8 mit BOM, deutsche Spaltennamen (`src/domain/export/csv.ts`, `src/features/export/tables.ts`, getestet). Am Handy über das Teilen-Menü, am Laptop als Download (`src/lib/download.ts`). Commit `80ef783`, gepusht.
   - **4.4** ✅ umgesetzt: Testabdeckung geprüft – Kernlogik vollständig, Generator-Interna und Rekorderkennung über Generator-/Speicher-Tests abgedeckt. Neue Tests für Wochenplan-Anbindung (`planning.ts`), Umwandlung geplanter Einheiten (`toPlannedWorkout`), Check-in → Generator, Schrittweiten im Training und `localDraft` (325 Tests in 51 Dateien). Sicherheitsprüfung der Datenbank am 03.11.2026: 11 Tabellen mit RLS und je 3–4 Policies, `anon` ohne Tabellen- und Funktionsrechte (nur Trigger-Hilfe `set_updated_at`), keine `security definer`-Funktionen. Manuelle Prüfliste `docs/CHECKLIST.md` (Sync zwischen Geräten, Login, PWA/Offline, Training im Studio, Sicherheit). Commit `14d625b`, gepusht.
   - **4.5** ✅ umgesetzt: `docs/INSTALL.md` – Überblick, Voraussetzungen, Einrichtung auf neuem Rechner, Supabase-Neueinrichtung (Registrierung aus, Konto anlegen, Site URL, Migrationen, Typen), Deployment über Cloudflare Pages, Prüfen und Veröffentlichen, Übungsbibliothek erweitern, Datenbank ändern, Daten sichern, Fehlerbehebung, Sicherheitsregeln. README verlinkt Anleitung und Prüfliste. **Version 1 fertig.**
1. Phase 5 – Skill-Ziele und Meilensteine (Konzept `docs/SKILLS.md`, vom Nutzer am 05.11.2026 freigegeben):
   - **5.1** ✅ umgesetzt: 18 Skills mit 3–7 Stufen in `src/data/skills/skills.ts` (Bereich, Art für die Platzierung, belastete Muskeln, Voraussetzungen, Fernziel, Sicherheitshinweis; je Stufe Kriterien – Wiederholungen, Haltezeit, Strecke oder „von Hand bestätigen" – und 1–4 Übungen). 22 Meilensteine in `milestones.ts` (Klimmzüge, Kraft relativ zum Körpergewicht, 5 km/1 km, Rudern, SkiErg, Wall Balls, HYROX-Zeit). Zod-Schema `schema.ts`, Zugriff über `getSkill`/`getStage`/`getMilestone`. 54 neue Übungen in der neuen Kategorie **„Skills"** (`src/data/exercises/skills.ts`, z. B. Muscle-Up-Negative, Tuck Front Lever, Wandhandstand, Krähe, L-Sit, Dragon Flag, Pistol, Frosch-Dehnung, Hocksprung) → Bibliothek **265** Übungen, `LIBRARY_VERSION` 3. Der Generator wählt nach Kategorie aus und plant „Skills" daher nie im normalen Training ein (Test über alle Schwerpunkte und 12 Seeds). Tests prüfen u. a.: Übungen existieren, Kriterium passt zur Messart, Kriterien-Übung wird in der Stufe trainiert, Stufen werden schwerer, Voraussetzungen gültig, Meilenstein-Reihen aufsteigend (345 Tests). Commit `75a20ab`, gepusht, vom Nutzer geprüft.
   - **5.2** ✅ umgesetzt: Migration 0007 (`skill_goals` mit Trigger „höchstens 3 aktiv", `skill_stage_log`, `profiles.skill_block` für 5.3, RPC `set_skill_progress`; in zurückgerollter Transaktion getestet und eingespielt). Logik `src/domain/skills/goals.ts` (Stand, Aktivieren mit Einstufung, Stufe geschafft → nach der letzten „erreicht", Vorschläge mit Mischung aus Kraft/Balance und Beweglichkeit) und `milestones.ts` (Stand je Meilenstein aus Bestleistungen, Verlauf, Körpergewicht, HYROX-Zeit). Seite `/goals` (Mehr → Skill-Ziele & Meilensteine) mit Reitern Skills (aktive Ziele x/3, Vorschläge, Erreicht, alle Skills nach Bereich) und Meilensteine (je Reihe nächster Meilenstein mit Balken und Stand). Detailseite `/goals/:slug`: Sicherheitshinweis, Einstufung („Ich arbeite an Stufe …"), aktiv starten oder für später merken, „Stufe geschafft" (mit Rückfrage), auf später verschieben, Einstufung ändern, Ziel entfernen; Stufenleiter mit Datum geschaffter Stufen und Links zu den Übungen. Dashboard-Karte „Skill-Ziele". Datenexport enthält Skill-Ziele und Stufenverlauf (369 Tests). Commit `c5372ec`, gepusht.
   - **5.2b** ✅ umgesetzt (Wunsch des Nutzers nach dem Test von 5.2; 23 Wall Balls kamen aus 2 Zirkelrunden à 23 vom 26.10. – korrekt gezählt): Migration 0008 `user_milestones` (in zurückgerollter Transaktion getestet, eingespielt). Neue Messart „Gewicht in kg" und Bereich „Weitere". Logik `resolveMilestones` (Standard + Änderungen + eigene), Stand mit Zählbeginn und Hand-Eintrag; Kraft und Zeiten jetzt auch aus dem Verlauf. Reiter Meilensteine: alle Meilensteine nach Bereich, „+ Eigener Meilenstein", Ausgeblendete separat. Detailseite `/goals/milestones/:key`: Stand, Messung, Hand-Eintrag, Name/Ziel ändern, ab heute neu zählen, aus-/einblenden, Standard wiederherstellen, eigene löschen. Formular `/goals/milestones/new` bzw. `…/edit` (`milestoneForm.ts`, getestet). Export enthält `user_milestones` (384 Tests). Commit `3207a14`, gepusht, vom Nutzer geprüft.
   - **5.3** ✅ umgesetzt: Skill-Block im Generator (`src/domain/generator/skillBlock.ts`, Details `docs/GENERATOR.md` §5c): Budget normal 15 % / klein 8 % (max. 15 min), nur die tatsächliche Skill-Zeit geht vom Haupttraining ab; höchstens ein Kraft-/Balance-/Sprung-Skill am Ende des Warm-ups und ein Beweglichkeits-Skill im Cool-down; Abwechslung nach „zuletzt geübt“; Ausschlüsse bei Regeneration, niedriger Tagesform, stark ermüdeten Muskeln, Sprünge nie vor Bein-/HYROX-Tagen; keine doppelten Übungen. Wochenplan verteilt die aktiven Ziele. Generator-Version `rules-1.1.0`. Vorschau (Training und Kalender): Karte **„Skill üben“** zwischen Begründung und Warm-up – aktive Ziele oder jeden anderen Skill mit der aktuellen Stufe einbauen bzw. entfernen. Ziele-Seite: „Skill-Block im Training: Aus · Klein · Normal“ (`profiles.skill_block`). **Austausch:** zuerst 5 Vorschläge, dann „Alle ähnlichen Übungen durchsuchen“ mit Suche (auch eigene Übungen; neue Stufen „gleiche Kategorie“ und „ähnliche Muskeln“; Skill-Übungen nur gegen Skill-Übungen) – in Vorschau, Kalender und laufendem Training (`SwapPicker`). 403 Tests. Commit `0c056e0`, vom Nutzer getestet und gepusht.
   - **5.4** ✅ umgesetzt: Automatische Stufenprüfung `src/domain/skills/detect.ts` (getestet): bester einzelner Satz je Kriterium (Wiederholungen, Haltezeit, Strecke) seit Beginn der Stufe (Aktivierung bzw. letzte geschaffte Stufe), in allen Blöcken inkl. Skill-Block, ohne Aufwärm- und offene Sätze; mehrere Kriterien dürfen aus verschiedenen Trainings stammen; „von Hand“-Stufen nie automatisch. Nach dem Speichern eines Trainings: Karte **„Stufe geschafft!“** mit Bestwerten, „Stufe bestätigen“ (Quelle `session`, Training im Stufenverlauf vermerkt) oder „Noch nicht“. Skill-Detailseite: Bestwert je Kriterium seit Stufenbeginn und dieselbe Bestätigung, falls erfüllt. **Abzeichen** in Statistik → Rekorde: erreichte Skills, geschaffte Meilensteine, geschaffte Skill-Stufen mit Datum (ohne Einstufung). 409 Tests. Commit `5c3a473`, vom Nutzer getestet und gepusht. **Phase 5 abgeschlossen.**
1. Phase 6 – Erweiterungen:
   - **6.1** ✅ umgesetzt (Konzept `docs/SIMULATION.md`): Logik `src/domain/simulation/` (Formate und Wettkampfgewichte je Division, Abschnitte, Rennuhr mit Zwischenzeiten über Zeitstempel, Rückgängig, vorzeitiges Ende, Vergleich mit der letzten Simulation, größte Zeitverluste, beste Zeit je Abschnitt, Lauf vs. Stationen; 9 Tests). Seite `/training/simulation` (Einstieg auf der Training-Seite), Rennansicht im Trainingsmodus, Ergebnis nach dem Speichern, Statistik-Reiter „HYROX". Gespeichert als normales Training plus `hyrox_simulations` (Migration 0009; am 06.11.2026 in zurückgerollter Transaktion getestet – eigene Simulation erlaubt, fremdes Training, Zwischenzeit 0 und unbekanntes Format abgelehnt, `anon` ohne Zugriff – und eingespielt, Typen neu erzeugt). Export enthält die Simulationen. 418 Tests. Commits `f047107`, `3a19af2`, vom Nutzer getestet und gepusht.
   - **Redesign** ✅ umgesetzt (Wunsch des Nutzers, `docs/DESIGN.md`): neue Design-Tokens (Flächen in drei Höhen, feinere Linien, Rundungen, Schatten, Leuchten, Animationen), dezentes Hintergrundlicht; Buttons, Karten, Badges, Chips, Felder, Auswahlkarten, Stepper, Leerzustände, Seitentitel mit Akzentstrich; schwebende Bottom-Navigation und neue Seitenleiste mit Logo; sanfter Seitenübergang; Hero-Karten auf Dashboard und in der Workout-Vorschau; Blöcke mit Farbmarkierung; Trainingsmodus, Pause, Login, „Mehr“, Statistik-Kacheln, Fortschrittsbalken und Reiter einheitlich. Nur Klassen und Markup – Logik, Daten und Abläufe unverändert (418 Tests grün). Commit `eeeeee3`, vom Nutzer getestet und gepusht.
   - **6.2 Trainer-Sessions und nachgetragene Trainings** 🔄 umgesetzt (Wunsch des Nutzers vom 12.11.2026, Konzept `docs/MANUAL_ENTRY.md`, freigegeben): im Kalender an jedem Tag „+ Eintragen“ – Training mit Trainer oder eigenes Workout (immer mit Übungen und Sätzen), Trainer-Termine im Voraus mit Rücksicht in der Wochenplanung, nachgetragene Trainings bearbeiten/löschen mit Neuberechnung der Bestleistungen.
     - **6.2a** ✅ Migration 0010 (`workout_sessions.source/title/coach`, Trainer-Termine in `planned_workouts`, `release_session_records`, `delete_logged_session`, `offer_records`, Delete-Policy für Bestleistungen aus nachgetragenen Trainings; am 12.11.2026 in zurückgerollter Transaktion getestet und eingespielt, Typen neu erzeugt). Logik `src/domain/manualEntry/entry.ts` (Formular-Bearbeitung, Prüfung, Intensität aus RPE, Umwandlung in die Speicher-Nutzlast) und `src/domain/records/recompute.ts` (Bestleistungen über alle Trainings), API `src/api/manualSessions.ts`.
     - **6.2b** ✅ Kalender (Woche und Monat): „+ Eintragen“ an jedem Tag mit Menü – „Training mit Trainer“ und „Eigenes Workout nachtragen“ (heute/Vergangenheit), „Einheit planen (Generator)“ (heute/Zukunft, wie bisher „+ Einheit“). Formular `/calendar/log/:date?type=trainer|manual` (`src/features/manualEntry/`): Art, Titel und Trainer/Studio, Datum, Beginn, Dauer, Schwerpunkt; Übungen aus der Bibliothek mit Suche, Sätze mit den passenden Feldern (kg, Wdh., m, Zeit, kcal), „+ Satz“ übernimmt den letzten Satz, Block, verschieben, entfernen; RPE und Notiz; lokaler Entwurf bis zum Speichern. Danach Bestätigung mit neuen Bestleistungen und „Stufe geschafft!“. Im Kalender: Titel der Trainer-Session, Badges „Trainer“ / „Nachgetragen“.
     - **6.2c** ✅ Trainer-Termine: „+ Eintragen“ → „Trainer-Termin planen“ (heute/Zukunft, `/calendar/appointment/:date`) mit Titel, Trainer/Studio, Uhrzeit, Dauer, Schwerpunkt, Intensität (Vorauswahl HYROX · 60 min · hart). Im Kalender mit Uhrzeit und Badge „Trainer-Termin“ (vergangen: „Noch eintragen“), auf dem Dashboard als „Nächstes Training“. Detailseite: verschieben, „Fällt aus“, bearbeiten, entfernen, **„Als absolviert eintragen“** (Formular vorausgefüllt, Termin wird erledigt, Link zum eingetragenen Training). „Woche neu planen“ behält Trainer-Termine; der Tag gilt als belegt und sein Schwerpunkt fließt in die Verteilung ein (`keptForReplan`). `PlanActions` in eigene Datei verschoben (unverändert).
     - **6.2d** ✅ Trainingsdetails (`/history/:id`): bei nachgetragenen Trainings und Trainer-Sessions „Bearbeiten“ (`/history/:id/edit`, gleiches Formular, gleiche IDs → kein Doppeleintrag) und „Löschen“ (mit Rückfrage). Beim Bearbeiten/Löschen werden die Bestleistungen der betroffenen Übungen aus allen Trainings neu berechnet; ein damit erledigter Trainer-Termin wird beim Löschen wieder offen. Trainings aus dem Trainingsmodus und Simulationen bleiben wie bisher (nur Notiz). Titel, Trainer und Badges „Trainer“ / „Nachgetragen“ auch in Historie und Details. 441 Tests.
   - **6.5 Movement Lab** 🔄 in Arbeit (Wunsch des Nutzers vom 18.11.2026, Konzept `docs/MOVEMENT.md`): ersetzt die Kampfsport-Bibliothek. Mobility-, Bewegungs- und Koordinationsübungen (inspiriert von Kampfsportlern) für HYROX; Übungen und Videos trägt nur der Entwickler ein.
     - **6.5a** ✅ umgesetzt: Migration 0015 (`exercises.movement_groups`, `sync_exercise_library` übernimmt das Feld; am 18.11.2026 in zurückgerollter Transaktion getestet und eingespielt, Typen neu erzeugt). Kategorie `movement`, acht Gruppen (Mobilität, Beinarbeit & Koordination, Bodenbewegungen, Explosivität, Rumpf & Stabilität, Balance & Körpergefühl, Flows, Atmung & Entspannung), Herkunft über `combatSports`, Belastungsvorlagen `movement*`, leere Bibliothek mit Vorlage (`src/data/exercises/movement.ts`). 72 Kampfsport-Drills entfernt (`LIBRARY_VERSION` 5 → in der DB archiviert, Verlauf bleibt), Formular für eigene Drills entfernt, `/combat/…` leitet auf `/movement` um; der eigene Drill „Hook mit Kettlebell“ steht in der Übungsbibliothek HYROX (nur archivierbar). Generator plant `movement`/`combat` nie ein (`MANUAL_ONLY_CATEGORIES`), Tausch nur innerhalb der Kategorie, neue Rolle `movement`. Seiten `/movement` (Suche, Gruppen), `/movement/:group` (Filter Stufe, Herkunft), `/movement/exercise/:slug`, Mobility-Einheit `/movement/training` (Schwerpunkt Regeneration, leicht). Logik `src/domain/movement/` (getestet), `MovementPicker` für 6.5b. Statistik-Gruppe „Movement Lab“. 559 Tests. Commit `75f25e9`.
     - **6.5b** ✅ umgesetzt: Karte „Movement einbauen“ unter „Skill üben“ in der Trainingsvorschau (Generator und geplante Einheiten): Warm-up oder Cool-down wählen, Übungen aus dem Movement Lab suchen und einbauen (untere Dosierung, vor den Skill-Übungen, fehlender Block wird angelegt), einzeln entfernen; Tausch nur gegen Movement-Übungen. Nie in Hauptteil/Kondition, nie während des Trainings. Logik `src/domain/movement/placement.ts` (getestet), `docs/MOVEMENT.md` §5. 566 Tests. Commit `788d5e7`.
     - **6.5c** ✅ umgesetzt (noch ohne erstes Video, da das Movement Lab leer startet): Migration 0016 privater Bucket `movement-videos` (nur angemeldet lesbar, kein Upload aus der App; am 18.11.2026 in zurückgerollter Transaktion getestet und eingespielt). Zuordnung Slug → Datei in `src/features/movement/videos.ts` (getestet). Video stumm in Schleife auf der Übungsseite, „▶ Video“ im Trainingsmodus, 🎥 in Listen und Vorschau. Offline: nach dem ersten Ansehen im Gerätespeicher, Karte „Alle Videos offline speichern“. Komprimierung mit ffmpeg (lokales Werkzeug) und Upload per Supabase-CLI, dokumentiert in `docs/MOVEMENT.md` §6; Testvideo 1,9 MB → 0,5 MB. 569 Tests. Commit `8d1b2f7`.
     - **6.5d** ✅ umgesetzt: erste Übung „Burpee with Plate to the ground overhead“ (Bodenbewegungen, Fortgeschritten, Hantelscheibe) mit Video (`movement-burpee-plate-overhead-1.mp4`, 5,4 s, 540×960, 0,52 MB, im Bucket). Neue Felder `hyroxBenefit` und `techniqueCues` (nur Movement, nur im Code), Übungsseite zeigt „HYROX-Nutzen“ und „Technikhinweise“. `LIBRARY_VERSION` 6. 570 Tests. Commit `8bceb85`.
     - **Weitere Movement-Übungen** (laufend, je Übung ein Commit): Typewriter Push-ups (Rumpf & Stabilität, Erfahren, 0,28 MB); Deep Squat Thoracic Rotation (Mobilität, Einsteiger, 0,23 MB); Übungen 07–16 (180° Squat Jumps, Spiderman Push-ups, Kneeling-to-Squat Dumbbell Rotations, Squat to One-Arm Kick-up, Deep Squat Thoracic Mobility, Push-up to Downward Dog, Push-up to Alternating Sit-through, Hindu Push-ups, Alternating Lunge & Dumbbell Press, Wide-Stance Thoracic Rotation; zusammen 5,1 MB) ; Übungen 17–24 (World's Greatest Stretch mit Rotation, Seated Straddle Leg Lifts, Deep Squat to Kneeling Hip Switch, Seated Straddle Rotational Reach, Sumo Squat to Rotational Lunge, Seated Alternating Hip Rotations, 90/90 Hip Switch mit Vorbeuge, Walkout to Pike Push-up Flow; zusammen 5,2 MB) – `LIBRARY_VERSION` 10, 21 Übungen mit Video. Übungen 04–06 liefert der Nutzer später (vermutlich die Videos Dumbbell Dip & Press, Dumbbell Low to High Chop, Kneeling Side Switch to Overhead Press).
   - **6.6 Freier Tausch** ✅ umgesetzt (Wunsch des Nutzers vom 26.11.2026): Beim Austausch einer Übung (Vorschau, Kalender, laufendes Training) neben „Alle ähnlichen Übungen“ auch „Alle Übungen der Bibliothek durchsuchen“ – mit Umschalter „Ähnliche / Alle Übungen“ und Suche nach Name oder Kategorie. Filter wie im Generator (Geräte, Einschränkungen, ausgeblendet); Movement-Übungen weiterhin nur untereinander. `suggestAlternatives({ scope: 'all' })`, `docs/GENERATOR.md` §4. 572 Tests. Commit `987d499`, gepusht.
   - **6.7 Übung ansehen und selbst dosieren** ✅ umgesetzt (Wunsch des Nutzers vom 05.12.2026): Beim Austausch öffnet ein Tipp auf eine Übung zuerst die Details:
     - Kategorie, Kurzbeschreibung, Ablauf und bei Movement-Übungen das Video.
     - Art wählen: Wiederholungen, Zeit oder Strecke (Kalorien nur bei Kalorien-Übungen).
     - Sätze, Wert, Gewicht (optional) und Pause einstellen, vorbelegt mit dem Vorschlag der App; im Zirkel geben die Runden Sätze und Pausen vor.
     - Unverändert übernommen gilt der Vorschlag der App. Die gewählte Art bestimmt die Erfassung im Training (neues optionales Feld `measurement` am Workout-Eintrag; keine Migration).
     - Gilt in Vorschau, Kalender und laufendem Training.
     - `customDose.ts`, `proposeSwap`, `SwapDetail`, `DoseEditor`, `docs/GENERATOR.md` §4. 583 Tests.
   - **6.8 Geplante Einheit als HYROX-Simulation** ✅ umgesetzt (Wunsch des Nutzers vom 09.12.2026): Jede geplante Einheit (nicht erledigt, nicht vergangen, nicht ausgefallen, kein Trainer-Termin) hat den Link „Stattdessen HYROX-Simulation“ → `/training/simulation?planned=<id>`:
     - Format und Division wählen wie gewohnt; Karte „Statt deiner geplanten Einheit“.
     - Einheit an einem anderen Tag: „Für <Tag> im Plan speichern“ (Einheit wird zur Simulation: Workout aus `buildSimulationWorkout`, Schwerpunkt HYROX, hart, Dauer der Simulation) oder „Stattdessen heute starten“ (Einheit wird auf heute verschoben).
     - Einheit von heute: „Simulation vorbereiten“ startet die Rennuhr; „Nur im Plan speichern“.
     - Gestartet wird mit Verknüpfung zur Einheit (`plannedWorkoutId`) → nach dem Speichern erledigt.
     - Im Plan gespeicherte Simulationen heißen im Kalender „HYROX-Simulation“ und zeigen „Mit Rennuhr absolvieren“ (startet mit demselben Format und derselben Division, erkannt über `simulationChoiceOf`); das gilt jetzt auch für Simulationen des Wettkampfplans, die dadurch ebenfalls als erledigt markiert werden. „Neu erzeugen“/„Ändern“ macht daraus wieder ein normales Workout.
     - Keine Migration. `docs/SIMULATION.md` §2. 585 Tests.
   - **6.4 Kampfsport-Bibliothek** ⏹ am 18.11.2026 durch das Movement Lab ersetzt (Wunsch des Nutzers vom 17.11.2026, frühere Konzeptdatei `docs/COMBAT.md`, jetzt `docs/MOVEMENT.md`).
     - **6.4a** ✅ umgesetzt: Migration 0014 (`exercises.combat_sports`, `exercises.gi_mode`, `sync_exercise_library` übernimmt beide; am 17.11.2026 in zurückgerollter Transaktion getestet und eingespielt, Typen neu erzeugt). Neue Kategorie `combat`, Wertelisten Sportarten/Gi-Modus/Stufen, optionales `loadParams.weightKg`. 72 Bibliotheks-Drills in `src/data/exercises/combat.ts` (je Sportart alle drei Stufen, mind. 8), `LIBRARY_VERSION` 4. Generator plant Drills nie ein, Tausch nur Drill gegen Drill; HYROX-Bibliothek blendet Drills aus; Statistik-Gruppe „Kampfsport“. Seiten `/combat`, `/combat/:sport` (Filter Stufe, BJJ Gi/NoGi), Drill-Detail, Formular für eigene Drills (anlegen, kopieren, bearbeiten, archivieren, wiederherstellen). Logik `src/domain/combat/drills.ts`, `src/features/combat/drillForm.ts` (getestet). 555 Tests. Commit `d4cce05`.
     - **6.4b** ✅ umgesetzt: Kampfsport-Training `/combat/training` (Karte auf `/combat`, „Zum Kampfsport-Training hinzufügen“ auf jeder Drill-Seite): Drills aus allen Sportarten wählen (Suche, Sportart-Filter), je Drill Sätze, Wiederholungen bzw. Dauer, Gewicht und Pause anpassen, Reihenfolge ändern; Ablauf „Drill für Drill“ oder Zirkel mit 2–20 Runden; Auswahl lokal gespeichert. Start im normalen Trainingsmodus, Titel „Kampfsport: …“ in Verlauf und Kalender (neues optionales `GeneratedWorkout.title`, gespeichert über `workout_sessions.title`). Logik `src/domain/combat/workout.ts` (getestet), keine Migration. 564 Tests.
   - **6.3 Wettkampfvorbereitung** ✅ umgesetzt (Test von 6.3d erst ab dem Wettkampftag) (Wunsch des Nutzers vom 15.11.2026, Konzept `docs/RACE_PREP.md`, freigegeben): eigener Wettkampf Singles Open Männer im Jänner 2027, 3–4 Tage (nicht Mo/Mi), noch ohne Zielzeit.
     - **6.3a** ✅ vom Nutzer gesehen und gepusht: Migration 0011 `races` (+ `planned_workouts.race_session_type`; am 15.11.2026 in zurückgerollter Transaktion getestet und eingespielt, Typen neu erzeugt). Logik `src/domain/race/` – Varianten mit gültigen Kombinationen und Gewichten (`variant.ts`), Eingabeprüfung (`race.ts`), Phasen Aufbau/Spezifisch/Entlastung (3 : 1)/Tapering/Wettkampfwoche/Erholung, höchstens 16 Wochen (`phases.ts`). Seite **„Wettkampf“** (`/race`, über „Mehr“ und Dashboard): anlegen (Name, Datum, Format, Kategorie, Wertung, Trainingstage, mögliche Wochentage, optionale Zielzeit), Übersicht mit Countdown, Phase der Woche mit Ziel, Wochenplan der Phasen, Stationen und Gewichte, bearbeiten, absagen. Dashboard: Countdown-Karte. Kalender: Phase über der Woche, Wettkampftag markiert (Woche und Monat). 469 Tests.
     - **6.3d** ✅ umgesetzt und gepusht, Test durch den Nutzer ab dem Wettkampftag: Ergebnis eintragen ab dem Wettkampftag (Gesamtzeit, optional 16 Zwischenzeiten), Abschluss über `complete_race` (Migration 0013, am 16.11.2026 in zurückgerollter Transaktion getestet und eingespielt); bei Singles neue HYROX-Bestzeit im Profil. Abgeschlossener Wettkampf bleibt bis Ende der Erholungswoche aktuell (`fetchCurrentRace`, `isCurrentRace`), damit der Kalender die Erholung plant. Ansicht danach mit Auswertung und „Neuen Wettkampf anlegen“ (`RaceResult.tsx`, `src/domain/race/result.ts`, `docs/RACE_PREP.md` §7a). 544 Tests.
     - **6.3c Teil 2** ✅ umgesetzt, vom Nutzer bestätigt und gepusht: „Warum diese Woche?“ (Phase, Schlüsseleinheit mit Begründung, Besonderheit) auf der Wettkampf-Seite und im Kalender; sechs Lernkarten „Wettkampf-Wissen“, je Phase freigeschaltet (`src/domain/race/learn.ts`, `LearnCards.tsx`, `docs/RACE_PREP.md` §6b). 538 Tests.
     - **6.3c Teil 1** ✅ umgesetzt und gepusht (Nutzer: „wird passen“): Einstiegstest, Zielzeit-Schätzung und Zieltempo (`docs/RACE_PREP.md` §6a). Woche 1 des Plans mit Simulation „Kurz“ statt Kompromiss-Lauf; 1-km-Lauftest als eigenes Training von der Wettkampf-Seite (`src/domain/race/runTest.ts`). Schätzung als Bereich aus der aussagekräftigsten Simulation der letzten 12 Wochen, sonst aus der 1-km-Bestzeit (`src/domain/race/estimate.ts`); Doubles/Staffel angepasst. Karte „Zielzeit und Tempo“ (`RaceTargetCard.tsx`): Einstiegstest-Status, Schätzung mit Quelle, „als Zielzeit übernehmen“, Renntempo, Roxzone, Stationszeit und Richtzeiten je Station. Renntempo aus der Zielzeit als Hinweis in Kompromiss-Lauf, Laufintervallen, Dauerlauf und Simulation. Simulation-Setup übernimmt `?format=short`. Keine Migration. Generator-Version `rules-1.2.1`. 534 Tests.
     - **6.3b** ✅ umgesetzt, vom Nutzer getestet und gepusht: Wochenplan im Wettkampfmodus. Neue Vorlagen im Generator (`src/domain/generator/raceTemplates.ts`, `docs/GENERATOR.md` §5d): Kompromiss-Lauf (1 km + Station im Zirkel), Laufintervalle, lockerer Dauerlauf, Stationskraft (offizielle Stationen mit Anteil des Wettkampfgewichts), Aktivierung; Simulation aus dem Simulationsformat. Einheiten je Phase und Variante in `src/domain/race/sessions.ts`: Aufbau mittel mit 80 % Gewicht, Spezifisch hart mit 100 % (Pro-Stationskraft 110 %) und jede 2. Woche Simulation (Kurz → Hälfte 1 → Hälfte 2 → Komplett), Entlastung 3 Einheiten kürzer und mittel mit 70 %, Tapering kurz und knackig, Wettkampfwoche 2 × Aktivierung bis zwei Tage vorher, danach Erholung; Dauerlauf +10 % je Belastungswoche bis 60 min; Pro → Kraft zuerst, Staffel → Tempo zuerst, Doubles/Staffel Intervalle schon im Aufbau hart. „Woche planen“ plant in Wochen des Plans nur auf die möglichen Wochentage; Trainer-Termine und Erledigtes ersetzen die Einheit mit gleichem Schwerpunkt. Migration 0012: `replace_week_plan` speichert `race_session_type` (am 16.11.2026 in zurückgerollter Transaktion getestet und eingespielt). Kalender, Dashboard und Detailseite zeigen „Kompromiss-Lauf“ usw. mit Badge „Wettkampfplan“; „Neu erzeugen“ behält Art, Phase und Gewichte; geplante Simulation mit Link zur Rennuhr. Wettkampf-Seite: Einheiten der Woche und Link „Woche planen“. Training (Generator): Hinweis auf den Wettkampfmodus. Generator-Version `rules-1.2.0`. 513 Tests.
1. Mögliche Erweiterungen (optional, Reihenfolge nach Nutzen):
   1. Tempo-Vorgaben für Laufen/Rudern/SkiErg aus dem Verlauf (Pace-Progression im Generator)
   2. ~~HYROX-Simulation~~ → Schritt 6.1
   3. Import der JSON-Sicherung (Wiederherstellung)
   4. Kalorien im Trainingsverlauf speichern und auswerten (z. B. Assault Bike)
   5. Studio-Test der Gerätefunktionen (Wake Lock, Vibration, Timer im Hintergrund) – `docs/CHECKLIST.md` §4
   6. Supabase: Site URL auf die Cloudflare-Adresse setzen (2 Minuten, im Dashboard)
2. Schritt 2.8 Dashboard ✅ umgesetzt: Begrüßung mit Datum, Hinweis „Training läuft", nächstes Training (laut bevorzugten Wochentagen – Wochenplan folgt in Phase 3), „Workout generieren", „Training starten" (startet das zuletzt erzeugte Workout direkt), diese Woche (Einheiten / Ziel, Minuten, Wochenleiste mit trainierten und bevorzugten Tagen), Trainingsbelastung (Einordnung + Werte, ab 2 Wochen Verlauf), letzte 3 Trainings, letzte 3 Bestleistungen. Berechnungen in `src/features/dashboard/stats.ts` (getestet). Startlogik gemeinsam mit dem Generator (`useStartTraining`). Commit `cc1751f`, vom Nutzer getestet.
3. Erledigt – Schritt 2.7 Trainingsmodus & Speichern:
   - **2.7a** ✅ Migration 0004 (`workout_sessions`, `session_exercises`, `session_sets`, FK für `personal_records.session_id`) + `save_workout_session()` (idempotent, in zurückgerollter Transaktion getestet). Trainingsablauf als reine Funktionen (`src/domain/session/`): Start aus generiertem Workout, Reihenfolge inkl. Zirkel, Abhaken mit Übernahme der Vorgabe, Pausentimer per Zeitstempel, Sätze hinzufügen/entfernen, Überspringen, Tauschen (nur unbegonnene Übungen), Pausieren, Beenden, Auswertung. Rekorderkennung (`src/domain/records/detect.ts`), Speicher-Nutzlast. 30 neue Tests. Commit `e4fae64`.
   - **2.7b** ✅ umgesetzt: Trainingsmodus `/training/active` (Vollbild): Trainingszeit, Pause/Fortsetzen, Fortschritt, aktueller Satz mit Ziel, Progressionshinweis und Anleitung, große Zahlenfelder mit ± (Gewichtsstufe je Gerät), Zeitfeld m:ss, Arbeitstimer (Countdown bzw. Stoppuhr, Zeit wird eingetragen), optionale Satz-RPE, „Satz geschafft" übernimmt die Vorgabe, Satzpause mit ±15 s, Vibration am Ende, Bildschirm bleibt an (Wake Lock), Vorschau „Als Nächstes", Übersicht aller Sätze zum Springen, + Satz, Tauschen (nur unbegonnene Übungen), Überspringen. Abschluss: Zusammenfassung, Gesamt-RPE, Notizen, Speichern (idempotent, 2 automatische Wiederholungen), „Doch weiter trainieren", „Training verwerfen" (mit Rückfrage, zurück zur Training-Seite; das erzeugte Workout bleibt zum erneuten Start), Bestätigung mit neuen Bestleistungen. Start aus der Generator-Vorschau, Hinweis „Laufendes Training fortsetzen". Alles lokal gesichert bis zum erfolgreichen Speichern. Commits `506686e`, `f5d2922`, vom Nutzer getestet und gepusht.
   - **2.7c** ✅ umgesetzt: Verlauf der letzten 90 Tage (`src/api/history.ts`, `useTrainingHistory`) fließt in den Generator (Gewichtsvorschläge, Ermüdung, Abwechslung, Belastung, Stationsabdeckung) und in den Austausch im Training. „Letztes Mal (Datum): 3 × 5 Wdh. · 100 kg" im Trainingsmodus. Profilseite zeigt Bestleistungen aus Trainings als gesperrte Felder mit Datum. Fehler beim Laden des Verlaufs: Hinweis, Workouts werden ohne Verlauf erstellt. Commit `d77f6e1`, vom Nutzer getestet.
4. Erledigt – Schritt 2.6 Trainingsgenerator:
   - **2.6a** ✅ Grundlagen in `src/domain/`: Typen (`generator/types.ts`), alle Stellschrauben (`generator/config.ts`), Zufallsgenerator mit Seed (`random.ts`), Tagesform (`readiness/`), Trainingsbelastung sRPE akut/chronisch (`load/trainingLoad.ts`), Muskelermüdung (`load/muscleFatigue.ts`), Zeitschätzung (`duration/estimate.ts`). 49 Tests. Commit `4ca67df`.
   - **2.6b** ✅ Generator-Kern: Vorlagen je Schwerpunkt mit Rollen und Zirkeln, Bewertung/Auswahl per Seed, Dosierung inkl. Gewichtsvorschlag (doppelte Progression), Zeitanpassung mit Rücksetzen und Stellknöpfen, Erklärung, Übungsaustausch (`suggestAlternatives`, `swapExercise`), Zod-Schema für das Ergebnis, Schnittstelle `WorkoutGenerator`. Pflichttests 1–4 aus SPEC §15 + Determinismus u. a. (39 Tests). Belastungstest mit 24 000 Workouts: 0 Abweichungen über ±10 %. Details: `docs/GENERATOR.md` §5a. Commit `ef8c233`.
   - **2.6c** ✅ umgesetzt: Generator-Seite `/training`: Formular (Schwerpunkt, Dauer, Intensität, Tagesform; optional Muskelgruppen, HYROX-Stationen, heute fehlende Geräte), Vorschau nach Blöcken mit Zirkel-Runden, Sätzen, Gewicht, Pausen und Progressionshinweisen, „Warum dieses Training?", Recovery-Hinweis, „Neu erzeugen", „Anpassen", Austausch je Übung. Workout wird lokal gesichert. „Training starten" bis 2.7 deaktiviert. Verlauf ist bis 2.7 leer (keine gespeicherten Trainings). Commit `a180b7b`, vom Nutzer getestet.
3. Erledigt – Schritt 2.5 Onboarding & Profil:
   - **2.5a** ✅ Code fertig: Migration 0003 (`body_measurements`, `personal_records`, `profiles.hyrox_best_time_sec`, `save_profile()`), Wertelisten (`src/domain/profile/vocabulary.ts`), 8 Bestleistungs-Vorlagen (`src/domain/records/presets.ts`), Zod-Schema mit Altersprüfung, Standardwerte, Umwandlung für `save_profile`, Zeit-Hilfen (`4:05` ⇄ Sekunden), Tests. Migration eingespielt, `save_profile` in zurückgerollter Transaktion getestet. Commit `8886d97`.
   - **2.5b** ✅ umgesetzt: Onboarding `/onboarding` in 5 Schritten (Über dich, Hintergrund inkl. Bestleistungen, Ziele, Trainingsbedingungen, Vorlieben). Prüfung je Schritt, Entwurf wird lokal gesichert, Speichern über `save_profile`. `RequireOnboarding` leitet alle Hauptbereiche zum Onboarding, solange es offen ist. Neue UI-Bausteine: ChoiceChips, OptionCards, Stepper, RangeField, TextArea. Begrüßung im Dashboard mit Namen. Commit `69dbec4`, vom Nutzer getestet und gepusht.
   - **2.5c** ✅ umgesetzt: Profilseite `/profile` (über „Mehr") mit allen Abschnitten des Onboardings auf einer Seite. Speichern nur bei Änderungen, „Verwerfen", Warnung beim Verlassen mit ungespeicherten Änderungen. Gewicht/Körperfett leer mit Hinweis auf den letzten Wert; eine Eingabe legt einen neuen Messwert für heute an. Daten werden parallel geladen (`fetchProfileDetails`) und nicht automatisch überschrieben, solange man bearbeitet. Commit `058512a`, vom Nutzer getestet.
3. Erledigt – Schritt 2.4 Übungsbibliothek:
   - **2.4a** ✅ Datenmodell (`src/data/exercises/`), Wertelisten mit deutschen Bezeichnungen, Zod-Schema, Tests, 63 Übungen (28 HYROX, 15 Warm-up, 11 Mobility, 9 Cool-down/Regeneration). Commit `ed087cb`.
   - **2.4b** ✅ +148 Übungen → **211** (Unterkörper 33, Push 24, Pull 23, Rumpf 21, Explosiv/Ganzkörper 22, Ausdauer 25). `LIBRARY_VERSION` = 2. Tests: mind. 200 Übungen, alle Kategorien vertreten. Commit `f29f55f`.
   - **2.4c** ✅ Migration 0002 (`exercises`, RLS, kein DELETE) + `sync_exercise_library()` angewendet, in zurückgerollter Transaktion getestet. App gleicht nach dem Login einmal pro Sitzung ab (`src/api/exerciseLibrary.ts`, `useLibrarySync`) und zeigt nur bei Fehlern einen Hinweis. Commit `09fef07`.
   - **2.4d** ✅ Bibliotheksseite `/exercises` (Suche ohne Umlaut-Probleme, Kategorie-Chips, Muskel- und Gerätefilter, Filter bleiben in der Adresse erhalten) und Detailseite `/exercises/:slug` (Ausführung, Belastung, Muskeln, Geräte, Alternativen). Erreichbar über „Mehr". Commit `e2e7d9d`; vom Nutzer lokal und am Handy getestet (211 Übungen sichtbar).

**Prüfergebnis Supabase (20.10.2026):** Migration lokal = remote. `profiles` und `training_goals` mit aktivem RLS und je 3 Policies (select/insert/update, `to authenticated`, `auth.uid() = user_id`). `anon` hat keine Tabellenrechte, Lesen/Schreiben ohne Login liefert HTTP 401. Registrierung deaktiviert (Signup liefert `signup_disabled`), anonyme Anmeldung aus, 1 bestätigtes Konto vorhanden.

---

## 10. Technische Entscheidungen

| Datum | Entscheidung | Begründung |
|---|---|---|
| 16.10.2026 | Entwicklung unter Windows 11 mit PowerShell und VS Code | Vorhandene Umgebung des Nutzers |
| 16.10.2026 | Projektordner `C:\Users\Felix\dev\hyrox-coach` (außerhalb von OneDrive) | OneDrive-Synchronisierung von `node_modules` verursacht Probleme |
| 16.10.2026 | Zeilenenden LF via `.gitattributes` und VS Code `files.eol` | Einheitlich über Windows und Linux-Hosting, keine Phantom-Änderungen |
| 16.10.2026 | Hauptbranch `main`, Conventional Commits mit deutscher Beschreibung | Standard, gut lesbare Historie |
| 16.10.2026 | `docs/SPEC.md` ist die maßgebliche Anforderungsquelle; `PROJECT.md` dokumentiert Stand und Entscheidungen | Keine doppelte Pflege der Anforderungen |
| 16.10.2026 | UI auf Deutsch, Bezeichner im Code auf Englisch | Spezifikation verlangt deutsche UI; englische Bezeichner sind Standard in Bibliotheken und Doku |
| 19.10.2026 | Smartphone ist das Hauptgerät; alle Ansichten werden zuerst für Handygröße entworfen | Wunsch des Nutzers |
| 19.10.2026 | Entwicklung am PC; Test am Handy per Heimnetz (`npm run dev -- --host`) und per Deployment | Claude Code arbeitet auf dem PC; PWA wird über den Browser installiert |
| 19.10.2026 | Deployment (Cloudflare Pages) und PWA-Grundlage schon in Schritt 2.2 statt Phase 4 | App von Anfang an echt am Handy nutzbar; Installation braucht HTTPS |
| 19.10.2026 | Eigene Kalenderansicht statt FullCalendar | Kleiner, am Smartphone besser anpassbar, nur einfache Funktionen nötig |
| 19.10.2026 | Zusätzliche Bibliotheken: React Router, TanStack Query, Zod, date-fns, vite-plugin-pwa | Bewährte Standards; vom Nutzer freigegeben |
| 19.10.2026 | Planung in eigenen Dokumenten unter `docs/` | `PROJECT.md` bleibt übersichtlich |
| 19.10.2026 | Kein eigenes Backend; Sicherheit über Supabase Auth + RLS; Speichervorgänge mit mehreren Tabellen als RPC-Funktionen (`security invoker`) | Einfach, kostenlos, atomar |
| 19.10.2026 | Client-generierte UUIDs für Trainingsdaten; Speichern per Upsert | Idempotenz, keine Doppeleinträge |
| 19.10.2026 | Laufendes Training als lokaler Entwurf (`localStorage`), keine allgemeine Offline-Sync in V1 | Kein Datenverlust bei schlechtem Netz, ohne Konfliktlogik |
| 19.10.2026 | Jede Tabelle hat eine eigene `user_id`-Spalte; Auswahlwerte als `text` + `check` statt Enums | Einfache RLS-Policies; leichter migrierbar |
| 19.10.2026 | Übungsbibliothek im Code mit stabilen Slugs und Versionsnummer; Sync per Upsert, entfernte Übungen werden archiviert; eigene Übungen unberührt | Historie bleibt erhalten, Pflege im Code bleibt einfach |
| 19.10.2026 | Übungsbibliothek (2.4) vor Onboarding (2.5) | Onboarding verweist auf Übungen (Präferenzen, Bestleistungen) |
| 19.10.2026 | Generator deterministisch mit Seed; Schwellenwerte zentral in `config.ts`; Interface `WorkoutGenerator` für spätere KI-Variante | Testbar, anpassbar, erweiterbar |
| 19.10.2026 | Trainingsbelastung nach sRPE-Methode (RPE × Minuten) | Einfach, etabliert, ohne Zusatzgeräte |
| 19.10.2026 | Design: Akzent Lime (`#C6F432`), Orange für HYROX/Warnungen; Schriften lokal ausgeliefert | Sportlich, kontrastreich; keine externen Abrufe |
| 19.10.2026 | Versionen beim Setup: Vite 8, React 19, TypeScript 7, Tailwind 4, React Router 8, TanStack Query 5, Vitest 5 | Aktuelle stabile Versionen laut `create-vite` 9.3 / npm |
| 19.10.2026 | oxlint statt ESLint, dazu Prettier (ohne Semikolons, einfache Anführungszeichen); `*.md` von Prettier ausgenommen | Standard der aktuellen Vite-Vorlage, schnell; Doku-Tabellen bleiben unverändert |
| 19.10.2026 | Zusätzliche strenge TS-Optionen: `noUncheckedIndexedAccess`, `noImplicitOverride` | Fängt Zugriffe auf möglicherweise fehlende Array-/Objekt-Einträge ab |
| 19.10.2026 | Import-Alias `@/` → `src/` | Kurze, stabile Importpfade |
| 19.10.2026 | React Router v8: `RouterProvider` aus `react-router/dom`, alles andere aus `react-router` | Vorgabe von v8 (Paket `react-router-dom` entfernt) |
| 19.10.2026 | Icons als eigene kleine SVG-Komponenten (`src/components/icons.tsx`) statt Icon-Bibliothek | Wenige Icons nötig; keine zusätzliche Abhängigkeit |
| 19.10.2026 | Tab-Routen: `/`, `/training`, `/calendar`, `/stats`, `/more` | Kurz und eindeutig; Unterseiten folgen jeweils darunter |
| 19.10.2026 | PWA: vite-plugin-pwa 2 mit `generateSW` und `registerType: 'autoUpdate'`; Hochformat, `standalone` | Minimaler Aufwand; ein Update-Hinweis folgt in 4.2 |
| 19.10.2026 | App-Icons als PNG aus `public/app-icon.svg`, einmalig erzeugt (sharp im Scratch-Ordner, keine Projektabhängigkeit) | Kein schweres natives Paket im Projekt |
| 19.10.2026 | Cloudflare Pages: `.node-version` (24), `public/_headers` (Caching für `/assets/*`, Sicherheits-Header); SPA-Fallback automatisch, weil keine `404.html` existiert | Reproduzierbarer Build, schnelle Ladezeiten |
| 20.10.2026 | Supabase-CLI als Entwicklungsabhängigkeit (`npx supabase …`, Skripte `db:push`, `db:types`); Migrationen mit Zeitstempel im Dateinamen | Versionierte, reproduzierbare DB-Änderungen ohne Docker |
| 20.10.2026 | Umgebungsvariable `VITE_SUPABASE_PUBLISHABLE_KEY` (neuer publishable Key, alter anon Key ebenfalls zulässig); Prüfung mit Zod beim Start, geheime Schlüssel werden abgelehnt, bei Fehlern erscheint eine Konfigurationsseite | Aktuelle Supabase-Benennung; Schutz vor versehentlich veröffentlichten Geheimnissen |
| 20.10.2026 | Supabase-Client wird in `main.tsx` erzeugt und per React-Kontext (`useSupabase`) bereitgestellt; Anmeldestatus über `AuthProvider`/`useAuth` | Keine globale Variable, testbar, klare Abhängigkeit |
| 20.10.2026 | Abmelden nur auf dem aktuellen Gerät (`scope: 'local'`); beim Abmelden wird der Query-Cache geleert | Laptop bleibt angemeldet, wenn man sich am Handy abmeldet; keine fremden Daten im Cache |
| 20.10.2026 | Tabellenrechte explizit: `anon` hat keinen Zugriff, `authenticated` nur `select/insert/update` (kein `delete`) auf Profil und Ziele, zusätzlich RLS mit `auth.uid()` | Doppelte Absicherung, unabhängig von Supabase-Standardrechten |
| 20.10.2026 | `supabase/config.toml` (nur lokale Supabase-Umgebung): Registrierung aus, Mindestlänge Passwort 12 | Gleiche Regeln wie im Cloud-Projekt, das im Dashboard konfiguriert wird |
| 20.10.2026 | Übungsbibliothek: `vocabulary.ts` (Wertelisten + deutsche Bezeichnungen), `schema.ts` (Zod, strikt, Typen daraus abgeleitet), eine Datei je Bereich, `index.ts` mit `LIBRARY_VERSION` und Pflegeanleitung | Alles an einer Stelle, Tippfehler werden durch Tests sofort gefunden |
| 20.10.2026 | Übungen haben `trainingTypes` (Liste statt Einzelwert); neue Trainingstypen `stability`, `coordination`; neue Bewegungsmuster `jump`, `mobility`; neue Messarten `weight_distance` (z. B. Sled Push) und `weight_time` (z. B. Farmers Hold) | Viele Übungen dienen mehreren Zielen (z. B. Kraft und Muskelaufbau); HYROX-Stationen brauchen Gewicht × Strecke |
| 20.10.2026 | `hyroxStation` nur bei echten Stationsübungen und direkten Varianten; Kombinationen und Vorbereitungsübungen ohne Station | Die Stationsabdeckung im Generator soll nur echtes Stationstraining zählen |
| 20.10.2026 | Übungsnamen auf Deutsch; etablierte Fachbegriffe (Sled Push, Wall Balls, Burpee …) bleiben englisch | So, wie sie im Studio und bei HYROX genannt werden |
| 20.10.2026 | Migrationen wendet Claude per `npx supabase db push --linked` an (vorher `--dry-run`); Datenbankfunktionen werden in zurückgerollten Transaktionen gegen das Cloud-Projekt getestet | CLI braucht kein DB-Passwort mehr (temporäre Login-Rolle); Tests ohne Spuren in den echten Daten |
| 20.10.2026 | Bibliotheks-Abgleich nur, wenn die gespeicherte `library_version` kleiner als `LIBRARY_VERSION` ist; einmal pro Sitzung über TanStack Query | Die ca. 470 KB große Übungsliste wird nicht bei jedem Start übertragen |
| 20.10.2026 | App liest Übungen aus der Datenbank (nicht direkt aus dem Code) und prüft jede Zeile mit dem Zod-Schema | Eigene Übungen und Präferenzen sind nur in der Datenbank vorhanden; ungültige Zeilen werden übersprungen statt die App abstürzen zu lassen |
| 20.10.2026 | Filter der Bibliothek in der Adresse (Query-Parameter), Übungen per Slug adressiert (`/exercises/hyrox-sled-push`) | Zurück-Navigation behält die Filter; lesbare, stabile Adressen |
| 20.10.2026 | Native Auswahlfelder (`<select>`) für Muskel- und Gerätefilter | Am Smartphone öffnet sich die gewohnte System-Auswahl |
| 21.10.2026 | Eine Datenbankfunktion `save_profile` für Onboarding und Profilseite statt `complete_onboarding` | Ein Speicherweg, atomar, idempotent; Onboarding-Abschluss wird beim ersten Speichern gesetzt |
| 21.10.2026 | Körperwerte: höchstens ein Eintrag pro Tag; Bestleistungen: manuelle Einträge löschbar, Rekorde aus Trainings von Hand nie überschreibbar | Keine Dubletten; echte Trainingsleistungen haben Vorrang vor Schätzungen |
| 21.10.2026 | 8 manuelle Bestleistungen im Onboarding (Kniebeuge/Kreuzheben/Bankdrücken 1 Wdh., Klimmzüge, 1 km, 5 km, 1000 m Rudern, 1000 m SkiErg) + HYROX-Bestzeit im Profil | Häufigste Referenzwerte für HYROX- und Krafttraining; weitere kommen automatisch aus Trainings |
| 21.10.2026 | Formular als Text-Entwurf (`ProfileDraft`), Prüfung erst beim Weiter/Speichern; Zahlen mit Komma oder Punkt, Zeiten als m:ss bzw. h:mm:ss | Natürliche Eingabe am Handy, klare Fehlermeldungen je Feld |
| 21.10.2026 | Onboarding-Entwurf in localStorage (je Nutzer), wird nach erfolgreichem Speichern gelöscht | Kein Datenverlust bei Neuladen oder App-Wechsel während der Einrichtung |
| 21.10.2026 | Körpergewicht im Onboarding Pflicht, auf der Profilseite optional (nur bei Eingabe neuer Messwert) | Startwert für Statistiken; später kein Zwang zum erneuten Eintragen |
| 21.10.2026 | Profilseite als eine lange Seite mit Karten statt Schritten; Speichern-Leiste klebt über der Bottom-Navigation | Gezieltes Ändern einzelner Angaben ohne Durchklicken |
| 21.10.2026 | Generator: Rollen je Übung, Zirkel-Blöcke mit Runden, Zeitanpassung über Sätze/Übungen + Stellknöpfe (Grundlage, Einfahren 5–12 min, Ausfahren), intern ±8 % | Zuverlässig ±10 % in allen Kombinationen, ohne das Warm-up als Zeitpuffer zu missbrauchen |
| 21.10.2026 | Gewünschte HYROX-Stationen werden verbindlich eingeplant (sofern möglich) | Ein ausdrücklicher Wunsch soll nicht vom Zufall abhängen |
| 21.10.2026 | Gewichtsvorschläge nur aus eigener Leistung: +5 kg (Langhantel Unterkörper) bzw. kleinste Stufe, max. +5 %, Halten bei RPE > 8, −7,5 % nach zweimal deutlich verfehltem Ziel, −10 % bei sehr niedriger Tagesform | Konservativ und nachvollziehbar laut Spezifikation |
| 21.10.2026 | Laufendes Training als reine Zustandsfunktionen (`domain/session`) mit übergebener Zeit und ID-Erzeugung; Timer über Zeitstempel | Vollständig testbar; Timer stimmen auch nach Hintergrund/Neuladen |
| 21.10.2026 | Abhaken ohne Eingabe übernimmt die Vorgabe („wie geplant geschafft") | Am Handy im Studio schnell: nur Abweichungen müssen eingetippt werden |
| 21.10.2026 | Übungen nur austauschbar, solange kein Satz abgehakt ist | Eine gespeicherte Übung bleibt eindeutig einer Übung zugeordnet |
| 21.10.2026 | Rekorde entscheidet die Datenbank („nur wenn besser"); die App liefert je Bedingung die beste Leistung des Trainings | Idempotent und unabhängig davon, was die App gerade im Cache hat |
| 21.10.2026 | Abschluss und Speichern bereits in 2.7b (statt 2.7c) | Ein vollständiges Training ist damit direkt testbar |
| 21.10.2026 | Trainingsmodus als eigene Vollbild-Route außerhalb des App-Rahmens; laufendes Training in localStorage bis zum erfolgreichen Speichern | Kein Datenverlust; Navigation lenkt im Studio nicht ab |
| 21.10.2026 | Zahlenfelder zeigen die Vorgabe als Platzhalter; ± startet bei der Vorgabe; Gewichtsschritt je Gerät (Langhantel 2,5 / Kurzhantel 1 / Kettlebell 2 kg) | Schnelle Bedienung mit einer Hand |
| 23.10.2026 | Dashboard: „Nächstes Training" aus den bevorzugten Wochentagen, bis der Wochenplan (Phase 3) echte geplante Einheiten liefert; deutlich gekennzeichnet | Ehrliche Anzeige statt leerem Platzhalter |
| 23.10.2026 | Spontane Einheiten gehören zu keinem Wochenplan (`week_plan_id = null`) und überstehen jede Neuplanung; sie zählen nicht zum Wochenziel, belegen aber ihren Tag | „Zusätzliche" Einheit laut SPEC – soll nicht durch „Neu planen" verschwinden |
| 23.10.2026 | Verschieben nur innerhalb derselben Woche und ab heute | Eine Einheit bleibt Teil ihres Wochenplans; Vergangenheit bleibt unverändert |
| 23.10.2026 | Geplantes Training eines anderen Tages starten → Einheit wird vorher auf heute verschoben | Kalender zeigt, wann tatsächlich trainiert wurde |
| 23.10.2026 | Workouts für spätere Tage werden mit dem Mittag dieses Tages als Zeitpunkt erzeugt, für heute mit der aktuellen Uhrzeit | Ermüdung/Belastung passend zum Trainingstag; deterministisch wie der Wochenplan |
| 23.10.2026 | Recharts 3.10 für Diagramme (vom Nutzer freigegeben); Statistik-Seite per `lazy` im Router eigenes Paket (≈ 116 KB gzip) | Vorgabe der Spezifikation; Die übrigen Seiten laden die Diagramm-Bibliothek nicht mit |
| 23.10.2026 | Diagramme: eine Reihe in Akzentfarbe, Vergleichswert („geplant") in Grau; keine zweite y-Achse; jede Grafik mit Tabellenansicht | Lesbar auf dem dunklen Hintergrund, auch bei Farbsehschwäche (geprüft) |
| 23.10.2026 | Kraftfortschritt über geschätztes 1RM (Epley, ≤ 12 Wdh.), Ausdauer nur bei gleicher Strecke | SPEC §9: Vergleichbares vergleichen |
| 30.10.2026 | Höchstens ein Check-in pro Tag (Client-ID, erneutes Speichern aktualisiert); Score in der App berechnet | Keine widersprüchlichen Tageswerte; Logik testbar in `domain/readiness` |
| 30.10.2026 | Check-in wirkt nur auf Einheiten von heute, geplante Einheiten werden nicht automatisch geändert – nur Hinweis mit Knopf | Nutzer behält die Kontrolle über den Plan |
| 30.10.2026 | Eigene Übungen werden archiviert, nie gelöscht; Bibliotheksübungen nur über Präferenz oder Kopie änderbar | Historie bleibt vollständig; der Bibliotheksabgleich überschreibt keine Nutzeränderungen |
| 30.10.2026 | Eigene Übungen ohne Pflicht zu Beschreibung/Ausführung (gelockertes Schema nur für `source = 'custom'`) | Schnelles Anlegen am Handy; Bibliothek bleibt streng geprüft |
| 30.10.2026 | Laptop-Layout ab `md` (768 px) mit Seitenleiste; Vollbildseiten (Training, Onboarding, Login) bleiben schmal und mittig | Lesbare Zeilenlängen; Trainingsmodus bleibt auf Bedienung mit einer Hand ausgelegt |
| 04.11.2026 | Skill-Ziele: Wochenverteilung bleibt, Skill-Block ≤ 15 % der Dauer (max. 15 min), höchstens 3 aktive Ziele, Kraft/Balance nach dem Warm-up, Beweglichkeit im Cool-down | Wunsch des Nutzers: Ziele verfolgen, ohne HYROX-, Kraft- und Ausdauertraining zu vernachlässigen |
| 04.11.2026 | Skills und Stufen im Code (wie die Übungsbibliothek), in der Datenbank nur Auswahl und Fortschritt | Inhalte versionierbar und testbar; keine Datenpflege in der App nötig |
| 05.11.2026 | Skill-Progressionen als eigene Übungskategorie „skill"; Grundübungen (Klimmzug, Hollow Hold, Couch Stretch …) bleiben in ihrer Kategorie | Generator wählt nach Kategorie – Skill-Übungen kommen nur über den Skill-Block ins Training, das Haupttraining bleibt unverändert; keine Migration nötig (Kategorie ist Text) |
| 05.11.2026 | Nicht messbare Stufen (Spagat-Höhe, Box-Höhe, Back Flip) mit Kriterium „manual" – Bestätigung von Hand | Ehrlich statt geraten; Back Flip nie automatisch „geschafft" |
| 05.11.2026 | Skill-Fortschritt als „Anzahl geschaffter Stufen" plus Verlauf je Stufe; Änderungen nur über `set_skill_progress` (atomar) | Einstufung, Korrektur nach unten und spätere automatische Erkennung nutzen denselben Weg; Datum jeder Stufe bleibt für Abzeichen erhalten |
| 06.11.2026 | Skill-Block: nur die tatsächlich geplante Skill-Zeit geht vom Haupttraining ab; von Hand eingebaute Skills kommen zur Dauer dazu. Beweglichkeits-Skills auch von Hand ins Cool-down, nicht ins Warm-up | Haupttraining bleibt vollständig; statisches Dehnen vor dem Training ist ungünstig |
| 08.11.2026 | Redesign „Premium Dark“ nur über Tokens, gemeinsame Bausteine und Klassen – keine Änderung an Logik, Daten oder Abläufen (`docs/DESIGN.md`) | Wunsch des Nutzers nach einer hochwertigen Optik ohne Funktionsverlust; zentrale Tokens halten das Design einheitlich |
| 06.11.2026 | HYROX-Simulation als normales Training (je Abschnitt eine Übung mit Zeit) plus Tabelle `hyrox_simulations` mit Zwischenzeiten; Roxzone zählt zum Lauf; Division beim Start | Verlauf, Kalender, Ermüdung und Bestleistungen funktionieren ohne Sonderfälle; Vergleiche über alle Simulationen ohne den ganzen Verlauf zu laden; Entscheidungen des Nutzers |
| 06.11.2026 | Erkannte Skill-Stufen werden nicht automatisch eingetragen, sondern mit einem Tipp bestätigt | Wiederholungen mit Hilfe oder unsauberer Technik sollen nicht zählen; der Nutzer behält die Kontrolle |
| 06.11.2026 | Austausch aus allen ähnlichen Übungen der Bibliothek (5 Vorschläge + Suche); Skill-Übungen nur gegen Skill-Übungen | Wunsch des Nutzers nach mehr Auswahl, ohne unpassende Übungen anzubieten |
| 26.11.2026 | Austausch zusätzlich gegen jede Übung der Bibliothek (auch Skills); Geräte-, Einschränkungs- und Ausblende-Filter bleiben, Movement nur untereinander | Wunsch des Nutzers: auch Übungen ohne ähnlichen Effekt wählen können, z. B. bei fehlender Lust; Sicherheit und Movement-Regel (nur Warm-up/Cool-down) bleiben |
| 05.12.2026 | Beim Austausch eigene Dosierung (Wiederholungen/Zeit/Strecke, Sätze, Gewicht, Pause); unverändert gilt der Vorschlag der App; Erfassung je Workout-Eintrag überschreibbar statt Messart der Übung zu ändern | Wunsch des Nutzers; die Übung selbst bleibt unverändert, nur dieses Training wird anders erfasst; keine Datenbankänderung nötig |
| 09.12.2026 | Geplante Einheit kann jederzeit zur HYROX-Simulation werden (im Plan speichern oder sofort starten); Erkennung über die Generator-Version `simulation-1` statt einer neuen Einheitenart | Wunsch des Nutzers; ohne Datenbankänderung und ohne das Badge „Wettkampfplan“ für selbst gewählte Simulationen |
| 05.11.2026 | Meilenstein „zurücksetzen" = ab heute neu zählen; Bestleistungen bleiben unverändert. Stand von Hand möglich, es zählt der bessere Wert | Entscheidung des Nutzers; Statistik und Rekorde bleiben vollständig |
| 03.11.2026 | CSV im Excel-Format für Deutschland (Semikolon, Dezimalkomma, BOM); JSON enthält Bibliotheksübungen nur als Präferenzen (Inhalt steht im Code) | Direkt in Excel/Numbers lesbar; Export bleibt kompakt |
| 03.11.2026 | App-Updates nur nach Bestätigung; Supabase-Antworten werden nicht im Service Worker zwischengespeichert | Kein Neuladen mitten im Training; Daten zwischen Geräten immer aktuell (keine Offline-Synchronisierung gefordert) |
| 30.10.2026 | Kontrastregel: abgeschwächter Text nie unter `text-fg-muted/80`, keine Transparenz unter 80 % auf Textinhalten (ausgenommen deaktivierte Elemente) | Gemessen ≥ 4,5:1 auf allen Flächen |
| 23.10.2026 | „Training starten" auf dem Dashboard startet das zuletzt erzeugte Workout direkt; ohne Workout deaktiviert mit Hinweis | Ein Tipp vom Startbildschirm ins Training |
| 23.10.2026 | Verlauf für Generator und Training: 90 Tage laden (Generator wertet selbst 28 Tage / 96 h aus) | „Letztes Mal" und Progression finden auch ältere Einheiten |
| 23.10.2026 | Bestleistungen aus Trainings auf der Profilseite nur lesbar | Manuelle Eingaben dürfen echte Leistungen nie überschreiben – ein offenes Feld wäre irreführend |
| 21.10.2026 | Profildetails ohne automatisches Neuladen (`staleTime: Infinity`), nach dem Speichern gezielt neu geladen; Formular wird dann mit den gespeicherten Werten neu aufgebaut | Ungespeicherte Eingaben werden nie durch einen Hintergrund-Abgleich überschrieben |
| 16.11.2026 | Wettkampfmodus nur im Wochenplan des Kalenders; der freie Generator bleibt frei (mit Hinweis). Die Art der Einheit steht in `planned_workouts.race_session_type`, die Phase wird beim Neu-Erzeugen aus dem Datum berechnet | Der Plan einer Woche ist aufeinander abgestimmt; zusätzliche freie Workouts bleiben möglich. Phase und Gewichte bleiben auch nach Änderungen am Wettkampf stimmig |
| 16.11.2026 | Zielzeit-Schätzung regelbasiert aus Simulationen (letzte 12 Wochen, Komplett > Hälften > Kurz) bzw. 1-km-Bestzeit, immer als Bereich; Zieltempo im Plan nur aus der gespeicherten Zielzeit | Nachvollziehbar und ohne neue Tabelle (Bestleistungen und Simulationen sind schon gespeichert). Der Nutzer entscheidet bewusst, welche Zielzeit gilt; der Plan ändert sich nicht still im Hintergrund |
| 16.11.2026 | Einstiegstest: Simulation „Kurz“ in Woche 1 im Plan, 1-km-Lauftest von der Wettkampf-Seite | Ohne neue Einheitenart (keine Migration); der Lauftest lässt sich jederzeit wiederholen |
| 16.11.2026 | Laufumfang ohne Schätzung aus dem Verlauf: Dauerlauf 30 min, je Belastungswoche +10 % (auf 5 min gerundet) bis 60 min; Entlastung −30 %, Tapering −40 % | Deterministisch und testbar; der Nutzer startet ohne Lauf-Verlauf. Eine Anpassung an echte Laufdaten folgt mit dem Einstiegstest (6.3c) |

---

## 11. Git-Spickzettel

| Situation | Befehl |
|---|---|
| Was hat sich geändert? | `git status` · `git diff` |
| Speicherpunkte anzeigen | `git log --oneline` |
| Alle ungespeicherten Änderungen verwerfen | `git restore .` |
| Neue, noch nicht versionierte Dateien zusätzlich entfernen (Vorsicht!) | `git clean -fd` (vorher mit `git clean -nd` prüfen) |
| Einen alten Stand nur ansehen | `git switch --detach <commit-id>` · zurück mit `git switch main` |
| Einen fehlerhaften Commit rückgängig machen (Historie bleibt) | `git revert <commit-id>` |
| Speichern nach erfolgreichem Test | `git add .` → `git status` prüfen → `git commit -m "feat: …"` |
| Auf GitHub hochladen | `git push` |
