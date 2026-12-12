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

## Parcours pédagogique

Les sept réponses sont autoévaluées. Les scores de 0 à 7, de 8 à 14 et de 15 à 21 orientent respectivement vers Lagon Bubble, Pop Star et Diva Ocean. La première leçon du niveau recommandé est immédiatement disponible. Le Studio ouvre la prochaine leçon. Mon parcours affiche une carte par thème. Une leçon terminée rapporte 10 points à la première fin. Une leçon passée reste accessible sur sa carte. Les leçons guidées sont cochées après la pratique. Les exercices de justesse utilisent le micro à la demande et analysent son signal sur l’appareil.

Dans le Studio, Lagon Bubble charge ses six animations depuis `assets/mascot/lvl1_beginner/lagon-bubble.glb`. Les WebP apparaissent pendant le chargement et servent de repli si le rendu 3D est indisponible. Les trois niveaux respectent la préférence de réduction des animations. Le moteur embarqué utilise Three.js 0.187.0 et meshoptimizer 1.3.0 sous licence MIT.

## Première note

L’accueil permet d’essayer une note avant de passer le diagnostic. La session sépare la lecture du modèle sonore et l’ouverture du micro, propose une référence plus grave et prend aussi en charge une pratique à l’oreille. Le bilan s’appuie sur la mesure locale de hauteur ou indique que l’essai a été réalisé sans mesure. Les essais courts sont distincts des leçons de la carte. La charte claire est appliquée dans `src/styles/lagoon.css`.
