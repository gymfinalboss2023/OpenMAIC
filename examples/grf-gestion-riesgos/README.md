# Gestión de Riesgos Financieros: 5 lezioni interattive

Una lezione OpenMAIC per ciascun tema del corso (Universidad de León), costruita
dalle slide dei temi, dal riassunto d'esame e dalla guida all'esame. Spiegazioni
in italiano con i termini spagnoli che servono all'esame.

| Lezione | Scene | Interattivi |
| --- | --- | --- |
| Tema 1 · Fundamentos | 13 | laboratorio Basilea III, volatilità e utilità, gioco «che rischio è?» |
| Tema 2 · Riesgo de crédito | 10 | Z-Score di Altman, PE, LTV, HHI, scoring; gioco sui tipi di rischio di credito |
| Tema 3 · Riesgo de mercado (VaR) | 11 | laboratorio VaR storico vs parametrico, interpretazione del VaR, VaR di portafoglio, CeR, RORAC |
| Tema 4 · Riesgo de cambio | 9 | apprezzamento e fattura, forward, PPA e tipo reale, forward vs opzioni; gioco su esposizioni |
| Tema 5 · Riesgo operacional | 10 | gioco sulle 7 categorie di Basilea, capitale BIA e Standard, caso Redsys |

Ogni lezione si chiude con una verifica in stile esame: vero o falso giustificato,
test a 4 opzioni e domande brevi con risposta modello.

## Come usarle

- **Subito, senza installare nulla**: apri `dist/<lezione>.html` in un browser
  (anche dal telefono). Il player funziona offline, con i sottotitoli del docente,
  le scene interattive e le verifiche.
- **In OpenMAIC**: importa `dist/<lezione>.maic.zip` con «Import classroom». Lì
  puoi generare la voce del docente, chiedere chiarimenti agli agenti e modificare
  le slide.

## Rigenerare

```bash
pnpm install
pnpm build:standalone-player
pnpm exec vitest run --config examples/grf-gestion-riesgos/vitest.config.ts
# solo alcune: LESSONS=tema3,tema4 pnpm exec vitest run --config examples/grf-gestion-riesgos/vitest.config.ts
```

Il contenuto sta in `lessons/temaN.mjs`; `kit.mjs` trasforma la descrizione
compatta in un manifest OpenMAIC (`lessons/temaN.manifest.json`) e `build.ts` crea
lo ZIP importabile e la pagina offline con il player dell'app.
