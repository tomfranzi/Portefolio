# Tom Franzi — Portfolio

[www.tomfranzi.com](https://www.tomfranzi.com/) · [LinkedIn](https://www.linkedin.com/in/tom-franzi/)

Portfolio de technicien systèmes et réseaux en alternance à Annecy. La page réunit des incidents anonymisés, des projets de formation et des réalisations personnelles et collectives.

## Explorer les projets

Les fiches ont des liens directs, par exemple [le diagnostic FortiGate](https://www.tomfranzi.com/#cas/fortigate), [le laboratoire QuickNotes](https://www.tomfranzi.com/#cas/quicknotes) et [le transfert de tickets](https://www.tomfranzi.com/#cas/tickets). Les simulations illustrent des états possibles sans se connecter à des équipements. Le paragraphe « À retenir » précise la portée réelle de chaque intervention.

Le globe se manipule à la souris, au toucher et avec les flèches du clavier. La touche Début le recentre. La rotation s’interrompt hors écran, pendant l’ouverture d’une fiche ou quand l’onglet est masqué. Le site tient compte du réglage système de réduction des animations.

## Développement

Le projet utilise React, TypeScript, Vite et Tailwind CSS. Utiliser Node.js 22.13 ou une version ultérieure.

```bash
npm ci
npm run dev
```

## Vérifications

```bash
npm run check
npx playwright install chromium
npm run test:e2e
```

La commande `check` vérifie les types, lance les tests unitaires et compile le site dans `dist/`. Playwright sert cette compilation sur le port local 4180. La variable `CHROMIUM_PATH` permet d’utiliser un Chromium déjà installé. Les tests simulent des fenêtres d’ordinateur et de téléphone. Les requêtes d’envoi vers EmailJS sont bloquées durant ces tests.

## Organisation

- `src/cases.ts` regroupe le contenu, les filtres et les identifiants des liens directs.
- `src/components/Studies.tsx` gère les fiches, leurs scénarios et la navigation.
- `src/components/CaseArt.tsx` dessine les schémas SVG.
- `src/components/SolarSystem.tsx` projette le globe et ses trajectoires sur un canevas 2D.
- `src/hooks/useScrollStory.ts` suit la progression et les éléments visibles.
- `src/components/Contact.tsx` gère les questions, les demandes de CV et l’envoi via EmailJS. Le délai de cinq minutes est appliqué côté navigateur. Les limites du service d’envoi restent distinctes.
- `vercel.json` définit les en-têtes HTTP. Si le bloc JSON-LD change, son empreinte dans la politique de sécurité doit aussi être actualisée.

## Crédits

Le projet a été initié à partir d’une [maquette Figma](https://www.figma.com/design/aqyvXHLgPiP3y4X3e5bumX/Cr%C3%A9er-un-portfolio-design). Voir les [attributions](src/Attributions.md).

© Tom Franzi.
