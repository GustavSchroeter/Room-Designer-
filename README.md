# Room Designer

Räume in 3D einrichten – direkt im Browser, am Rechner und auf dem Handy.

- **Raum anlegen:** Breite, Tiefe und Höhe in cm eingeben, Boden und Wandfarbe wählen
- **8 Beispielräume:** Wohnzimmer, Schlafzimmer, Arbeitszimmer, Küche & Essen, Kinderzimmer, Bad, Ein-Zimmer-Apartment, leerer Raum
- **132 Möbel und Elemente** in 14 Kategorien, davon über 100 nach IKEA-Vorbild (BILLY, KALLAX, PAX, MALM, HEMNES, KIVIK, POÄNG, METOD …), fast alle mit mehreren Farben bzw. Ausführungen
- **Verschieben, drehen, duplizieren:** Möbel rasten an Wänden ein, Türen und Fenster laufen an der Wand entlang und schneiden echte Öffnungen
- **Kollisionsprüfung:** Überschneidungen und blockierte Türschwenkbereiche werden rot markiert
- **3D-Ansicht und 2D-Grundriss** mit Maßen und Wandabständen
- **Einkaufsliste** mit Links zur IKEA-Suche
- **Speichern & Teilen:** automatisches Speichern im Browser, Teilen-Link, Export/Import als Datei, Bild speichern
- Rückgängig/Wiederholen, Tastaturkürzel, Touch-Bedienung

## Starten

Die Seite ist komplett statisch (kein Build, keine Abhängigkeiten außer der mitgelieferten three.js-Version im Ordner `vendor/`).

- **GitHub Pages:** *Settings → Pages → Branch `main` / root*
- **Lokal:** im Ordner `python3 -m http.server` ausführen und `http://localhost:8000` öffnen (direkt per Doppelklick geht nicht, weil ES-Module einen Webserver brauchen)

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Oberfläche |
| `css/style.css` | Gestaltung (Desktop + Mobil) |
| `js/main.js` | Szene, Wände, Interaktion, Speichern, UI |
| `js/builders.js` | parametrische 3D-Bausteine (Sofa, Bett, Schrank, Regal, Tisch, Leuchte …) |
| `js/catalog.js` | Möbelkatalog mit Maßen und Ausführungen |
| `js/presets.js` | Beispielräume, Böden, Wandfarben |

### Ein Möbel ergänzen

In `js/catalog.js` einen Eintrag hinzufügen, z. B.:

```js
{ id: 'billy120', name: 'BILLY', type: 'Bücherregal 120×28×202', cat: 'shelf',
  w: 120, d: 28, h: 202, wall: true, build: B.billy, p: { shelves: 6 },
  variants: [{ n: 'Weiß', c: { body: '#f3f2ee' } }] },
```

`w` = Breite, `d` = Tiefe, `h` = Höhe in cm. `wall: true` stellt das Möbel beim Hinzufügen an eine Wand, `mount: 'wall'` hängt es an die Wand, `mount: 'ceiling'` an die Decke, `onTop: true` stellt es auf andere Möbel (z. B. Lampe auf Nachttisch).

## Hinweis

Room Designer ist ein unabhängiges Projekt und nicht mit IKEA verbunden. Produktnamen dienen nur der Orientierung. Die 3D-Modelle sind vereinfachte Eigenkonstruktionen nach öffentlich angegebenen Maßen – vor dem Kauf bitte die aktuellen Maße auf ikea.de prüfen.

three.js © three.js authors, MIT-Lizenz (`vendor/THREE-LICENSE`).
