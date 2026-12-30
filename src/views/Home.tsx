import { useState } from 'react';
import { TASKS } from '../domain/bank.ts';
import { scoreText } from '../domain/format.ts';
import { newDraft, pickTask } from '../domain/session.ts';
import { type SessionMode, SINGLE_TASK_MINUTES, TASK_LABEL, TASK_TYPES, type TaskType, type TextRecord, type WritingTask } from '../domain/types.ts';
import { STORAGE_FAILED, store, useStore } from '../store.ts';
import { Icon } from '../ui/Icon.tsx';
import { PageHead } from '../ui/layout.tsx';
import { toast } from '../ui/toast.tsx';

const WHAT: Record<TaskType, string> = {
  T1: 'Message · 60–120 mots',
  T2: 'Article · 120–150 mots',
  T3: 'Opinions · 120–180 mots',
};

const ofType = (type: TaskType) => TASKS.filter((t) => t.type === type);
const minutes = (type: TaskType) => ofType(type)[0]?.minutes ?? 0;

/** Time limit for a single task: minutes, `null` for no limit, `undefined` for the recommended time. */
type Limit = number | null | undefined;

function begin(mode: SessionMode, picked: WritingTask[], limit?: Limit) {
  const draft = limit === undefined ? newDraft(mode, picked) : newDraft(mode, picked, new Date(), limit === null ? null : limit * 60);
  if (!store.setDraft(draft)) toast(STORAGE_FAILED);
}

export function HomeView() {
  const { texts } = useStore();
  const [type, setType] = useState<TaskType>('T1');
  const [limit, setLimit] = useState<Limit>(undefined);
  const recommended = minutes(type);
  const chosen = limit === undefined ? recommended : limit;
  const tasks = ofType(type);

  const simulate = () => {
    const picked = TASK_TYPES.flatMap((t) => pickTask(t, TASKS, texts) ?? []);
    if (picked.length === TASK_TYPES.length) begin('exam', picked);
  };
  const random = () => {
    const task = pickTask(type, TASKS, texts);
    if (task) begin('single', [task], limit);
  };

  return (
    <>
      <PageHead title="Écrire" lead="Consigne, zone de saisie, chrono et compteur de mots. Rien d’autre, comme le jour de l’examen." />

      <section className="sim">
        <div>
          <strong>Simulation complète</strong>
          <span>Trois tâches tirées au sort · 60 minutes · {TASK_TYPES.map(minutes).join(' + ')}</span>
        </div>
        <button type="button" className="btn primary" onClick={simulate}>
          Commencer
          <Icon name="arrow" size={16} />
        </button>
      </section>

      <h2 className="section-title">Une seule tâche</h2>
      <div className="card picker">
        <div className="tabs" role="tablist" aria-label="Type de tâche">
          {TASK_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={t === type}
              className={t === type ? 'tab on' : 'tab'}
              onClick={() => {
                setType(t);
                setLimit(undefined);
              }}
            >
              <strong>{TASK_LABEL[t]}</strong>
              <span>{WHAT[t]}</span>
            </button>
          ))}
        </div>

        <div className="picker-bar">
          <fieldset className="seg" aria-label="Temps">
            {SINGLE_TASK_MINUTES.map((m) => (
              <button key={m} type="button" className={chosen === m ? 'on' : ''} aria-pressed={chosen === m} onClick={() => setLimit(m)}>
                {m}
              </button>
            ))}
            <button type="button" className={chosen === null ? 'on' : ''} aria-pressed={chosen === null} onClick={() => setLimit(null)}>
              Sans chrono
            </button>
          </fieldset>
          <span className="picker-note">
            {chosen === null
              ? 'Le temps est mesuré, sans limite'
              : chosen === recommended
                ? 'minutes · durée conseillée'
                : `minutes · conseillé : ${recommended}`}
          </span>
          <button type="button" className="btn" onClick={random}>
            <Icon name="shuffle" />
            Sujet au hasard
          </button>
        </div>

        <ol className="rows tasks">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} written={texts.filter((t) => t.taskId === task.id)} onStart={() => begin('single', [task], limit)} />
          ))}
        </ol>
      </div>
    </>
  );
}

function TaskRow({ task, written, onStart }: { task: WritingTask; written: TextRecord[]; onStart: () => void }) {
  const scores = written.flatMap((t) => (t.review?.score == null ? [] : [t.review.score]));
  return (
    <li>
      <button type="button" className="task-row" onClick={onStart}>
        <span className="task-title" lang="fr">
          {task.title}
        </span>
        <span className="task-state">
          {written.length > 0 && (scores.length ? scoreText(Math.max(...scores)) : 'à corriger')}
          {written.length > 1 && ` · ${written.length} fois`}
        </span>
        <span className="task-go">
          <Icon name="arrow" size={16} />
        </span>
      </button>
    </li>
  );
}
