import { useEffect, useMemo, useRef, useState } from 'react';
import { isConfigured } from '../ai/settings.ts';
import { TASKS } from '../domain/bank.ts';
import { count, isoDate, scoreText } from '../domain/format.ts';
import { reviewPrompt } from '../domain/prompt.ts';
import type { TextRecord } from '../domain/types.ts';
import { extractJson, parseReviews, problemsOf, type ReviewPatch } from '../domain/validate.ts';
import { STORAGE_FAILED, store, useStore } from '../store.ts';
import { copy } from '../ui/browser.ts';
import { Icon } from '../ui/Icon.tsx';
import { Problems } from '../ui/layout.tsx';
import { toast } from '../ui/toast.tsx';

type Parsed = { ok: true; patches: ReviewPatch[] } | { ok: false; problems: string[] };

function parseAnswer(source: string, ids: string[], reviewer: string | null): Parsed {
  try {
    return { ok: true, patches: parseReviews(extractJson(source), ids, { today: isoDate(), reviewer }) };
  } catch (error) {
    return { ok: false, problems: problemsOf(error) };
  }
}

const summary = (patches: ReviewPatch[]) =>
  `${count(patches.length, 'note', 'notes')} : ${patches.map((p) => scoreText(p.review.score)).join(', ')} · ${count(
    patches.reduce((sum, p) => sum + p.review.errors.length, 0),
    'erreur',
    'erreurs',
  )}`;

/** Gets the texts reviewed: through the user's API key, or by copying the request to a chat and pasting the answer. */
export function ReviewDialog({ texts, onClose }: { texts: TextRecord[]; onClose: () => void }) {
  const { settings } = useStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [apiProblems, setApiProblems] = useState<string[]>([]);
  const prompt = useMemo(() => reviewPrompt(texts, TASKS), [texts]);
  const ids = useMemo(() => texts.map((t) => t.id), [texts]);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    // Start on the main action instead of the first link in the dialog.
    dialog.current?.querySelector<HTMLButtonElement>('button.btn')?.focus();
    return () => request.current?.abort();
  }, []);

  const save = (patches: ReviewPatch[]) => {
    if (!store.applyReviews(patches)) return toast(STORAGE_FAILED);
    const missing = texts.length - patches.length;
    toast(missing > 0 ? `Notes enregistrées · ${count(missing, 'texte reste', 'textes restent')} à corriger` : 'Notes enregistrées');
    onClose();
  };

  const askModel = async () => {
    setBusy(true);
    setApiProblems([]);
    request.current = new AbortController();
    try {
      // Loaded on demand: the provider SDK is large and most visits never call it.
      const { requestReview } = await import('../ai/review.ts');
      const result = parseAnswer(await requestReview(settings, prompt, request.current.signal), ids, settings.model.trim());
      if (result.ok) return save(result.patches);
      setApiProblems(['La réponse du modèle n’a pas le format attendu. Réessaie.', ...result.problems]);
    } catch (error) {
      if (!request.current.signal.aborted) setApiProblems(problemsOf(error));
    } finally {
      setBusy(false);
    }
  };

  const pasted = useMemo(() => (answer.trim() ? parseAnswer(answer, ids, null) : null), [answer, ids]);
  const configured = isConfigured(settings);

  return (
    <dialog ref={dialog} className="dialog" onClose={onClose}>
      <h2>Correction · {count(texts.length, 'texte', 'textes')}</h2>

      {configured ? (
        <section className="review-way">
          <h3>Avec ta clé API</h3>
          <p className="muted">
            Les textes partent directement de ce navigateur vers {settings.provider === 'anthropic' ? 'Anthropic' : 'le service configuré'}, modèle{' '}
            <code>{settings.model}</code>.
          </p>
          <button type="button" className="btn primary" disabled={busy} onClick={() => void askModel()}>
            <Icon name="sparkle" />
            {busy ? 'Correction en cours…' : 'Corriger maintenant'}
          </button>
          <Problems title="Correction impossible" items={apiProblems} />
        </section>
      ) : (
        <p className="note">
          Pour corriger sans copier-coller, ajoute ta clé API dans les <a href="#/reglages">réglages</a>.
        </p>
      )}

      <section className="review-way">
        <h3>{configured ? 'Ou dans un chat' : 'Dans ChatGPT, Claude ou un autre chat'}</h3>
        <p className="muted">1. Envoie cette demande :</p>
        <button type="button" className="btn" onClick={() => void copy(prompt, 'Demande et textes copiés')}>
          <Icon name="copy" />
          Copier la demande
        </button>
        <p className="muted">2. Colle ici la réponse en entier :</p>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder='{ "reviews": [ { "textId": "…", "score": 9, … } ] }'
          spellCheck={false}
          aria-label="Réponse du chat, en JSON"
        />
        {pasted && !pasted.ok && <Problems title="Impossible d’enregistrer ainsi" items={pasted.problems} />}
        {pasted?.ok && (
          <div className="note good">
            <strong>{summary(pasted.patches)}</strong>
          </div>
        )}
      </section>

      <div className="dialog-actions">
        <button type="button" className="btn" onClick={onClose}>
          Annuler
        </button>
        <button type="button" className="btn primary" disabled={!pasted?.ok || busy} onClick={() => pasted?.ok && save(pasted.patches)}>
          Enregistrer les notes
        </button>
      </div>
    </dialog>
  );
}
