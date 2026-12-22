# Blackfriars SQL Quiz Game

A story-driven SQL quiz that runs entirely in the browser. I built it for the Database Systems practicum at Universitas Sumatera Utara, where 103 students took it as a graded quiz. Players solve a mystery set in London in 1891 by writing real PostgreSQL queries.

**[Try the demo](https://edricrolandli.github.io/quiz_bd-blackfriars/?demo)**: three sample questions, no account needed. The interface is in Indonesian. Best on a laptop, and the first load downloads the database engine (about 16 MB).

![Demo question with a correct query and its result](docs/demo-query.jpg)

## What it does

- **Real PostgreSQL in the browser.** Queries run on [PGlite](https://github.com/electric-sql/pglite) in a Web Worker, so students need no database installation. A query that runs longer than 12 seconds is stopped and the engine restarts.
- **Automatic checking.** Each result is normalized, hashed and compared with the expected result, so any query that returns the right rows is accepted. Wrong answers get a specific reason, such as a wrong column count or row order.
- **Readable errors.** SQL errors point to the line and word that caused them.
- **Hints with a cost.** The first hint caps the score for that question at 75%, the second at 50%, and showing the solution gives 0.
- **Quiz supervision.** In graded mode, leaving full screen or switching tabs is recorded. The third violation locks the game until an assistant unlocks it.

![Demo question with hints and the solution shown](docs/demo-solution.jpg)

## How it works

| Part | Role |
| --- | --- |
| `js/main.js` | Story, question screen, timer and supervision |
| `js/db.worker.js` | Runs PostgreSQL (PGlite) in a Web Worker |
| `js/check.js` | Normalizes and hashes results, checks answers |
| `js/sqlerror.js` | Turns SQL errors into readable explanations |
| `js/api.js` | Two backends: Google Apps Script for graded quizzes, local for the demo |
| `js/demo.js` | Sample data and questions for the demo |

The front end is plain JavaScript with no framework or build step, hosted on GitHub Pages. During a graded quiz, Google Apps Script handles login, content and scoring, and answer keys are not sent with the questions.

This repository contains only the game engine and the demo. The full story, quiz questions, answer keys and student data are kept out of it.

## Run it locally

Serve the folder with any static web server, then open `/?demo`. For example:

```bash
npx serve .
```

## Credits

- [PGlite](https://github.com/electric-sql/pglite) 0.5.16, Apache License 2.0 (`vendor/pglite/LICENSE`)
