# Der Dümmste fliegt und sechs weitere Partyspiele

https://niklas-brk.github.io/fliegt/

- `index.html`, `stil.css`, `spiel.js`: die Seite. Nach Änderungen `?v=` in `index.html` hochzählen.
- `fragen.json`: 1.000 leichte Fragen. `inhalte.json`: mittlere und schwere Fragen, Imposter-Wörter und Texte der anderen Spiele. Der Server lädt beide von hier.
- `erzaehler.js`, `stimme/m`, `stimme/w`: Erzähler für Werwolf. Die Aufnahmen sind mit der Sprach-KI Supertonic 3 (Supertone, Modell-Lizenz OpenRAIL-M) erzeugt.
- `server/`: Quelltext der Neon Function `lobby` (Projekt `duemmste-fliegt`). Änderungen hier müssen dort neu deployt werden.

Lobbys werden nach einem Tag ohne Aktivität gelöscht, sobald jemand eine neue erstellt.
