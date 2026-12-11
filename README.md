# Melody - Vocal Coach

[Ouvrir le studio](https://fchen96.github.io/vocal-coach/)

Dans Safari sur iPhone, choisir **Partager → Sur l’écran d’accueil → Ajouter**. Le portrait vert du niveau 1 sert d’icône, quel que soit le niveau atteint dans le studio.

## Lancer le projet

Servir ce dossier avec `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000`. Sur téléphone, utiliser l’adresse HTTPS de GitHub Pages pour accéder au microphone.

## Organisation

- `src/screens/session.js` orchestre la séance, le test facultatif et le bilan des mesures.
- `src/audio/` gère le signal micro, la détection de hauteur et la lecture de la note.
- `src/app.js` gère la navigation, le profil local, les objectifs et le rappel exporté au calendrier.
- `src/styles/` contient les règles de présentation. `src/assets.js` associe niveau et état à un visuel.
- `assets/mascot/` contient les exports transparents. `assets/icons/` contient les portraits et les icônes d’installation.
- `design/` conserve les références de conception, les prototypes et les originaux haute définition.

## Index des images

Chaque case correspond au numéro de la photo PNG fournie. Les fichiers suivent la convention `melodie_lvl{niveau}_{état}`. Les originaux sont en PNG et les poses utilisées à l’écran en WebP.

| Niveau | idle | speaking | success | muted | loading | error | Portrait |
|---|---|---|---|---|---|---|---|
| 1 · Lagon | 1210 | 1211 | 1212 | 1213 | 1214 | 1215 | 1228 |
| 2 · Pop | 1216 | 1217 | 1218 | 1219 | 1220 | 1221 | 1229 |
| 3 · Diva | 1222 | 1223 | 1224 | 1225 | 1226 | 1227 | 1230 |

Le numéro 1231 correspond au portrait de groupe. Pour actualiser un visuel, remplacer l’original et régénérer son export au même chemin. Les portraits d’installation sont des PNG opaques carrés dérivés de 1228. L’icône Apple mesure 180 × 180 pixels.

## Fonctionnement

La hauteur est estimée localement à partir du micro. Les trames audio sont analysées en mémoire. La progression et les préférences sont conservées sur l’appareil. Le niveau déclaré ajuste la première note et la durée de tenue. Le test facultatif retient une note de départ confortable. Une séance ayant au moins un exercice validé compte pour l’évolution de Mélodie, avec des changements de forme à 3 et 10 séances.

Pour vérifier une modification, suivre le parcours avec et sans micro, tester le refus de permission, écouter la référence, tenir la note et ouvrir le bilan. Vérifier également l’ajout au calendrier, l’affichage étroit et l’installation depuis Safari sur un iPhone physique.
