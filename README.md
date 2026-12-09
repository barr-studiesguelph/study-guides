# Study Hub

Free, interactive study guides for University of Guelph courses, made by **Hakan Barr**.

**Live site:** https://barr-studiesguelph.github.io/study-guides/

| Course | Study sets |
|---|---|
| ECON\*1050 Introductory Microeconomics | Midterm Prep, Final Prep (adaptive lessons, interactive graphs, practice exams), Market Graphs, One-Graph Microeconomics |
| MATH\*1200 Calculus I | Chapters 4–6 and Chapters 7–9 study paths, plus a full-course Final Review |
| MGMT\*1000 Introduction to Business | Chapters 1–6, Chapters 7–11 and a full-course set (summaries, flashcards, practice tests, case study) |
| SPAN\*1100 Introductory Spanish I | ¡Hola! Repaso, Lecciones 1–6 (vocabulary, grammar and culture notes, quizzes, drills) |

Not affiliated with the University of Guelph. The study sets are study aids, not official course material.

## How it works

- The site is built with [Zensical](https://zensical.org) and hosted on GitHub Pages. The workflow in `.github/workflows/deploy.yml` rebuilds and publishes it on every change to `main`.
- Each study set is a self-contained HTML page under `docs/<subject>/<course>/<set>/index.html`. The subject pages (`docs/<subject>/index.md`) link to them.
- Study sets save progress only in the visitor's browser (`localStorage`), each under its own key. Nothing is sent to a server, so one visitor's use never affects another's.
- An optional, anonymous Google Forms survey is linked from the footer, the home page and the About page, with a one-time reminder on a visitor's fourth page view (`docs/javascripts/feedback.js`).

## Adding a study set

1. Create a folder for it, for example `docs/management/mgmt-1000/chapters-12-14/`, and save the study set there as `index.html`.
2. Add a link back to the subject page at the top of the set, plus a **Reset my progress** link (see an existing set for the pattern), and give it a storage key no other set uses.
3. Add a row for it to the subject's `index.md`.
4. Commit. The site republishes in about a minute.

A new subject also needs a line in the `nav` list in `zensical.toml`.

## Preview locally

```bash
pip install zensical
zensical serve
```

Then open http://localhost:8000.
