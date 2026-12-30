import { TASKS } from '../domain/bank.ts';
import { newDraft, pickTask } from '../domain/session.ts';
import { type SessionMode, TASK_LABEL, TASK_TYPES, type TaskType } from '../domain/types.ts';
import { STORAGE_FAILED, store, useStore } from '../store.ts';
import { PageHead } from '../ui/layout.tsx';
import { toast } from '../ui/toast.tsx';

const WHAT: Record<TaskType, string> = {
  T1: 'Message · 60–120 mots',
  T2: 'Article · 120–150 mots',
  T3: 'Opinions · 120–180 mots',
};

const bankSize = (type: TaskType) => TASKS.filter((t) => t.type === type).length;
const minutes = (type: TaskType) => TASKS.find((t) => t.type === type)?.minutes ?? 0;

export function HomeView() {
  const { texts } = useStore();

  const start = (mode: SessionMode, types: readonly TaskType[]) => {
    const picked = types.flatMap((type) => pickTask(type, TASKS, texts) ?? []);
    if (picked.length !== types.length) return toast('La banque ne contient pas de tâche de ce type');
    if (!store.setDraft(newDraft(mode, picked))) toast(STORAGE_FAILED);
  };

  return (
    <>
      <PageHead
        title="Expression écrite"
        lead="Comme à l’examen : consigne, zone de saisie, chrono et compteur de mots. Sans correcteur, remplacement automatique, copier-coller ni annulation. À la fin du temps, la zone se bloque et les textes sont rendus."
      />
      <div className="starts">
        <button type="button" className="start exam-start" onClick={() => start('exam', TASK_TYPES)}>
          <strong>Examen complet</strong>
          <span>3 tâches à la suite</span>
          <small>60 minutes · {TASK_TYPES.map(minutes).join(' + ')}</small>
        </button>
        {TASK_TYPES.map((type) => (
          <button key={type} type="button" className="start" onClick={() => start('single', [type])}>
            <strong>{TASK_LABEL[type]}</strong>
            <span>{WHAT[type]}</span>
            <small>
              {minutes(type)} minutes · banque : {bankSize(type)}
            </small>
          </button>
        ))}
      </div>
      <p className="hint">La tâche est tirée parmi celles que tu n’as pas encore faites. Tu la découvres au démarrage.</p>

      <h2 className="section-title">Comment ça marche</h2>
      <ol className="card rows steps">
        <li>
          <strong>Écris</strong>
          <span>
            Le chrono tourne même si tu fermes la page. Tes textes restent dans ce navigateur. Ils n’en sortent que si tu lances une correction avec ta clé API.
          </span>
        </li>
        <li>
          <strong>Fais corriger</strong>
          <span>
            Copie la demande dans ChatGPT ou Claude et colle la réponse, ou ajoute ta clé API dans les <a href="#/reglages">réglages</a> pour corriger ici.
          </span>
        </li>
        <li>
          <strong>Progresse</strong>
          <span>
            Chaque texte garde sa note sur 20, le niveau NCLC correspondant et la liste de ses <a href="#/erreurs">erreurs</a>.
          </span>
        </li>
      </ol>
    </>
  );
}
