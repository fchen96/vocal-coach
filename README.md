# Melody - Vocal Coach

[Ouvrir Melody](https://fchen96.github.io/vocal-coach/)

Dans Safari sur iPhone, choisir **Partager → Sur l’écran d’accueil → Ajouter**. Le portrait Lagon Bubble au micro sur fond bleu nuit sert d’icône.

La V9 est servie à la racine. Elle partage son implémentation et ses profils locaux avec [la prévisualisation](https://fchen96.github.io/vocal-coach/preview/). [L’audit V8/V9](https://fchen96.github.io/vocal-coach/design/wireframes/v9/) décrit les parcours et les vérifications. Le lien [Ancien parcours](https://fchen96.github.io/vocal-coach/classique.html) permet de retrouver les leçons, bilans et progrès précédents. Les neuf exercices V9 ont leur propre progression.

La V9 analyse localement les hauteurs entendues dans les exercices chantés et conserve les compteurs du bilan après confirmation. Les exercices respiratoires guidés nécessitent une confirmation explicite. L’export des réglages inclut les bilans mesurés. La dictée française locale dépend du navigateur. Les boutons restent utilisables.

## Lancer le projet

Servir ce dossier avec `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000`. Sur téléphone, utiliser l’adresse HTTPS de GitHub Pages pour accéder au microphone.

## Organisation

- `src/content/` contient les sept questions et les trois programmes de vingt leçons.
- `src/app.js` relie le studio, le diagnostic et le parcours. La progression se conserve par niveau sur l’appareil.
- `src/screens/` contient l’écran d’exercice et les réglages. Le débit, le ton, le tempo et les rappels sont modifiables depuis Mes réglages.
- `src/audio/` gère les battements, les motifs de référence, la voix de synthèse et l’estimation de hauteur à partir du micro.
- `src/assets.js` associe chaque pose à un visuel et `src/styles/` contient l’interface.
- `assets/mascot/` contient les exports affichés. `assets/icons/` contient les portraits et icônes d’installation. `design/` conserve les références de conception, les prototypes et les originaux haute définition.

## Index des images

| Niveau | idle | speaking | success | muted | loading | error | Portrait |
|---|---|---|---|---|---|---|---|
| 1 · Lagon Bubble | 1260 | 1261 | 1262 | 1263 | 1264 | 1265 | 1272 |
| 2 · Pop Star | 1216 | 1217 | 1218 | 1219 | 1220 | 1221 | 1275 |
| 3 · Diva Ocean | 1222 | 1223 | 1224 | 1225 | 1226 | 1227 | 1276 |

Chaque numéro correspond à un fichier IMG fourni. Le numéro 1231 correspond au portrait de groupe. Les poses suivent la convention `melodie_lvl{niveau}_{état}`. Les originaux des poses Lagon Bubble sont en JPEG, ceux des autres poses en PNG. Remplacer l’export WebP au même chemin pour actualiser une pose.

## Conception

- [Charte graphique Melody V3](design/charte/Melody-Charte-graphique-V3.pdf)
- [Wireframe interactif](design/wireframes/studio.html)
- [User flow Melody](design/Melody-User-Flow.pdf)
- [Conditions de test](design/README.md)

## Parcours pédagogique

Les sept réponses sont autoévaluées. Les scores de 0 à 7, de 8 à 14 et de 15 à 21 orientent respectivement vers Lagon Bubble, Pop Star et Diva Ocean. La première leçon du niveau recommandé est immédiatement disponible. Le Studio ouvre la prochaine leçon. Mon parcours affiche une carte par thème. Une leçon terminée rapporte 10 points à la première fin. Une leçon passée reste accessible sur sa carte. Les leçons guidées sont cochées après la pratique. Les exercices de justesse utilisent le micro à la demande et analysent son signal sur l’appareil.

Dans le Studio, les six poses du niveau actif sont préparées avant chaque transition. Le composant de mascotte combine fondu, mouvement continu et réaction ponctuelle, avec une variante immobile lorsque la réduction des animations est activée.

## Première note

Le Studio ouvre la conversation ou un premier essai. Le diagnostic reste accessible depuis le Parcours et les Réglages. Le navigateur demande l’accès au micro au premier usage si nécessaire, puis l’application réutilise la piste déjà autorisée entre les exercices et la dictée locale. En cas d’incident, la conversation propose le clavier et l’exercice propose une pratique à l’oreille. Le Profil suit la série et les engagements en jours ou en séances.

Lagon Bubble utilise le GLB animé dans le Studio et les grands visuels. Les illustrations WebP d’origine servent de repli pendant le chargement ou si WebGL est indisponible. Le portrait reste utilisé dans les messages.

## Développement et vérification

Utiliser Node.js 24 et npm. Exécuter `npm ci` puis `npm run dev`. La version statique sans compilation reste utilisable, sans télémétrie.
GitHub Actions exécute sur chaque push et pull request les mêmes contrôles que cette commande locale.

```sh
npm run lint && npm run format:check && npm test && npm run build
npm run preview
```

ESLint contrôle les sources applicatives. Pour limiter les changements dans les fichiers historiques, Prettier cible les configurations, les tests, le profil et la télémétrie. Utiliser `npm run format` pour les formater.

## Cloudflare Pages

Connecter le dépôt GitHub à Pages. Sélectionner la racine du dépôt, la branche de production `main`, la commande `npm run build`, le répertoire publié `dist` et la variable `NODE_VERSION=24`. Tester d’abord une prévisualisation HTTPS sur mobile. Contrôler le Studio, le Profil, le Parcours, la mascotte, l’installation et le microphone. Le dossier design reste hors du build.

Le stockage local est propre à chaque origine. Sur le même domaine, Melody relit le profil v1 et écrit les leçons terminées ou passées sous forme d’identifiants dans v2 à la sauvegarde suivante. La clé v1 reste intacte. Ne jamais renuméroter les identifiants ou modifier la correspondance historique dans src/profile.js. Un retour à la version précédente ne montrera que la progression v1. Avant de déplacer les utilisateurs vers un nouveau domaine, prévoir un transfert des profils depuis l’ancienne adresse.

## Sentry facultatif

Sans DSN, le build de production omet le SDK. Pour activer les erreurs navigateur, copier .env.example vers .env.local en développement ou définir VITE_SENTRY_DSN dans le contexte Pages souhaité puis reconstruire. Les variables VITE_ sont publiques. Ne jamais y placer de secret. Le filtre conserve les types d’erreur et les positions dans le code compilé. Aucun replay ni traçage de performances configuré. Vérifier la confidentialité du projet Sentry et tester en prévisualisation avec une erreur synthétique avant activation. Pour désactiver, retirer le DSN et reconstruire.

## Bilan vocal local

Pour tester, terminer deux fois la première note avec le micro, puis écrire « Mon bilan » à Melody ou ouvrir Profil. Le profil propose un export texte des séances mesurées. Les séances historiques sans mesures ne peuvent pas être reconstituées. Aucun fichier audio, flux distant ou appel LLM pour cette analyse. La dictée exige la reconnaissance locale du français par le navigateur, sinon utiliser le clavier. La conversation reste en mémoire pendant la page ouverte.

Chaque séance validée ajoute des compteurs au profil local. La description est générée à la demande. Les hauteurs détectées environ toutes les 70 ms sont comparées à la cible modulo l’octave, sans le lissage du curseur visuel. Le pourcentage porte sur les hauteurs détectées, le silence interrompt la tenue. Les extrema peuvent inclure du bruit. Aucune évaluation note par note des motifs. Le fichier texte contient des informations de pratique personnelles, à conserver sur un appareil de confiance.

Le bilan conserve seulement la dernière catégorie reconnue (justesse, aisance ou morceau) pour retrouver le besoin et le conseil dans le catalogue. Le choix de l’utilisateur reste distinct de la suggestion. Seuls le diagnostic et la progression du parcours déterminent le niveau et les étapes terminées. Une mesure de justesse, une proposition ou une leçon passée ne valide aucune leçon. L’export inclut les étapes terminées et les séances identifiables, y compris les pratiques sans mesure.
