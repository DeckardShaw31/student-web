# Trà IELTS Speaking Studio — SI13 MVP

A small MVP based only on the SI13 course file in this folder (`Learning Progress - SI13.docx`). It reproduces the theory and four pre-class tasks for all 13 lessons, releases them on a day-by-day schedule, includes a working Lesson 1 quick check, and supports Vocaroo submissions with AC scoring and feedback.

## Run locally

Run the included Node server (no external packages are needed):

```powershell
$env:AC_ACCESS_CODE = "choose-a-private-code-for-your-ACs"
node server.js
```

Then open `http://localhost:4173`. Set `PORT` to use a different port. To let other devices on the same trusted network use the app, open the server computer's local network address instead of `localhost`.

## Vercel deployment note

The front-end files can be hosted on Vercel, but this MVP is not ready to deploy there with its student and AC features enabled. `server.js` is a long-running local Node server and stores progress in `si13-data.json`; Vercel functions do not provide durable writes to the project filesystem. Student progress, recording submissions, AC reviews, and course scheduling need a persistent database and Vercel API routes before the app is deployed for a class. Do not commit `si13-data.json` or the AC access code.

## MVP behavior

- The 13 lesson names, topics, focus areas, and timing come from SI13.
- All lesson theory and all 52 pre-task sections are extracted from the SI13 document into `course-content.json`. The four student tabs mirror the document order: theory, then pre-task 1–4.
- The AC sets the course start date. Theory and pre-task 1 open on a lesson's first day; pre-task 2 opens the next day, pre-task 3 the day after that, and pre-task 4 on day four. The next lesson starts after those four days. Students see locked tasks with their opening date.
- Lesson 1 includes a five-question auto-scored check. Lessons 2–13 use their SI13 first-task question and answer keys for guided self-scoring: students try first, reveal the answers, then mark each response correct or for review. Their self-scores sync with their progress.
- Students can save task work and completion state. Pre-task 1 accepts a Vocaroo link for AC review; AC scores and comments return to the student account.
- A student's browser gets a private generated student ID. Their progress, submitted Vocaroo links, and feedback are stored in `si13-data.json` on the server. The student view refreshes for new AC feedback automatically.
- ACs use the access code from `AC_ACCESS_CODE`. The server checks it before showing submissions or accepting scores.
- Run `extract_si13_content.py` again if the source DOCX changes; this regenerates `course-content.json`.

## Current boundary

This is an early MVP, not a production student information system. The shared data file is local to the server and student IDs are browser-based, so a student should return in the same browser to see their record. ACs share one server access code; individual accounts are needed before a full class rollout. Lesson 1 has automatic quiz scoring; answer keys elsewhere are shown after students open them to self-check.
