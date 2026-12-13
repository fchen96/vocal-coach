# Melody - Vocal Coach

[Ouvrir Melody](https://fchen96.github.io/vocal-coach/)

Dans Safari sur iPhone, choisir **Partager → Sur l’écran d’accueil → Ajouter**. Le portrait Lagon Bubble au micro sur fond bleu nuit sert d’icône.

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

Le Studio ouvre la conversation ou un premier essai. Le diagnostic reste accessible depuis le Parcours et les Réglages. Le navigateur demande l’accès au micro au premier usage si nécessaire, puis l’application réutilise la piste déjà autorisée entre les prises et la dictée. En cas d’incident, la conversation propose le clavier et l’exercice propose une pratique à l’oreille. Le Profil suit la série et les engagements en jours ou en séances.

Lagon Bubble utilise le GLB animé dans le Studio et les grands visuels. Les illustrations WebP d’origine servent de repli pendant le chargement ou si WebGL est indisponible. Le portrait reste utilisé dans les messages.
