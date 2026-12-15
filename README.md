# Room Designer

Ein verspieltes 3D-Einrichtungsspiel im Cartoon-Stil – im Browser, am Rechner und auf dem Handy.

- **Frei einrichten:** Raum in Rechteck-, L-, T-, U- oder Z-Form bauen, Größe per +/− ändern, Boden, Wände und Möbelfarben selbst wählen, 8 Beispielräume
- **Quests:** 20 Rätsel-Level in 3 Kapiteln. Jede Figur bringt ein festes Inventar mit, das komplett in einen kleinen oder verwinkelten Raum passen muss. Jedes Level hat eine geprüfte saubere Lösung (ein automatischer Test stellt sie auf). Mit „Tipp“ wird ein Möbel richtig platziert – dafür gibt es weniger Sterne.
- **Endlos:** Ein Generator denkt sich unendlich viele Rätsel-Räume aus. Er baut erst eine gültige Einrichtung (mit allem Platzbedarf) und schneidet dann den Raum eng drumherum – jeder Raum wird vor dem Spielen mit der echten Spiel-Logik geprüft. Schwierigkeit steigt mit jedem Raum, dazu Serien-Rekord und ein Tagesrätsel, das für alle gleich ist.
- **Platzbedarf:** Schranktüren und Schubladen müssen aufgehen, Stühle brauchen Platz nach hinten, vor Sofa, Bett, WC, Herd, Waschmaschine usw. muss Platz sein. Der Bereich erscheint dezent auf dem Boden, wenn ein Möbel ausgewählt ist.
- **155 Möbel und Deko** in 15 Kategorien, jedes in 15 Farben – vom Bett über die Küche bis zu Klavier, Kamin, Kratzbaum, Aquarium und Sitzsack
- Cartoon-Grafik mit Umrisslinien und einem zufälligen Farbverlauf als Hintergrund
- Ziehen, Drehen, Kopieren, Rückgängig, 3D-Ansicht und 2D-Draufsicht, automatisches Speichern, Teilen-Link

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
| `js/generator.js` | Endlos-Generator (Lösung zuerst, Raum drumherum) |
| `js/rooms.js` | Raumformen, Beispielräume, Quest-Level und Figuren |
| `js/characters.js` | Figuren (Avatar + 3D) |
| `js/toon.js` | Cartoon-Rendering (Toon-Schattierung, Umrisslinien, Farbpalette) |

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
