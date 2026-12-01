# Phase 73: Video questions

Branch: `feature/question-video`. Skills: `database`, `scoring`, `quiz-editor`, `game-screens`, `i18n`, `question-video`.

## Goal

A question can carry a YouTube video. It plays on the projector while the question runs; the phones show the options as usual. The question's time is the video's length, and the existing speed bonus rewards guessing early.

## Decisions (user, 1 December 2026)

- No SQL migration: questions are JSON inside `quizzes.questions`, so `videoUrl` is an optional field of the shared question schema and old data stays valid.
- YouTube's privacy-enhanced player (`youtube-nocookie.com`), on the projector only; privacy page and records of processing name it.
- The editor's preview player reports the video's length; a button sets the question's time to it. Time limit raised from 180 to 600 seconds.
- Scoring unchanged: a correct answer earns between full points and half, linear in time.

## Scope

In: `videoUrl` on every question type, the editor field with preview, the projector player, the CSP frame source, privacy text. Out: the phone showing the video, a steeper score for video questions, spreadsheet (CSV) columns for the link (the Quizmoo file keeps it), start and end times inside a video, other video sites.

## Done when

- A question with a link plays on the projector from the question's start, follows pause and "show again", and the timer is the video's length.
- The editor accepts only YouTube links, previews the video and offers the video's length as the time.
- Quizzes without videos behave as before; `pnpm verify` passes.

## Verification command

`pnpm verify`

## Manual test list

1. Editor: paste a YouTube link, see the preview, press "Set the time to the video's length", save, reload: link and time are kept; a non-YouTube link shows the error.
2. Start a game, open the projector: the video starts with the question (without sound), "Turn the sound on" gives sound; phones show only the answers.
3. Pause and resume the question: the video pauses and continues at the right second. Show the question again: it restarts.
4. Reload the projector in the middle of the question: the video jumps to where the timer is.
5. A question with a picture and a video shows the video.

## Results and deviations

Checked: typecheck, shared and CSP tests, and in a real browser that YouTube's player answers the postMessage handshake with the video's duration and obeys seek and play. Not checked in a running game (see the delivery report).
