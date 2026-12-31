# Tom Franzi — Portfolio

**Systèmes, réseaux, cybersécurité et développement.**

[Consulter le portfolio](https://www.tomfranzi.com/) · [LinkedIn](https://www.linkedin.com/in/tom-franzi/)

Portfolio personnel conçu pour présenter mon parcours en Bachelor ASRC, mes compétences et mes projets, dont une étude de cas Infrastructure as Code et des exemples d’interventions anonymisés. L'interface privilégie une navigation claire, des scènes pleine largeur et une narration cinématique au défilement et une expérience adaptée aux ordinateurs comme aux téléphones.

## Technologies

- React et TypeScript
- Vite et Tailwind CSS
- Canvas 2D et CSS pour les animations synchronisées au défilement
- EmailJS pour le formulaire de contact
- Vercel pour le déploiement

## Lancer le projet

```bash
npm ci
npm run dev
```

Compiler la version de production :

```bash
npm run build
npm test
```

Les fichiers compilés sont générés dans `dist/`. Le serveur de développement est destiné à un usage local.

## Structure

```text
src/
  App.tsx         Page principale
  components/    Composants et formulaire de contact
  hooks/         Progression du défilement et animations
  portfolio.css   Identité visuelle et responsive
  scenes.css      Scènes immersives des projets, compétences et parcours
  styles/         Styles globaux
public/           Ressources statiques
vercel.json       Configuration de déploiement
```

## Crédits

Le projet a été initié à partir d'une [maquette Figma](https://www.figma.com/design/aqyvXHLgPiP3y4X3e5bumX/Cr%C3%A9er-un-portfolio-design). Voir également les [attributions](src/Attributions.md).

© Tom Franzi.
