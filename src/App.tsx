import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Asterisk,
  Boxes,
  Code2,
  Github,
  Linkedin,
  Mail,
  Menu,
  Network,
  Pause,
  Play,
  Server,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Contact } from './components/Contact';
import { SolarSystem } from './components/SolarSystem';
import { Toaster } from './components/ui/sonner';
import { useScrollStory } from './hooks/useScrollStory';
import './portfolio.css';
import './scenes.css';
import './hero.css';
import { Studies, StudyViewer } from './components/Studies';

const navigation = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'projets', label: 'Projets' },
  { id: 'expertise', label: 'Compétences' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'contact', label: 'Contact' },
];

const sectionIds = navigation.map(({ id }) => id);

const expertise = [
  {
    icon: Server,
    number: '01',
    title: 'Support & systèmes',
    description: 'Diagnostic, résolution d’incidents et accompagnement des utilisateurs.',
    tags: ['Windows Server', 'Active Directory', 'Microsoft 365', 'Citrix'],
  },
  {
    icon: ShieldCheck,
    number: '02',
    title: 'Réseaux & sécurité',
    description: 'Supervision, VPN, pare-feu et analyse des équipements réseau.',
    tags: ['FortiGate', 'Cisco', 'VPN', 'Supervision'],
  },
  {
    icon: Boxes,
    number: '03',
    title: 'Infrastructure & cloud',
    description:
      'Virtualisation, sauvegarde, infrastructure déclarative et automatisation de la configuration.',
    tags: ['VMware', 'Hyper-V', 'Veeam', 'Docker', 'Terraform', 'Ansible'],
  },
  {
    icon: Code2,
    number: '04',
    title: 'Développement',
    description: 'Création de projets web et automatisation de tâches techniques.',
    tags: ['React', 'TypeScript', 'Python', 'SQL'],
  },
];

function SceneRail({ label, className = '' }: { label: string; className?: string }) {
  return (
    <div className={`scene-rail ${className}`} aria-hidden="true">
      <span>{label}</span>
      <div className="scene-rail-track">
        <i />
      </div>
      <Asterisk size={18} />
    </div>
  );
}

function ExpertiseScene() {
  return (
    <div className="expertise-stage" data-scroll-scene>
      <div className="expertise-stage-inner section-shell">
        <div className="section-heading" data-reveal>
          <div>
            <p className="section-kicker">02 / COMPÉTENCES</p>
            <h2>
              Mes outils <em>au quotidien.</em>
            </h2>
          </div>
          <p>J’utilise ces outils en support, en supervision et dans mes laboratoires de formation.</p>
        </div>
        <div className="expertise-network">
          <svg
            className="expertise-connections"
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <g className="expertise-connection-base">
              <path d="M420 120 C480 120 460 250 500 250 S520 380 580 380" />
              <path d="M580 120 C520 120 540 250 500 250 S480 380 420 380" />
            </g>
            <g className="expertise-connection-active">
              <path d="M420 120 C480 120 460 250 500 250 S520 380 580 380" pathLength="1" />
              <path d="M580 120 C520 120 540 250 500 250 S480 380 420 380" pathLength="1" />
            </g>
          </svg>
          <div className="expertise-hub" aria-hidden="true">
            <div className="expertise-hub-ring" />
            <div className="expertise-hub-core">
              <Network size={31} />
              <span>IT</span>
            </div>
          </div>
          <div className="expertise-grid">
            {expertise.map(({ icon: Icon, ...area }, index) => (
              <article className="expertise-card" data-reveal data-stagger={index % 2} key={area.title}>
                <div className="expertise-card-top">
                  <span className="expertise-number">{area.number} / 04</span>
                  <Icon size={28} aria-hidden="true" />
                </div>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
                <div className="expertise-tags">
                  {area.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="scene-outro">
          <SceneRail label="ÉCOSYSTÈME / 04 DOMAINES" />
          <a className="chapter-forward" href="#parcours">
            Découvrir mon parcours <ArrowDown size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

const journey = [
  {
    year: '2026',
    label: 'DEPUIS AOÛT 2026 · ALTERNANCE',
    title: 'Technicien informatique',
    place: 'ACCESS GROUP · Annecy',
    detail:
      'Support informatique à distance, échanges avec les clients et supervision des infrastructures de plusieurs organisations.',
  },
  {
    year: '2026',
    label: '2026 — 2027 · FORMATION',
    title: 'Bachelor ASRC',
    place: 'Saint-Michel Annecy',
    detail: 'Administration des systèmes, réseaux et cybersécurité.',
  },
  {
    year: '2024',
    label: '2024 — 2026 · FORMATION',
    title: 'BTS CIEL',
    place: 'Saint-Michel Annecy',
    detail: 'Cybersécurité, informatique, réseaux et électronique.',
  },
  {
    year: '2025',
    label: 'MAI — AOÛT 2025 · STAGE',
    title: 'Stagiaire en informatique',
    place: 'TERACTEM · Annecy',
    detail: 'Première expérience de terrain en support, maintenance et gestion de parc informatique.',
  },
  {
    year: '2023',
    label: '2023 — 2024 · CANADA',
    title: 'Urbanisme et management d’équipe',
    place: 'Université de Montréal · Pizzeria Bros',
    detail:
      'Une année d’études à Montréal et neuf mois comme chef d’équipe en restauration : coordination de 3 à 4 personnes, autonomie et adaptation à une autre culture.',
  },
];

function JourneyScene({ onCvRequest }: { onCvRequest: () => void }) {
  return (
    <section id="parcours" className="journey-section" data-scroll-scene>
      <div className="scene-horizon journey-horizon" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="section-shell journey-layout">
        <div className="journey-intro">
          <p className="section-kicker">03 / PARCOURS</p>
          <h2>
            Mon <em>parcours.</em>
          </h2>
          <p>Après un BTS CIEL à Annecy, je poursuis un Bachelor ASRC en alternance chez ACCESS GROUP.</p>
          <div className="journey-display" aria-hidden="true">
            <span>
              TRAJECTOIRE / <span data-journey-index>01</span> — 05
            </span>
            <strong data-journey-year>2026</strong>
            <div>
              <i />
            </div>
          </div>
          <a
            className="action action-blue"
            href="https://www.linkedin.com/in/tom-franzi/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Voir mon profil LinkedIn <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a className="journey-cv-link" href="#contact" onClick={onCvRequest}>
            Demander mon CV <Mail size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="timeline">
          {journey.map((entry, index) => (
            <article
              data-reveal
              data-timeline-entry={index}
              data-year={entry.year}
              data-current={index === 0}
              key={entry.title}
            >
              <span className="timeline-dot" />
              <div className="timeline-entry">
                <div className="timeline-entry-top">
                  <span className="timeline-label">{entry.label}</span>
                  <span className="timeline-entry-index">0{index + 1}</span>
                </div>
                <h3>{entry.title}</h3>
                <p className="timeline-place">{entry.place}</p>
                <p>{entry.detail}</p>
              </div>
            </article>
          ))}
          <div className="other-experience" data-reveal>
            <span>AUTRES EXPÉRIENCES</span>
            <p>
              Employé polyvalent chez McDonald’s à Annecy (2024–2025) et vendeur chez PAUL à Pringy (été
              2024).
            </p>
          </div>
        </div>
      </div>
      <div className="section-shell">
        <div className="journey-note" data-reveal>
          <span>AU-DELÀ DE L’INFORMATIQUE</span>
          <h3>Explorer, sous l’eau et ailleurs.</h3>
          <p>
            Neuf mois de vie et de travail à Montréal m’ont apporté autonomie et sens des responsabilités.
            Passionné de plongée, je suis titulaire du Niveau 3 CMAS, membre du CSA d’Annecy et en formation
            pour devenir instructeur.
          </p>
        </div>
        <div className="scene-outro">
          <SceneRail label="TRAJECTOIRE / PARCOURS" />
          <a className="chapter-forward" href="#contact">
            Parlons ensemble <ArrowDown size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

const focusAreas = [
  { title: 'Diagnostic FortiGate', slug: 'fortigate', domain: 'Réseaux' },
  { title: 'Versions de FortiOS et FortiClient', slug: 'veille', domain: 'Cybersécurité' },
  { title: 'Déploiement de QuickNotes', slug: 'quicknotes', domain: 'Automatisation' },
];

const StableExpertiseScene = memo(ExpertiseScene);

const StableJourneyScene = memo(JourneyScene);
const StableContact = memo(Contact);

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('accueil');
  const [filter, setFilter] = useState('Tous');
  const [focus, setFocus] = useState(0);
  const [paused, setPaused] = useState(false);
  const [request, setRequest] = useState<{ subject: string }>();
  const [backVisible, setBackVisible] = useState(false);
  const requestCv = useCallback(() => setRequest({ subject: 'CV' }), []);
  const ask = useCallback((subject: string) => setRequest({ subject }), []);
  const siteRef = useRef<HTMLDivElement>(null);
  const orbitProgress = useRef(0);
  useScrollStory({
    root: siteRef,
    orbitProgress,
    sectionIds,
    onSection: setActive,
    onBackToTop: setBackVisible,
    contentKey: filter,
  });

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();
      }
    };
    const closeOutside = (event: Event) => {
      if (event.target instanceof Element && !event.target.closest('.site-header')) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    window.addEventListener('keydown', closeOnEscape);
    const first = document.querySelector<HTMLAnchorElement>('.main-nav a');
    first?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [menuOpen]);

  const selected = focusAreas[focus];
  return (
    <div className="portfolio-site" data-paused={paused} ref={siteRef}>
      <div className="reading-progress" aria-hidden="true" />
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <header className="site-header">
        <div className="header-inner">
          <a
            className="brand"
            href="#accueil"
            onClick={() => setMenuOpen(false)}
            aria-label="TF. Tom Franzi, retour à l’accueil"
          >
            <span className="brand-mark" aria-hidden="true">
              TF<span>.</span>
            </span>
            <span className="brand-name">TOM FRANZI</span>
          </a>
          <nav
            className={`main-nav ${menuOpen ? 'open' : ''}`}
            id="main-navigation"
            aria-label="Navigation principale"
          >
            {navigation.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={active === item.id ? 'active' : ''}
                aria-current={active === item.id ? 'location' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a href="#contact" className="header-contact" onClick={() => setMenuOpen(false)}>
            Parlons ensemble <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      <main id="contenu">
        <section id="accueil" className="hero-section">
          <div className="hero-grid section-shell">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="location-dot" /> Annecy, France <span className="eyebrow-line" /> Bachelor
                ASRC
              </p>
              <h1>
                Tom Franzi<span>.</span>
              </h1>
              <p className="hero-role">
                Technicien systèmes
                <br /> et réseaux
              </p>
              <p className="hero-lead">
                En alternance chez <strong>ACCESS GROUP</strong>, je diagnostique les incidents réseau et je
                supervise les infrastructures de nos clients. En laboratoire, j’automatise les déploiements.
              </p>
              <div className="hero-actions">
                <a className="action action-blue" href="#projets">
                  Explorer mes projets <ArrowDown size={18} />
                </a>
                <a className="action action-outline" href="#contact" onClick={requestCv}>
                  Demander mon CV <Mail size={17} />
                </a>
              </div>
              <div className="hero-social">
                <a
                  href="https://github.com/tomfranzi"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub de Tom Franzi"
                >
                  <Github size={19} />
                </a>
                <a
                  href="https://www.linkedin.com/in/tom-franzi/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn de Tom Franzi"
                >
                  <Linkedin size={19} />
                </a>
                <a href="mailto:tomtomfranzi74@gmail.com" aria-label="Envoyer un email à Tom Franzi">
                  <Mail size={19} />
                </a>
                <a href="#parcours" className="profile-link">
                  Mon parcours <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
            <div className="hero-visual-shell" id="exploration">
              <div className="hero-visual" data-focus={focus}>
                <div className="visual-center">
                  <SolarSystem
                    focus={focus}
                    onFocusChange={setFocus}
                    scrollProgress={orbitProgress}
                    paused={paused}
                  />
                </div>
                <div className="orbit-guide">
                  <span>Faites glisser la sphère ou choisissez un domaine</span>
                  <button
                    type="button"
                    className="motion-toggle"
                    onClick={() => setPaused(!paused)}
                    aria-label={paused ? 'Reprendre l’animation' : 'Mettre l’animation en pause'}
                  >
                    {paused ? <Play size={15} /> : <Pause size={15} />}
                  </button>
                </div>
                <div aria-live="polite">
                  <a
                    key={selected.slug}
                    className="focus-link"
                    href={'#cas/' + selected.slug}
                    aria-haspopup="dialog"
                  >
                    <div>
                      <span>
                        0{focus + 1} / {selected.domain}
                      </span>
                      <strong>{selected.title}</strong>
                    </div>
                    <span className="focus-action">
                      Voir le cas <ArrowUpRight size={18} />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Studies filter={filter} onSelect={setFilter} />

        <section id="expertise" className="expertise-section">
          <StableExpertiseScene />
        </section>

        <StableJourneyScene onCvRequest={requestCv} />

        <StableContact request={request} />
      </main>
      <StudyViewer onQuestion={ask} />
      <Toaster />
      <a
        href="#accueil"
        className="back-to-top"
        aria-label="Revenir en haut de la page"
        tabIndex={backVisible ? 0 : -1}
        data-visible={backVisible}
      >
        <ArrowDown size={18} aria-hidden="true" />
      </a>
    </div>
  );
}
