# Contributing

Thanks for helping. This is a small project, so the process is short.

## Set up

```sh
npm install
npm run dev
```

You need Node.js 22.18 or later.

## Before you open a pull request

```sh
npm run check
npm run build
```

`check` runs the linter, the type checker and the tests. CI runs the same commands.

## What makes a good change

- **One thing per pull request.** A bug fix and a new feature go in two pull requests.
- **Rules go in `src/domain`, with a test.** Anything that can be decided without the DOM (counting, timing, validation, the review request) lives there and is covered in `test/`.
- **The interface is in French**, in the informal _tu_, in plain B1–B2 language. Code, comments and documentation are in English.
- **No new network calls.** The app talks only to the AI provider the user configured. No analytics, no remote fonts, no third-party scripts: the page holds an API key.
- **Keep the exam honest.** The editor must not help the writer: no spellcheck, no suggestions, no clipboard.

## Adding tasks

See [Adding a task](README.md#adding-a-task). Write the task yourself. Do not copy tasks from textbooks, paid courses or websites that collect past papers.

## Commits

Use a [Conventional Commits](https://www.conventionalcommits.org/) prefix and a short imperative subject, for example `fix: count words after a non-breaking space`.

## Reporting a bug

Open an issue with the browser and its version, what you did, what you expected and what happened. For a security problem, see [SECURITY.md](SECURITY.md) instead.
