import { count } from '../domain/format.ts';
import { ERROR_KINDS, type ErrorKind, type ReviewError } from '../domain/types.ts';
import { useStore } from '../store.ts';
import { ErrorRow } from '../ui/ErrorRow.tsx';
import { Empty, PageHead } from '../ui/layout.tsx';

const OTHER = 'autres';

export function ErrorsView() {
  const { texts } = useStore();
  // Newest first: the last mistakes are the ones to look at.
  const errors = texts.flatMap((t) => t.review?.errors ?? []).reverse();
  const groups = new Map<ErrorKind | typeof OTHER, ReviewError[]>();
  for (const kind of [...ERROR_KINDS, OTHER] as const) groups.set(kind, []);
  for (const error of errors) groups.get(error.kind ?? OTHER)?.push(error);
  const filled = [...groups].filter(([, list]) => list.length).sort((a, b) => b[1].length - a[1].length);

  return (
    <>
      <PageHead title="Erreurs" lead="Toutes les erreurs relevées dans tes textes corrigés, par type, les plus fréquentes d’abord." />
      {!errors.length && <Empty title="Aucune erreur pour l’instant">Elles apparaissent ici après la correction d’un texte.</Empty>}
      {filled.map(([kind, list]) => (
        <section key={kind} className="group">
          <h2>
            {kind}
            <span>{count(list.length, 'erreur', 'erreurs')}</span>
          </h2>
          <ul className="card error-list">
            {list.map((error, i) => (
              <ErrorRow key={i} error={error} showKind={false} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
