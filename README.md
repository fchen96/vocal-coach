# Melody - Vocal Coach

[Ouvrir Melody](https://fchen96.github.io/vocal-coach/)

Dans Safari sur iPhone, choisir **Partager → Sur l’écran d’accueil → Ajouter**. Le portrait vert sert d’icône.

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
| 1 · Lagon Bubble | 1260 | 1261 | 1262 | 1263 | 1264 | 1265 | 1228 |
| 2 · Pop Star | 1216 | 1217 | 1218 | 1219 | 1220 | 1221 | 1229 |
| 3 · Diva Ocean | 1222 | 1223 | 1224 | 1225 | 1226 | 1227 | 1230 |

Chaque numéro correspond à un fichier IMG fourni. Le numéro 1231 correspond au portrait de groupe. Les poses suivent la convention `melodie_lvl{niveau}_{état}`. Les originaux des poses Lagon Bubble sont en JPEG, ceux des autres poses en PNG. Remplacer l’export WebP au même chemin pour actualiser une pose.

## Parcours pédagogique

Les sept réponses sont autoévaluées. Les scores de 0 à 7, de 8 à 14 et de 15 à 21 orientent respectivement vers Lagon Bubble, Pop Star et Diva Ocean. La première leçon du niveau recommandé est immédiatement disponible. On peut continuer à son rythme et revoir les leçons terminées. Les leçons guidées sont cochées après la pratique. Les exercices de justesse utilisent le micro à la demande et analysent son signal sur l’appareil.
