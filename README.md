# Enciclopedia Tingard

Enciclopedia interattiva della Tribù Tingard, ambientata nel GDR di One Piece **il Grande Blu**.
Sito statico, single-page, in italiano — nessun build step.

## Contenuto

Trascrizione integrale del tomo conservato:

- **Prefazione** — L'Ultima Brace
- **Libro I** — Dell'Ardore che anima ogni Opera (prologo, cap. I–V, chiusura)
- **Libro II** — Delle Opere (cap. I–VIII)
- **Libro III** — Delle Fiamme dell'Ardore (le Sei Fiamme + la Settima)
- **Libro IV** — Dei Creatori (le Dieci Arti)
- **Libro V** — Del Peso (cap. I–V, epilogo)
- **Appendice I** — Il Giuramento dell'Ardore
- **Appendice II** — Le Massime Tingard
- **Postfazione del Custode** — Bjornn, Custode del Freljord

## Esperienza

- Hero con video della Grande Forgia (poster statico come fallback)
- Strato di braci procedurali su canvas e barra di progresso di lettura
- Selettore interattivo delle Sei Fiamme, con illustrazione, massima e Nota del Custode
- Le Dieci Arti in schede espandibili con glifi SVG disegnati a mano
- Giuramento dell'Ardore recitato, con lettore audio custom
- Le Massime a rotazione come iscrizioni
- Note del Custode come placche in ferro battuto firmate «— Bjornn»
- Responsive fino a 375 px, navigazione da tastiera, `prefers-reduced-motion` rispettato

## Struttura

```
index.html
css/style.css
js/main.js
assets/          immagini, video (mp4) e audio (mp3)
```

## Uso locale

Serve qualsiasi server statico, ad esempio:

```bash
python3 -m http.server 8000
```

poi apri http://localhost:8000
