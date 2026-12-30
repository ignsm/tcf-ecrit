import { useState } from 'react';
import { TASKS } from '../domain/bank.ts';
import { count, scoreText } from '../domain/format.ts';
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
      <PageHead
        title="Expression écrite"
        lead="Comme à l’examen : consigne, zone de saisie, chrono et compteur de mots. Sans correcteur, remplacement automatique, copier-coller ni annulation. À la fin du temps, la zone se bloque et les textes sont rendus."
      />
      <div className="starts">
        <button type="button" className="start exam-start" onClick={simulate}>
          <strong>Simulation complète</strong>
          <span>3 tâches tirées au sort</span>
          <small>60 minutes · {TASK_TYPES.map(minutes).join(' + ')}</small>
        </button>
        {TASK_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            className={t === type ? 'start selected' : 'start'}
            aria-pressed={t === type}
            onClick={() => {
              setType(t);
              setLimit(undefined);
            }}
          >
            <strong>{TASK_LABEL[t]}</strong>
            <span>{WHAT[t]}</span>
            <small>
              {minutes(t)} minutes · {count(ofType(t).length, 'sujet', 'sujets')}
            </small>
          </button>
        ))}
      </div>

      <h2 className="section-title">
        {TASK_LABEL[type]} · choisis un sujet
        <button type="button" className="btn primary" onClick={random}>
          <Icon name="shuffle" />
          Sujet au hasard
        </button>
      </h2>
      <fieldset className="limits">
        <legend>Temps</legend>
        {SINGLE_TASK_MINUTES.map((m) => (
          <button key={m} type="button" className={chosen === m ? 'limit on' : 'limit'} aria-pressed={chosen === m} onClick={() => setLimit(m)}>
            {m} min
            {m === recommended && <small>conseillé</small>}
          </button>
        ))}
        <button type="button" className={chosen === null ? 'limit on' : 'limit'} aria-pressed={chosen === null} onClick={() => setLimit(null)}>
          Sans chrono
        </button>
      </fieldset>
      <p className="hint">
        {chosen === null
          ? 'Sans chrono, le temps est seulement mesuré. Garde le chrono dès que tu connais la tâche : à l’examen, c’est lui qui manque.'
          : 'Le chrono démarre dès que tu choisis un sujet. Le hasard tire d’abord un sujet que tu n’as pas encore fait.'}
      </p>
      <ul className="card rows">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} written={texts.filter((t) => t.taskId === task.id)} onStart={() => begin('single', [task], limit)} />
        ))}
      </ul>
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
          {written.length
            ? `${count(written.length, 'fois', 'fois')}${scores.length ? ` · meilleur ${scoreText(Math.max(...scores))}` : ' · à corriger'}`
            : 'Jamais fait'}
        </span>
        <span className="task-go">
          Commencer
          <Icon name="arrow" size={16} />
        </span>
      </button>
    </li>
  );
}
