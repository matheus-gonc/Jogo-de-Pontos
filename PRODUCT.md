# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS and vanilla JavaScript. No framework, no build step. Opens by double-clicking `index.html` and runs on GitHub Pages. (Confirmed by the user.)

## Users

Primary: the author (a Python/programming student) and people who visit the repository or portfolio to see the project. Situation: casual play in a desktop or phone browser, a few minutes per session. Job: play 10 rounds, understand why each round scored what it scored, and see the final score.

## Product Purpose

A browser version of "Jogo de Matrizes e Pontuação", a study project originally written in Python to practice logic and data structures (dicts, lists, matrices). The web version makes the same game visual, with a casino theme, while keeping the rules identical to the Python original. Success: the game is fun to watch, every score is explainable on screen, and the rules match `funcoes.py`.

## Positioning

Not a real-money or betting product. There is no balance, no bet, no purchase. It is a score game: a 5x6 grid is drawn at random, symbol frequencies are counted, and points follow a fixed table. The scoring logic (counting occurrences across the whole grid, not paylines) is the distinctive mechanism.

## Operating Context

Played alone in a browser. Rounds advance by button, Enter or Space. The Python version (`main.py`, `funcoes.py`) stays in the repo as the reference implementation of the rules.

## Capabilities and Constraints

- Grid: 5 rows x 6 columns, each cell drawn uniformly from 10 symbols: letters A-I and `#`.
- Scoring per letter: needs at least 5 occurrences. 5 -> count x mult5, 6 -> count x mult6, 7+ -> count x mult7.
- Multiplier table (5 / 6 / 7+): I 0.25/0.75/2; H 0.4/0.9/4; G 0.5/1/5; F 0.8/1.2/8; E 1/1.5/10; D 1.5/2/12; C 2/5/15; B 2.5/10/25; A 10/25/50.
- `#` has no own value. If it appears n > 0 times, round total x (2 x n). Otherwise x1.
- 10 rounds per game; final score = sum of round scores.
- Letters are shown as casino symbols (authored SVG, no emoji); the paytable keeps the original letter visible.
- Required: highlight the scoring symbols and the `#` multiplier each round, round history, final screen, "Jogar de novo".
- No sound in this version.
- All copy in Brazilian Portuguese.

## Brand Commitments

Project name: "Jogo de Matrizes e Pontuação" (author: Matheus Gonçalves). Casino theme, modern look (user request).

## Evidence on Hand

No images, logos or fonts supplied. All visual assets are authored. No testimonials, stats or claims exist; none may be invented.

## Product Principles

1. Rules identical to the Python original; the web version is a faithful port.
2. Every score is explainable on screen: which symbols counted, how many, which multiplier.
3. Casino spectacle without gambling mechanics: no money, no bets.
4. Works offline from a single folder.

## Accessibility & Inclusion

Keyboard playable (Enter/Space), visible focus, reduced motion respected, symbols distinguishable by shape and not only by color.
