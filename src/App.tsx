import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Asterisk, Boxes, CheckCircle2, Code2, Database, Github, HardDrive, Linkedin, Mail, Menu, Network, Server, ShieldCheck, Workflow, X } from 'lucide-react';
import { Contact } from './components/Contact';
import { SolarSystem } from './components/SolarSystem';
import { Toaster } from './components/ui/sonner';
import { useScrollStory } from './hooks/useScrollStory';
import './portfolio.css';
import './scenes.css';

const navigation = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'projets', label: 'Projets' },
  { id: 'expertise', label: 'Compétences' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'contact', label: 'Contact' },
];

const sectionIds = navigation.map(({ id }) => id);

const projects = [
  {
    title: 'Portfolio personnel', type: 'Web', year: '01',
    description: 'Un portfolio responsive qui présente mon parcours et mes projets. Déploiement sur Vercel, navigation interactive et formulaire de contact.',
    image: '/images/site.png', alt: 'Aperçu du portfolio personnel',
    tags: ['React', 'TypeScript', 'Vite'],
    demo: 'https://www.tomfranzi.com/', source: 'https://github.com/tomfranzi/Portefolio',
  },
  {
    title: 'Terrarium connecté', type: 'IoT', year: '02',
    description: 'Une application mobile pour suivre les capteurs et piloter l’environnement d’un terrarium intelligent en temps réel.',
    image: '/images/terrarium.png', alt: 'Interface de l’application de terrarium connecté',
    tags: ['C#', '.NET MAUI', 'IoT'],
    source: 'https://github.com/alexdhh/zbeubarium_app',
  },
  {
    title: 'Emotion Recognizer', type: 'IA', year: '03',
    description: 'Une application de reconnaissance des émotions via webcam, réalisée dans le cadre d’un projet collectif.',
    image: '/images/emotion.png', alt: 'Aperçu du projet Emotion Recognizer',
    tags: ['Python', 'IA', 'Web'],
    demo: 'https://emotionrecognizer.onrender.com/', source: 'https://github.com/francoisdcre/EmotionRecognizer',
  },
  {
    title: 'Heimdall AI', type: 'IA', year: '04',
    description: 'Surveillance audio intelligente pour les salles techniques : détection locale des anomalies et alertes mobiles. 2e place au Challenge IA 2026 de Saint-Michel.',
    image: '', alt: '',
    tags: ['Raspberry Pi 5', 'YAMNet', '.NET MAUI'],
    source: 'https://github.com/tomfranzi/Heimdall_AI',
  },
];

const expertise = [
  { icon: Server, number: '01', title: 'Support & systèmes', description: 'Diagnostic, résolution d’incidents et accompagnement des utilisateurs.', tags: ['Windows Server', 'Active Directory', 'Microsoft 365', 'Citrix'] },
  { icon: ShieldCheck, number: '02', title: 'Réseaux & sécurité', description: 'Supervision, VPN, pare-feu et analyse des équipements réseau.', tags: ['Fortinet', 'Cisco', 'VPN', 'Supervision'] },
  { icon: Boxes, number: '03', title: 'Infrastructure & cloud', description: 'Virtualisation, sauvegarde, infrastructure déclarative et automatisation de la configuration.', tags: ['VMware', 'Hyper-V', 'Veeam', 'Docker', 'Terraform', 'Ansible'] },
  { icon: Code2, number: '04', title: 'Développement', description: 'Création de projets web et automatisation de tâches techniques.', tags: ['React', 'TypeScript', 'Python', 'SQL'] },
];


const fieldExamples = [
  { icon: Server, category: 'Supervision', title: 'Retour en service après une coupure', action: 'Suivi d’un commutateur indisponible après une coupure électrique. Vérification du retour en ligne dans la supervision après le redémarrage des onduleurs par le client.', result: 'Équipement à nouveau supervisé ; résolution confirmée par téléphone.' },
  { icon: Network, category: 'Réseaux', title: 'Diagnostic d’un cluster de pare-feu', action: 'Vérification de la connectivité et de l’état de la haute disponibilité. Analyse du lien HA et préparation des éléments techniques pour le support constructeur.', result: 'Lien HA signalé indisponible ; diagnostic transmis au support pour approfondissement.' },
  { icon: HardDrive, category: 'Systèmes', title: 'Extension d’un volume Windows', action: 'Après ajout de capacité sur l’hyperviseur, extension du volume depuis le serveur Windows virtualisé.', result: '10 Go supplémentaires disponibles sur le volume ; intervention clôturée.' },
];

function SceneRail({ label, className = '' }: { label: string; className?: string }) {
  return <div className={`scene-rail ${className}`} aria-hidden="true"><span>{label}</span><div className="scene-rail-track"><i /></div><Asterisk size={18} /></div>;
}

function DiagramRoute({ split = false }: { split?: boolean }) {
  const route = split ? 'M50 0 V16 H25 V34 M50 16 H75 V34' : 'M25 0 V18 H50 V34 M75 0 V18 H50';
  return (
    <div className={`diagram-connector ${split ? 'diagram-split' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 100 34" preserveAspectRatio="none">
        <path d={route} className="diagram-route" vectorEffect="non-scaling-stroke" />
        <path d={route} className="diagram-route-active" pathLength="1" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function QuickNotesCase() {
  return (
    <article className="quicknotes-case feature-scene" data-scroll-scene>
      <div className="scene-horizon" aria-hidden="true"><i /><i /><i /></div>
      <div className="quicknotes-inner section-shell">
        <div className="quicknotes-copy" data-reveal>
          <p className="feature-label"><span /> PROJET DE FORMATION · BACHELOR ASRC</p>
          <h3>QuickNotes <span>IaC.</span></h3>
          <p className="feature-lead">Une infrastructure, deux environnements.</p>
          <p>Déployer une application de prise de notes et reproduire son infrastructure sur deux environnements de laboratoire, avec des outils d’automatisation.</p>
          <dl className="case-details">
            <div><dt>Ma contribution</dt><dd>Définition des ressources locales avec Terraform, inventaires Ansible par environnement, configuration des services et vérification de leur disponibilité.</dd></div>
            <div><dt>Résultats vérifiés</dt><dd>Environnements dev et test accessibles, contrôles HTTP de santé et smoke tests réussis.</dd></div>
          </dl>
          <div className="project-tags" aria-label="Technologies du projet">{['Terraform', 'Ansible', 'Docker', 'Flask', 'PostgreSQL'].map((tag) => <span key={tag}>{tag}</span>)}</div>
          <p className="case-scope">Périmètre : environnement de formation local, pas une mise en production.</p>
        </div>
        <figure className="quicknotes-diagram" data-scroll-scene>
          <div className="diagram-caption"><span>ARCHITECTURE SIMPLIFIÉE</span><span>LAB LOCAL</span></div>
          <div className="diagram-phase">01 / DÉFINIR ET CONFIGURER</div>
          <div className="diagram-tools">
            <div><Workflow size={25} aria-hidden="true" /><strong>Terraform</strong><small>Ressources</small></div>
            <div><Server size={25} aria-hidden="true" /><strong>Ansible</strong><small>Configuration</small></div>
          </div>
          <DiagramRoute />
          <div className="diagram-phase">02 / DÉPLOYER</div>
          <div className="diagram-platform"><Boxes size={25} aria-hidden="true" /><strong>Docker</strong><small>Réseaux, volumes et conteneurs</small></div>
          <DiagramRoute split />
          <div className="diagram-phase">03 / VÉRIFIER</div>
          <div className="diagram-environments">
            {['DEV', 'TEST'].map((env) => <div className="diagram-environment" key={env}><Database size={22} aria-hidden="true" /><strong>{env}</strong><small>Application · PostgreSQL</small><span><CheckCircle2 size={13} aria-hidden="true" /> HTTP 200</span></div>)}
          </div>
          <figcaption>Deux environnements de test, une démarche reproductible.</figcaption>
        </figure>
      </div>
      <div className="section-shell"><SceneRail label="01 / INFRASTRUCTURE" /></div>
    </article>
  );
}

function ProjectPanel({ project }: { project: typeof projects[number] }) {
  return (
    <article className={`project-card project-panel project-panel-${project.year}`} data-scroll-scene>
      <div className="project-panel-inner section-shell">
        <div className="project-visual">
          <span className="project-big-number" aria-hidden="true">{project.year}</span>
          <div className="project-visual-frame">
            <div className="project-frame-top"><span><i /><i /><i /></span><span>{project.type.toUpperCase()} / PROJET {project.year}</span></div>
            <div className={`project-image ${project.image ? '' : 'project-image-heimdall'}`}>
              {project.image ? <img src={project.image} alt={project.alt} loading="lazy" decoding="async" /> : <div className="heimdall-art" role="img" aria-label="Illustration abstraite d’une onde audio analysée par Heimdall AI"><span>HEIMDALL<span className="art-accent"> AI</span></span><div className="sound-wave"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><small>INTELLIGENT AUDIO MONITORING</small></div>}
            </div>
            <div className="project-frame-bottom"><span>RÉALISATION / {project.year}</span><Asterisk size={17} aria-hidden="true" /></div>
          </div>
          <span className="project-type">{project.type}</span>
        </div>
        <div className="project-body" data-reveal>
          <span className="project-index">PROJET / {project.year}</span>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <div className="project-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          <div className="project-links">{'demo' in project && project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer">Voir le projet <ArrowUpRight size={17} aria-hidden="true" /></a>}<a href={project.source} target="_blank" rel="noopener noreferrer">Code source <ArrowUpRight size={17} aria-hidden="true" /></a></div>
        </div>
      </div>
      <div className="section-shell"><SceneRail label={`PROJET / ${project.year}`} /></div>
    </article>
  );
}

function ExpertiseScene() {
  return (
    <div className="expertise-stage" data-scroll-scene>
      <div className="expertise-stage-inner section-shell">
        <div className="section-heading" data-reveal>
          <div><p className="section-kicker">02 / COMPÉTENCES</p><h2>Une curiosité <em>sans frontières.</em></h2></div>
          <p>Du poste utilisateur à l’infrastructure, j’apprends chaque jour sur le terrain et dans mes projets.</p>
        </div>
        <div className="expertise-network">
          <svg className="expertise-connections" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <g className="expertise-connection-base"><path d="M420 120 C480 120 460 250 500 250 S520 380 580 380" /><path d="M580 120 C520 120 540 250 500 250 S480 380 420 380" /></g>
            <g className="expertise-connection-active"><path d="M420 120 C480 120 460 250 500 250 S520 380 580 380" pathLength="1" /><path d="M580 120 C520 120 540 250 500 250 S480 380 420 380" pathLength="1" /></g>
          </svg>
          <div className="expertise-hub" aria-hidden="true"><div className="expertise-hub-ring" /><div className="expertise-hub-core"><Network size={31} /><span>IT</span></div></div>
          <div className="expertise-grid">
            {expertise.map(({ icon: Icon, ...area }, index) => <article className="expertise-card" data-reveal data-stagger={index % 2} key={area.title}>
              <div className="expertise-card-top"><span className="expertise-number">{area.number} / 04</span><Icon size={28} aria-hidden="true" /></div>
              <h3>{area.title}</h3><p>{area.description}</p><div className="expertise-tags">{area.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </article>)}
          </div>
        </div>
        <SceneRail label="ÉCOSYSTÈME / 04 DOMAINES" />
      </div>
    </div>
  );
}

function FieldExamples() {
  return (
    <div className="field-examples" data-scroll-scene>
      <div className="field-scene-inner section-shell">
        <div className="field-heading" data-reveal>
          <div><p className="section-kicker">EN ALTERNANCE</p><h3>Sur<br />{' '}le terrain<span>.</span></h3></div>
          <p>Exemples d’interventions en support et supervision, anonymisés pour préserver la confidentialité des clients.</p>
          <div className="field-meter" aria-hidden="true"><span>03</span> <span>INTERVENTIONS<br />CONCRÈTES</span></div>
        </div>
        <div className="field-grid">
          {fieldExamples.map(({ icon: Icon, category, title, action, result }, index) => <article className="field-card" key={title} data-scroll-scene data-reveal>
            <div className="field-card-top"><div className="field-category"><Icon size={20} aria-hidden="true" /> {category}</div><span className="field-index">0{index + 1}</span></div>
            <h4>{title}</h4>
            <p>{action}</p>
            <div className="field-result"><span>RÉSULTAT / SUIVI</span><p>{result}</p></div>
          </article>)}
        </div>
      </div>
      <div className="section-shell scene-outro"><SceneRail label="EXEMPLES / TERRAIN" /><a className="chapter-forward" href="#parcours">Découvrir mon parcours <ArrowDown size={18} aria-hidden="true" /></a></div>
    </div>
  );
}

const journey = [
  { year: '2026', label: 'DEPUIS AOÛT 2026 · ALTERNANCE', title: 'Technicien informatique', place: 'ACCESS GROUP · Annecy', detail: 'Support informatique à distance, échanges avec les clients et supervision des infrastructures de plusieurs organisations.' },
  { year: '2026', label: '2026 — 2027 · FORMATION', title: 'Bachelor ASRC', place: 'Saint-Michel Annecy', detail: 'Administration des systèmes, réseaux et cybersécurité.' },
  { year: '2024', label: '2024 — 2026 · FORMATION', title: 'BTS CIEL', place: 'Saint-Michel Annecy', detail: 'Cybersécurité, informatique, réseaux et électronique.' },
  { year: '2025', label: 'MAI — AOÛT 2025 · STAGE', title: 'Stagiaire en informatique', place: 'TERACTEM · Annecy', detail: 'Première expérience de terrain en support, maintenance et gestion de parc informatique.' },
  { year: '2023', label: '2023 — 2024 · CANADA', title: 'Urbanisme et management d’équipe', place: 'Université de Montréal · Pizzeria Bros', detail: 'Une année d’études à Montréal et neuf mois comme chef d’équipe en restauration : coordination de 3 à 4 personnes, autonomie et adaptation à une autre culture.' },
];

function JourneyScene({ onCvRequest }: { onCvRequest: () => void }) {
  return (
    <section id="parcours" className="journey-section" data-scroll-scene>
      <div className="scene-horizon journey-horizon" aria-hidden="true"><i /><i /><i /></div>
      <div className="section-shell journey-layout">
        <div className="journey-intro">
          <p className="section-kicker">03 / PARCOURS</p>
          <h2>Apprendre.<br />{' '}<em>Faire.</em><br />{' '}Avancer.</h2>
          <p>Mon alternance et mes projets me permettent de progresser chaque jour dans les réseaux, l’infrastructure et la cybersécurité.</p>
          <div className="journey-display" aria-hidden="true"><span>TRAJECTOIRE / <span data-journey-index>01</span> — 05</span><strong data-journey-year>2026</strong><div><i /></div></div>
          <a className="action action-blue" href="https://www.linkedin.com/in/tom-franzi/" target="_blank" rel="noopener noreferrer">Voir mon profil LinkedIn <ArrowUpRight size={18} aria-hidden="true" /></a>
          <a className="journey-cv-link" href="#contact" onClick={onCvRequest}>Demander mon CV <Mail size={16} aria-hidden="true" /></a>
        </div>
        <div className="timeline">
          {journey.map((entry, index) => <article data-reveal data-timeline-entry={index} data-year={entry.year} data-current={index === 0} key={entry.title}>
            <span className="timeline-dot" /><div className="timeline-entry">
              <div className="timeline-entry-top"><span className="timeline-label">{entry.label}</span><span className="timeline-entry-index">0{index + 1}</span></div>
              <h3>{entry.title}</h3><p className="timeline-place">{entry.place}</p><p>{entry.detail}</p>
            </div>
          </article>)}
          <div className="other-experience" data-reveal><span>AUTRES EXPÉRIENCES</span><p>Employé polyvalent chez McDonald’s à Annecy (2024–2025) et vendeur chez PAUL à Pringy (été 2024).</p></div>
        </div>
      </div>
      <div className="section-shell">
        <div className="journey-note" data-reveal><span>AU-DELÀ DE L’INFORMATIQUE</span><h3>Explorer, sous l’eau et ailleurs.</h3><p>Neuf mois de vie et de travail à Montréal m’ont apporté autonomie et sens des responsabilités. Passionné de plongée, je suis titulaire du Niveau 3 CMAS, membre du CSA d’Annecy et en formation pour devenir instructeur.</p></div>
        <div className="scene-outro"><SceneRail label="TRAJECTOIRE / PARCOURS" /><a className="chapter-forward" href="#contact">Parlons ensemble <ArrowDown size={18} aria-hidden="true" /></a></div>
      </div>
    </section>
  );
}

const focusAreas = [
  { label: 'Réseaux', headline: 'Connecter les idées.', detail: 'Comprendre les flux, relier les systèmes et garder une vue d’ensemble.', chapter: 'Relier les systèmes.', copy: 'Du VPN à la supervision, analyser les échanges et comprendre les chemins qui font circuler l’information.', tags: ['VPN', 'Supervision', 'Réseaux'], color: '#82c4ff' },
  { label: 'Cybersécurité', headline: 'Protéger ce qui compte.', detail: 'Observer, anticiper et renforcer les infrastructures au quotidien.', chapter: 'Construire la confiance.', copy: 'Comprendre les risques, suivre les alertes et renforcer la fiabilité des infrastructures, étape par étape.', tags: ['Pare-feu', 'Diagnostic', 'Sécurité'], color: '#77d5fa' },
  { label: 'Développement', headline: 'Construire l’utile.', detail: 'Transformer une idée en outil concret, clair et agréable à utiliser.', chapter: 'Automatiser l’avenir.', copy: 'Concevoir, déployer et automatiser des outils utiles. Faire de chaque projet un terrain d’expérimentation concret.', tags: ['Code', 'Infrastructure as Code', 'Automatisation'], color: '#b7caff' },
];

const StableQuickNotesCase = memo(QuickNotesCase);
const StableProjectPanel = memo(ProjectPanel);
const StableExpertiseScene = memo(ExpertiseScene);
const StableFieldExamples = memo(FieldExamples);
const StableJourneyScene = memo(JourneyScene);
const StableContact = memo(Contact);

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('accueil');
  const [filter, setFilter] = useState('Tous');
  const [focus, setFocus] = useState(0);
  const [cvRequestCount, setCvRequestCount] = useState(0);
  const [backVisible, setBackVisible] = useState(false);
  const requestCv = useCallback(() => setCvRequestCount(count => count + 1), []);
  const siteRef = useRef<HTMLDivElement>(null);
  const orbitProgress = useRef(0);
  useScrollStory({ root: siteRef, orbitProgress, sectionIds, onSection: setActive, onChapter: setFocus, onBackToTop: setBackVisible, contentKey: filter });

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  const filteredProjects = filter === 'Tous' ? projects : projects.filter((project) => project.type === filter);

  return (
    <div className="portfolio-site" ref={siteRef}>
      <div className="reading-progress" aria-hidden="true" />
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#accueil" onClick={() => setMenuOpen(false)} aria-label="Tom Franzi, retour à l’accueil"><span className="brand-mark">TF<span>.</span></span><span className="brand-name">TOM FRANZI</span></a>
          <nav className={`main-nav ${menuOpen ? 'open' : ''}`} id="main-navigation" aria-label="Navigation principale">
            {navigation.map((item) => <a key={item.id} href={`#${item.id}`} className={active === item.id ? 'active' : ''} aria-current={active === item.id ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
          </nav>
          <a href="#contact" className="header-contact">Parlons ensemble <ArrowUpRight size={16} aria-hidden="true" /></a>
          <button type="button" className="menu-toggle" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-controls="main-navigation" aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}>{menuOpen ? <X size={24} /> : <Menu size={24} />}</button>
        </div>
      </header>

      <main id="contenu">
        <section id="accueil" className="hero-section">
          <div className="hero-grid section-shell">
            <div className="hero-copy" data-scroll-scene>
              <p className="eyebrow"><span className="eyebrow-line" /> TOM FRANZI · ANNECY · ALTERNANCE</p>
              <h1><span className="hero-title-line">Technicien</span>{' '}<span className="hero-title-line">systèmes et réseaux</span>{' '}<span className="hero-degree">Bachelor ASRC</span></h1>
              <p className="hero-lead">Technicien informatique en alternance chez <strong>ACCESS GROUP</strong>, je poursuis un Bachelor Administrateur Systèmes, Réseaux et Cybersécurité à Saint-Michel Annecy. Du support aux infrastructures, j’aime résoudre des problèmes concrets et automatiser ce qui peut l’être.</p>
              <div className="hero-actions"><a className="action action-blue" href="#projets">Explorer mes projets <ArrowUpRight size={18} aria-hidden="true" /></a><a className="action action-outline" href="#parcours">Découvrir mon parcours</a><a className="action action-cv" href="#contact" onClick={requestCv}>Demander mon CV <Mail size={16} aria-hidden="true" /></a></div>
              <div className="hero-social" aria-label="Mes liens"><a href="https://github.com/tomfranzi" target="_blank" rel="noopener noreferrer" aria-label="GitHub de Tom Franzi"><Github size={19} /></a><a href="https://www.linkedin.com/in/tom-franzi/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn de Tom Franzi"><Linkedin size={19} /></a><a href="mailto:tomtomfranzi74@gmail.com" aria-label="Envoyer un email à Tom Franzi"><Mail size={19} /></a><span>Retrouvez-moi en ligne</span></div>
              <a href="#exploration" className="hero-scroll-link">Explorer mon univers <span><ArrowDown size={18} aria-hidden="true" /></span></a>
            </div>
            <div className="hero-visual-shell">
              <div className="hero-visual" data-focus={focus} aria-label="Explorer mes domaines de prédilection">
                <div className="visual-top"><span>UNIVERS INTERACTIF</span><span className="visual-index">0{focus + 1}<span> / 03</span> <Asterisk className="visual-spark" size={23} aria-hidden="true" /></span></div>
                <div className="visual-center"><SolarSystem focus={focus} onFocusChange={setFocus} scrollProgress={orbitProgress} /></div>
                <p className="orbit-instructions">Glissez pour orienter · utilisez les flèches du clavier</p>
                <div className="orbit-selectors" role="group" aria-label="Choisir un domaine">
                  {focusAreas.map((area, index) => <button type="button" className={index === focus ? 'selected' : ''} key={area.label} aria-pressed={focus === index} aria-label={`Sélectionner ${area.label}`} onClick={() => setFocus(index)}><span>0{index + 1}</span>{area.label}</button>)}
                </div>
                <div className="visual-insight" aria-live="polite" aria-atomic="true"><div key={focus} className="visual-insight-content"><span>{focusAreas[focus].label} / 0{focus + 1}</span><strong>{focusAreas[focus].headline}</strong><p>{focusAreas[focus].detail}</p></div></div>
                <div className="visual-bottom"><div className="visual-track" aria-hidden="true"><i /></div><span>ANNECY — FR</span></div>
              </div>
            </div>
            <div id="exploration" className="orbit-chapters" aria-label="Explorer mes domaines">
              {focusAreas.map((area, index) => <article className={`orbit-chapter ${focus === index ? 'current' : ''}`} data-orbit-chapter={index} data-reveal key={area.label}>
                <span className="chapter-kicker"><span className="chapter-number">0{index + 1}</span><span>DOMAINE / {area.label.toUpperCase()}</span></span>
                <h2>{area.chapter}</h2>
                <p>{area.copy}</p>
                <div className="chapter-tags">{area.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </article>)}
              <a className="chapter-next" href="#projets">Découvrir mes réalisations <ArrowDown size={19} aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <section className="intro-strip" data-scroll-scene aria-label="Domaines d’intérêt"><div className="section-shell strip-inner"><span>SUPPORT IT</span><Asterisk className="strip-star" aria-hidden="true" /><span>RÉSEAUX</span><Asterisk className="strip-star" aria-hidden="true" /><span>CYBERSÉCURITÉ</span><Asterisk className="strip-star" aria-hidden="true" /><span>DÉVELOPPEMENT</span></div></section>

        <section id="projets" className="projects-section">
          <div className="section-shell project-intro">
            <div className="section-heading" data-reveal><div><p className="section-kicker">01 / PROJETS</p><h2>Des idées <em>en action.</em></h2></div><p>De l’infrastructure automatisée au développement, découvrez mes projets et leurs résultats.</p></div>
            <div className="filter-row" data-reveal role="group" aria-label="Filtrer les projets">{['Tous', 'Infrastructure', 'Web', 'IoT', 'IA'].map((item) => <button type="button" key={item} onClick={() => setFilter(item)} aria-pressed={filter === item} className={filter === item ? 'selected' : ''}>{item}</button>)}</div>
          </div>
          <p className="sr-only" role="status">{filteredProjects.length + (filter === 'Tous' || filter === 'Infrastructure' ? 1 : 0)} projet(s) affiché(s).</p>
          <div>
            {(filter === 'Tous' || filter === 'Infrastructure') && <StableQuickNotesCase />}
            {filteredProjects.length > 0 && <div className="project-grid">{filteredProjects.map((project) => <StableProjectPanel project={project} key={project.title} />)}</div>}
          </div>
          <div className="section-shell project-outro" data-reveal><a className="more-link" href="https://github.com/tomfranzi" target="_blank" rel="noopener noreferrer">Explorer mon GitHub <ArrowUpRight size={18} aria-hidden="true" /></a><a className="chapter-forward" href="#expertise">Découvrir mes compétences <ArrowDown size={18} aria-hidden="true" /></a></div>
        </section>

        <section id="expertise" className="expertise-section">
          <StableExpertiseScene />
          <StableFieldExamples />
        </section>

        <StableJourneyScene onCvRequest={requestCv} />

        <StableContact cvRequestCount={cvRequestCount} />
      </main>
      <Toaster />
      <a href="#accueil" className="back-to-top" aria-label="Revenir en haut de la page" tabIndex={backVisible ? 0 : -1} data-visible={backVisible}><ArrowDown size={18} aria-hidden="true" /></a>
    </div>
  );
}
