import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy, MessageCircle, X } from 'lucide-react';
import { filterStudies, filters, linkedStudy, type Study } from '../cases';
import { CaseArt } from './CaseArt';
import './studies.css';

const scenarios: Record<string, [string, string][]> = {
  fortigate: [
    [
      'Lien indisponible',
      'Le cluster signale la perte de cette liaison. Cela ne permet pas, à lui seul, de conclure à une interruption du trafic.',
    ],
    [
      'Lien actif',
      'En fonctionnement normal, les membres échangent leurs signaux de présence sur cette liaison. Ce schéma de référence ne décrit pas la clôture du ticket.',
    ],
  ],
  quicknotes: [
    ['Bases accessibles', 'Les deux API peuvent exécuter leur requête de contrôle. Chacune répond HTTP 200.'],
    [
      'Panne en test',
      'Si la base de test ne répond plus, la route de santé de test renvoie HTTP 503. Le développement conserve sa propre base.',
    ],
  ],
  tickets: [
    [
      'Attribuer',
      'Un membre prend en charge le ticket. Un autre membre ne peut pas se l’attribuer directement.',
    ],
    ['Transférer', 'Le bot retire l’attribution et réserve la reprise au rôle choisi.'],
    [
      'Reprendre',
      'Le nouveau responsable appartient au rôle destinataire. Le bot met à jour les droits d’écriture et le message du salon.',
    ],
  ],
};

function Detail({
  study,
  onDismiss,
  ask,
}: {
  study: Study;
  onDismiss: () => void;
  ask: (title: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [variant, setVariant] = useState(0);
  const [sharing, setSharing] = useState<'idle' | 'copied' | 'manual'>('idle');
  const options = scenarios[study.slug];
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setSharing('copied');
    } catch {
      setSharing('manual');
    }
  };

  return (
    <dialog
      className="study-dialog"
      ref={dialog}
      aria-labelledby="study-title"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
    >
      <div className="study-top">
        <span>{study.scope}</span>
        <button type="button" onClick={onDismiss} aria-label="Fermer la fiche">
          <X size={22} />
        </button>
      </div>
      <div className="study-inside">
        <h2 id="study-title">{study.title}</h2>
        <p>{study.summary}</p>
        <div className="study-demo">
          <CaseArt slug={study.slug} variant={variant} />
          {options && (
            <div className="demo-controls">
              <p>Simulation interactive</p>
              <div role="group" aria-label="Choisir un scénario">
                {options.map(([label], i) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={i === variant}
                    onClick={() => setVariant(i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div aria-live="polite">{options[variant][1]}</div>
            </div>
          )}
        </div>
        <ol>
          {study.steps.map(([title, detail], i) => (
            <li key={title}>
              <span aria-hidden="true">0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="outcome">
          <h3>À retenir</h3>
          <p>{study.takeaway}</p>
        </div>
        {study.source && (
          <a className="study-source" target="_blank" rel="noopener noreferrer" href={study.source[1]}>
            {study.source[0]} <ArrowUpRight size={17} />
          </a>
        )}
        <div className="study-tools">
          <button
            type="button"
            className="action"
            onClick={() => {
              // Restore focus and release the document scroll lock before navigating.
              dialog.current?.close();
              ask(study.title);
            }}
          >
            <MessageCircle size={18} />
            Me poser une question
          </button>
          <button type="button" onClick={copy} aria-live="polite">
            {sharing === 'copied' ? (
              <>
                <Check size={17} />
                Lien copié
              </>
            ) : (
              <>
                <Copy size={17} />
                Copier le lien
              </>
            )}
          </button>
        </div>
        {sharing === 'manual' && (
          <input
            readOnly
            aria-label="Lien à copier"
            onFocus={(e) => e.currentTarget.select()}
            value={location.href}
          />
        )}
      </div>
    </dialog>
  );
}

export function StudyViewer({ onQuestion }: { onQuestion: (title: string) => void }) {
  const [study, setStudy] = useState(() => linkedStudy(location.hash));
  const previous = useRef<string | null>(null);
  const opener = useRef<HTMLAnchorElement | null>(null);
  useEffect(() => {
    if (!study && opener.current && location.hash !== '#contact') {
      opener.current.focus({ preventScroll: true });
      opener.current = null;
    }
  }, [study]);
  useEffect(() => {
    const rememberOpener = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const link = event.target.closest<HTMLAnchorElement>('a[aria-haspopup="dialog"]');
      if (link) opener.current = link;
    };
    let last = location.hash;
    const change = () => {
      const current = linkedStudy(location.hash);
      if (current && !linkedStudy(last)) previous.current = last;
      setStudy(current);
      last = location.hash;
    };
    window.addEventListener('hashchange', change);
    document.addEventListener('click', rememberOpener);
    return () => {
      window.removeEventListener('hashchange', change);
      document.removeEventListener('click', rememberOpener);
    };
  }, []);
  if (!study) return null;
  const close = () => {
    if (previous.current !== null) history.back();
    else location.replace('#projets');
  };
  return (
    <Detail
      key={study.slug}
      study={study}
      onDismiss={close}
      ask={(title) => {
        opener.current = null;
        onQuestion(title);
        requestAnimationFrame(() => {
          location.replace('#contact');
        });
      }}
    />
  );
}

export const Studies = memo(function Studies({
  filter,
  onSelect,
}: {
  filter: string;
  onSelect: (filter: string) => void;
}) {
  const results = filterStudies(filter);
  const isFeature = (slug: string) =>
    results.length === 1 || (filter === 'Tous' && (slug === 'fortigate' || slug === 'heimdall'));
  return (
    <section id="projets" className="projects-section">
      <div className="section-shell">
        <div className="section-heading" data-reveal>
          <div>
            <p className="section-kicker">01 / PROJETS</p>
            <h2>
              Projets et <em>cas pratiques.</em>
            </h2>
          </div>
          <p>
            Ouvrez une fiche pour suivre le diagnostic, explorer une simulation ou consulter les choix
            techniques du projet.
          </p>
        </div>
        <div className="filter-row" role="group" aria-label="Filtrer les projets">
          {filters.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => onSelect(item)}
              aria-pressed={filter === item}
              className={filter === item ? 'selected' : ''}
            >
              {item}
            </button>
          ))}
          <span role="status">
            {results.length} {results.length === 1 ? 'fiche' : 'fiches'}
          </span>
        </div>
        <div className="study-grid">
          {results.map((study) => (
            <article key={study.slug} className={'study-card' + (isFeature(study.slug) ? ' wide' : '')}>
              <CaseArt slug={study.slug} />
              <div className="study-body">
                <div className="study-type">{study.scope}</div>
                <h3>{study.title}</h3>
                <p>{study.summary}</p>
                <ul>
                  {study.stack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <a
                  aria-haspopup="dialog"
                  href={'#cas/' + study.slug}
                  aria-label={'Voir le détail de ' + study.title}
                >
                  Voir le détail <ArrowUpRight size={19} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
        <div className="project-outro">
          <a
            className="chapter-forward"
            href="https://github.com/tomfranzi"
            target="_blank"
            rel="noopener noreferrer"
          >
            Explorer mon GitHub <ArrowUpRight size={17} />
          </a>
          <a className="chapter-forward" href="#expertise">
            Mes compétences <ArrowDown size={17} />
          </a>
        </div>
      </div>
    </section>
  );
});
