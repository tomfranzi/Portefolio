export type Study = {
  slug: string;
  type: string;
  scope: string;
  title: string;
  summary: string;
  stack: string[];
  steps: [string, string][];
  takeaway: string;
  source?: [string, string];
};

export const studies: Study[] = [
  {
    slug: 'fortigate',
    type: 'Réseaux & sécurité',
    scope: 'Alternance · Incident anonymisé',
    title: 'FortiGate en haute disponibilité',
    summary:
      'Le cluster signalait un lien HA indisponible. J’ai vérifié séparément la connectivité des pare-feu et la liaison entre les membres du cluster.',
    stack: ['FortiGate', 'Haute disponibilité', 'Supervision'],
    steps: [
      [
        'Distinguer les deux signaux',
        'Un pare-feu peut répondre sur son interface de gestion alors que la liaison de haute disponibilité (HA) rencontre un problème. J’ai d’abord vérifié la connectivité des équipements.',
      ],
      [
        'Isoler le constat',
        'J’ai ensuite contrôlé l’état HA du cluster. Un lien était signalé indisponible. Les membres utilisent ces liaisons pour échanger des signaux de présence. La perte d’un lien ne suffit pas à conclure à une panne générale.',
      ],
      [
        'Transmettre un diagnostic exploitable',
        'J’ai regroupé les résultats des contrôles de connectivité et l’état du lien HA pour le support constructeur. La cause exacte restait à déterminer.',
      ],
    ],
    takeaway:
      'Mon intervention a permis de cibler la liaison à examiner. J’ai transmis le diagnostic au support constructeur pour la suite de l’analyse.',
  },
  {
    slug: 'quicknotes',
    type: 'Infrastructure',
    scope: 'Bachelor ASRC · Laboratoire',
    title: 'QuickNotes, du code au déploiement',
    summary:
      'J’ai isolé deux environnements Docker pour une même API Flask et vérifié la connexion à PostgreSQL dans chacun.',
    stack: ['Terraform', 'Ansible Vault', 'Docker', 'PostgreSQL'],
    steps: [
      [
        'Séparer le développement et les tests',
        'J’ai décrit le réseau, les serveurs et le stockage avec Terraform. Chaque environnement dispose de ses propres ressources et de son inventaire Ansible.',
      ],
      [
        'Protéger la configuration',
        'J’ai séparé les paramètres ordinaires des valeurs sensibles. J’ai chiffré ces dernières avec Ansible Vault et effectué une rotation des secrets dans le laboratoire.',
      ],
      [
        'Tester une dépendance réelle',
        'La route GET /health exécute SELECT 1 sur PostgreSQL. Si la connexion échoue, l’API répond HTTP 503. Le test vérifie donc que Flask peut interroger sa base.',
      ],
    ],
    takeaway:
      'Les deux environnements locaux ont répondu HTTP 200 au contrôle de santé. Ce contrôle valide la connexion à la base au moment de la requête.',
  },
  {
    slug: 'tickets',
    type: 'Développement',
    scope: 'Projet personnel · Automatisation',
    title: 'Transfert de tickets et droits d’accès',
    summary:
      'Quand un ticket change d’équipe, qui peut le reprendre et qui peut écrire dans le salon ? J’ai relié ces deux décisions dans un bot Discord.',
    stack: ['JavaScript', 'Discord.js', 'SQLite'],
    steps: [
      [
        'Éviter une double prise en charge',
        'Le bot vérifie le responsable enregistré avant d’attribuer un ticket. Si un autre membre s’en occupe déjà, il indique qu’un transfert est nécessaire.',
      ],
      [
        'Garder une trace du relais',
        'J’ai ajouté un champ pour le rôle destinataire dans SQLite. Lors du transfert, le bot efface le responsable précédent et enregistre le rôle qui pourra reprendre le ticket.',
      ],
      [
        'Aligner les droits et l’attribution',
        'Le bot vérifie le rôle du candidat à la reprise puis recalcule les droits du salon. J’ai aussi actualisé le message de suivi pour afficher le nouvel état du ticket.',
      ],
    ],
    takeaway:
      'Après le transfert, la reprise est réservée au rôle destinataire. Une fois le ticket attribué, les droits d’écriture du salon suivent la nouvelle affectation.',
  },
  {
    slug: 'heimdall',
    type: 'IA',
    scope: 'Challenge IA 2026 · 2ᵉ place',
    title: 'Heimdall AI',
    summary:
      'Détecter un bruit inhabituel en salle technique et le signaler sur mobile. Le projet relie une analyse audio locale à une application .NET MAUI.',
    stack: ['Raspberry Pi 5', 'YAMNet', 'MQTT', '.NET MAUI'],
    steps: [
      [
        'Écouter sur place',
        'Le Raspberry Pi analyse le son avec YAMNet. Le principe est de reconnaître des catégories de sons utiles à la surveillance d’une salle technique.',
      ],
      [
        'Transporter la détection',
        'L’application mobile reçoit les événements via MQTT. Le réglage de la sensibilité et les filtres par catégorie permettent d’adapter les alertes au contexte.',
      ],
      [
        'Hiérarchiser les alertes',
        'Une alerte critique occupe tout l’écran. Un historique local filtrable permet ensuite de retrouver les événements par type de bruit.',
      ],
    ],
    takeaway:
      'Le projet a obtenu la deuxième place au Challenge IA 2026 de Saint-Michel. Une détection sonore reste un indice à vérifier sur place.',
  },
  {
    slug: 'veille',
    type: 'Réseaux & sécurité',
    scope: 'Veille sécurité · Septembre 2026',
    title: 'FortiOS et FortiClient sous surveillance',
    summary:
      'J’ai retenu un avis du CERT-FR qui concerne à la fois les pare-feu et les postes Windows utilisés pour les accès VPN.',
    stack: ['CERT-FR', 'Fortinet PSIRT', 'VPN'],
    steps: [
      [
        'Délimiter le périmètre',
        'Dans l’avis du 11 septembre 2026, j’ai retenu deux familles de produits présentes dans mes sujets de support. Elles exigent des inventaires distincts.',
      ],
      [
        'Lire les versions par branche',
        'Pour FortiOS, l’avis cite les versions de la branche 7.6 antérieures à 7.6.7. Pour FortiClient Windows, il cite les versions antérieures à 7.4.7. Ces seuils sont propres à cet avis.',
      ],
      [
        'Préparer le contrôle',
        'L’étape prévue consiste à comparer les versions installées aux bulletins Fortinet PSIRT correspondants, puis à identifier les équipements qui nécessitent une mise à jour.',
      ],
    ],
    takeaway:
      'J’ai consigné l’avis dans ma veille avec le statut « À vérifier ». L’exposition du parc restait à confirmer.',
    source: ['Lire l’avis du CERT-FR', 'https://www.cert.ssi.gouv.fr/avis/CERTFR-2026-AVI-1166/'],
  },
  {
    slug: 'portfolio',
    type: 'Développement',
    scope: 'Projet personnel · Web',
    title: 'Le mouvement de ce portfolio',
    summary:
      'Comment donner du relief à une scène interactive tout en gardant une page lisible sur téléphone ?',
    stack: ['React', 'TypeScript', 'Canvas', 'Vite'],
    steps: [
      [
        'Projeter les orbites',
        'La scène calcule la position des points en trois dimensions, puis les projette dans un canevas 2D. L’angle de la vue change au glissement ou avec les flèches du clavier.',
      ],
      [
        'Éviter les recalculs inutiles',
        'Les dimensions des sections sont mémorisées. Au défilement, la progression est calculée à partir de ces mesures. Le navigateur regroupe les mises à jour avant le prochain affichage.',
      ],
      [
        'Adapter le rythme',
        'Le dessin s’interrompt lorsque la scène sort de l’écran ou que l’onglet passe en arrière-plan. Les commandes restent utilisables lorsque la réduction des animations est activée.',
      ],
    ],
    takeaway:
      'Les liens des études de cas sont partageables. Le visiteur peut ouvrir directement une fiche et revenir au catalogue sans perdre son filtre.',
    source: ['Voir le code sur GitHub', 'https://github.com/tomfranzi/Portefolio'],
  },
  {
    slug: 'terrarium',
    type: 'IoT',
    scope: 'Application mobile · Objets connectés',
    title: 'Terrarium connecté',
    summary:
      'Une application mobile pour consulter les capteurs du terrarium et piloter son environnement depuis le même écran.',
    stack: ['C#', '.NET MAUI', 'IoT'],
    steps: [
      [
        'Observer le milieu',
        'La température et l’humidité sont deux mesures complémentaires pour suivre l’évolution du milieu dans le terrarium.',
      ],
      [
        'Lire une tendance',
        'Les courbes de l’interface permettent de distinguer une variation ponctuelle d’une évolution progressive.',
      ],
      [
        'Piloter depuis le mobile',
        'Les commandes de l’application côtoient les relevés. Après une action, l’utilisateur peut suivre l’évolution des mesures depuis le téléphone.',
      ],
    ],
    takeaway:
      'L’interface regroupe la consultation des mesures et les commandes du terrarium. La capture illustre le principe de fonctionnement.',
  },
  {
    slug: 'expressions',
    type: 'IA',
    scope: 'Projet collectif · Vision',
    title: 'Emotion Recognizer',
    summary:
      'Un projet collectif d’analyse de texte, d’image et de vidéo. Le mode webcam associe les expressions détectées à des scores.',
    stack: ['React', 'JavaScript', 'face-api.js'],
    steps: [
      [
        'Repérer le visage',
        'Le mode vidéo utilise Tiny Face Detector dans le navigateur pour localiser les visages dans le flux de la webcam.',
      ],
      [
        'Aligner les repères',
        'Les coordonnées des points du visage sont adaptées aux dimensions de la vidéo avant le dessin sur le canevas.',
      ],
      [
        'Lire un score avec prudence',
        'L’interface classe les expressions par score et affiche celle que le modèle estime la plus probable. Si aucun visage n’est détecté, elle le signale.',
      ],
    ],
    takeaway:
      'Le modèle classe une expression visible. Son score ne permet pas de connaître avec certitude l’état émotionnel de la personne.',
    source: ['Voir le dépôt de l’équipe', 'https://github.com/francoisdcre/EmotionRecognizer'],
  },
];

export const filters = ['Tous', ...new Set(studies.map((study) => study.type))];
export function filterStudies(filter: string) {
  return filter === 'Tous' ? studies : studies.filter((study) => study.type === filter);
}
export function linkedStudy(hash: string) {
  return studies.find((study) => hash === '#cas/' + study.slug);
}
