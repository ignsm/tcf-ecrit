# TCF Écrit

A writing simulator for the _expression écrite_ paper of the TCF Canada. It gives you the task, a plain text field, a 60-minute clock and a word counter, and nothing else: no spellcheck, no autocorrect, no copy and paste, no undo. When the time is up the field locks and your texts are submitted. You then get them scored out of 20 by an AI model, either through a chat you already use or with your own API key.

**Try it: <https://ignsm.github.io/tcf-ecrit/>**

The interface is in French. Everything runs in the browser; there is no server and no account.

![The editor during a full exam](docs/editor.jpg)

## What it does

- **Full exam or one task.** A simulation is three tasks drawn at random, in 60 minutes. For a single task you pick the subject from the list or let the app draw one, and you choose the time: the recommended 10, 20 or 30 minutes, a longer limit up to 30 minutes, or no limit at all.
- **Exam conditions.** Clipboard, undo, drag and drop, spellcheck and text replacement are blocked. A bar of French characters (`é`, `ç`, `œ`, `«`…) inserts at the caret, as on the exam computer.
- **The official word count.** A word is anything between two spaces, so `c'est-à-dire` is one word. Tâche 3 shows the count of each of its two parts.
- **Pacing.** Each task shows the time spent against the recommended time, and the editor tells you what an overrun costs the tasks that follow.
- **A bank of 93 tasks** (32 for Tâche 1, 32 for Tâche 2, 29 for Tâche 3). A random draw takes a task you have not written yet first.
- **Review.** Every text gets a score out of 20, the matching NCLC level, a short comment and a list of errors with the correction and the rule. All errors are collected on one page, grouped by type.
- **Writing advice** for each task: structure, useful phrases and a sample text within the word limit.
- **Your data stays with you.** Texts live in the browser's `localStorage`. You can export them to a JSON file and import them back.

## Getting a text reviewed

There are two ways, and they use the same request and the same answer format.

**Through a chat.** Press _Faire corriger_, copy the request, paste it into ChatGPT, Claude or any other assistant, and paste the answer back. No key needed.

**With your own API key.** Open _Réglages_, choose a provider, paste a key and a model name. The review then runs from the same button. Supported:

- Anthropic (Claude);
- OpenAI, or any service that implements the Chat Completions API (OpenRouter, a local model). Set its address in _Adresse de l’API_. The address must be `https://`, or `http://` on `localhost`. The key field cannot be empty: for a local server that needs no key, type any value.

The request goes straight from your browser to the provider. The provider bills your account for it.

### About the key

The key is stored in plain text in `localStorage`, separately from the texts, and is never part of an export. It is sent only to the provider you chose. Any script running on the page could read it, so the app loads no third-party scripts, fonts or analytics, and the production build ships a Content Security Policy that only allows its own scripts. On a shared computer, delete the key when you are done (_Réglages → Supprimer la clé_).

## Run it

You need Node.js 22.18 or later.

```sh
git clone https://github.com/ignsm/tcf-ecrit.git
cd tcf-ecrit
npm install
npm run dev
```

The app opens at <http://127.0.0.1:4748>.

`npm run build` writes a static site to `dist/`. It uses relative paths, so it can be served from any folder of any static host. The workflow in `.github/workflows/deploy.yml` publishes it to GitHub Pages on every push to `main` once Pages is enabled for the repository with _GitHub Actions_ as the source.

## Develop

| Command          | What it does                                             |
| ---------------- | -------------------------------------------------------- |
| `npm run dev`    | Development server with hot reload                       |
| `npm run check`  | Lint, type check and tests: run it before a pull request |
| `npm run format` | Format and apply safe lint fixes                         |
| `npm test`       | Unit tests (`node --test`)                               |
| `npm run build`  | Type check and production build                          |

```
src/
  domain/   Rules with no UI: word count, session timing, review request, validation
  data/     Task bank (tasks.json) and writing advice (guide.ts)
  ai/       Provider settings and the review call
  ui/       Small shared components
  views/    One file per screen; views/editor is the exam editor
  store.ts  State kept in localStorage
test/       Unit tests for src/domain and the task bank
```

### Where the tasks come from

Checked on 2026-12-31. The single-task picker links each group to its source. Dates identify editions or snapshots. None establishes an exam sitting. Each adapted T3 uses two short fictional voices created for this app. Follow the links for the source documents.

| Source                                                                                                                   | T1 / T2 / T3 | What was verified                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [FEI, EE00demo2022](https://www.france-education-international.fr/document/tcf-tp-qc-ca-exemple-epreuve-ee)              | 1 / 1 / 1    | [Official sample for Canada, TP and Québec](https://www.france-education-international.fr/test/exemples-epreuves-tcf). Missing luggage, advice for a visitor, food choices and education. Use the PDF for the exact questions. |
| [Prep TCF Canada, January 2024](https://preptcfcanada.com/janvier-2024-expression-ecrite/)                               | 8 / 7 / 9    | Public practice archive, combinations 1–9.                                                                                                                                                                                     |
| [Prep TCF Canada, February 2025](https://preptcfcanada.com/fevrier-2025-expression-ecrite/)                              | 3 / 4 / 3    | Public practice archive, combinations 1, 2, 4 and 5.                                                                                                                                                                           |
| [Project snapshot](https://github.com/ignsm/tcf-ecrit/blob/34363248dcafd2b518977856821ebfddac6fce15/src/data/tasks.json) | 20 / 20 / 16 | All 56 original simulations retain their IDs and text. No match to a full official sample.                                                                                                                                     |

Prep TCF Canada describes its material as inspired by exams. Only the published themes and task numbers are verified. The combination number identifies the source section, not an authenticated past paper. Some scenarios recur, e.g. a new job (February 2025, combination 1) resembles `t1-nouveau-travail`. A shared topic does not establish provenance. No candidate recollections are included.

### Adding a task

For a new adaptation, add the source to [the registry](src/domain/bank.ts) and reference it in [adaptations.json](src/data/adaptations.json). Include the archive combination where applicable. Write fresh instructions and documents. Keep existing IDs stable for saved drafts and texts.

Original simulations live in [`src/data/tasks.json`](src/data/tasks.json):

```json
{
  "id": "t1-hotel",
  "type": "T1",
  "title": "Réservation d’un hôtel",
  "prompt": "Vous allez passer quatre jours dans une ville francophone. …",
  "documents": [],
  "minWords": 60,
  "maxWords": 120,
  "minutes": 10
}
```

`type` is `T1`, `T2` or `T3`. The word limits are the official ones (60–120, 120–150, 120–180). A Tâche 3 has exactly two `documents`, the two opinions to compare. `npm test` checks all of this. Write your own task; do not copy one from a textbook or a paid course.

### Review format

A review is the JSON below. The app accepts it wrapped in other text or in a code block.

```json
{
  "reviews": [
    {
      "textId": "w-20260105-101500-1",
      "score": 11,
      "note": "Consigne respectée, mais les idées ne sont pas reliées.",
      "errors": [
        { "kind": "grammaire", "wrong": "je n'ai pas une voiture", "right": "je n'ai pas de voiture", "rule": "Après une négation, un/une/des devient de." }
      ]
    }
  ]
}
```

`kind` is one of `grammaire`, `orthographe`, `lexique`, `syntaxe`, `ponctuation`, `registre`, or `null`.

## Limits

- This is practice, not the exam. The score comes from a language model and can be wrong; the NCLC level shown is the official conversion of that score, not an official result.
- The 10 + 20 + 30 minute split is a common recommendation. The exam only limits the total to 60 minutes.
- The bank includes original simulations and clearly labelled adaptations. See [sources](#where-the-tasks-come-from).
- Clearing the site data in the browser deletes your texts. Export them from time to time.
- Not affiliated with France Éducation International, which runs the TCF.

## Contributing

Bug reports, new tasks and fixes are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
