# Der Dümmste fliegt

Partyspiel mit Lobby: https://niklas-brk.github.io/fliegt/

- `index.html`, `stil.css`, `spiel.js`: die Seite
- `fragen.json`: 1.000 Fragen als `["Frage", "Antwort"]`. Der Server lädt sie von hier.
- `server/`: Quelltext der Neon Function `lobby` (Projekt `duemmste-fliegt`). Änderungen hier müssen dort neu deployt werden.

Lobbys werden nach einem Tag ohne Aktivität gelöscht, sobald jemand eine neue erstellt.
