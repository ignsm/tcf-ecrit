import { useState } from 'react';
import { GUIDE, type GuideSection } from '../data/guide.ts';
import { countWords, splitParts } from '../domain/words.ts';
import { Icon } from '../ui/Icon.tsx';
import { PageHead } from '../ui/layout.tsx';

export function GuideView() {
  return (
    <>
      <PageHead title="Conseils" lead="Structure, formules et exemple pour chaque tâche. Ces conseils ne sont pas visibles dans l’éditeur, comme à l’examen." />
      <ul className="card rows guide">
        {GUIDE.map((section) => (
          <GuideRow key={section.id} section={section} />
        ))}
      </ul>
    </>
  );
}

function GuideRow({ section }: { section: GuideSection }) {
  const [open, setOpen] = useState(false);
  const { sample } = section;
  return (
    <li className={open ? 'open' : ''}>
      <button type="button" className="guide-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          <strong>{section.title}</strong>
          <small>{section.summary}</small>
        </span>
        <Icon name="chevron" />
      </button>
      {open && (
        <div className="guide-body">
          {section.time && <p className="guide-time">{section.time}</p>}
          {section.structure && (
            <ol className="guide-steps">
              {section.structure.map((s) => (
                <li key={s.step}>
                  <span>{s.step}</span>
                  <q lang="fr">{s.fr}</q>
                </li>
              ))}
            </ol>
          )}
          <ul className="guide-tips">
            {section.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
          {section.phrases && (
            <div className="guide-phrases">
              {section.phrases.map((group) => (
                <div key={group.label}>
                  <span>{group.label}</span>
                  <ul lang="fr">
                    {group.items.map((phrase) => (
                      <li key={phrase}>{phrase}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
          {sample && (
            <div className="guide-sample">
              <span>
                Exemple · {(section.id === 'T3' ? splitParts(sample.text) : [sample.text]).map(countWords).join(' + ')} mots · modèle de structure, à ne pas
                apprendre par cœur
              </span>
              <p className="prompt" lang="fr">
                {sample.prompt}
              </p>
              <p className="sample-text" lang="fr">
                {sample.text}
              </p>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
