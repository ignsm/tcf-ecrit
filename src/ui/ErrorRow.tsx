import type { ReviewError } from '../domain/types.ts';
import { Icon } from './Icon.tsx';

export function ErrorRow({ error, showKind = true }: { error: ReviewError; showKind?: boolean }) {
  return (
    <li className="error-row">
      <div className="error-pair" lang="fr">
        <span className="wrong">{error.wrong}</span>
        {error.right && (
          <>
            <span className="arrow" role="img" aria-label="correction">
              <Icon name="arrow" size={16} />
            </span>
            <span className="right">{error.right}</span>
          </>
        )}
      </div>
      {error.rule && <p className="error-rule">{error.rule}</p>}
      {showKind && error.kind && (
        <div className="error-meta">
          <span className="tag">{error.kind}</span>
        </div>
      )}
    </li>
  );
}
