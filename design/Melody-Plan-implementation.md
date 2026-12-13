# Melody · Plan d’implémentation

Ce plan transforme les observations de l’audit en lots de développement. Les choix en attente de test sont indiqués dans les critères. Les priorités d’origine sont conservées.

## Lot 1 · Rendre le premier essai et sa suite fiables

| ID | Priorité | Travail | Critère de recette |
| --- | --- | --- | --- |
| UX-01 | P0 | Harmoniser la jauge et les règles de lecture de la note entre maquette et application. Tester orientation verticale et horizontale. | Les utilisateurs comprennent le sens du repère sans aide. La solution choisie associe texte et flèche, distingue lecture en cours et référence disponible, et couvre échec, arrêt et réécoute. |
| UX-02 | P0 | Ajouter à la maquette une vue sélectionnable des états micro et audio. | Activation, écoute, signal faible, maintien, réussite, pause, refus, erreur de lecture et repli peuvent être affichés directement. Pour chacun, le statut, l’action suivante et le focus sont vérifiables. |
| UX-03 | P0 | Donner une suite claire à chaque bilan et ouvrir la prochaine pratique au retour, avec ou sans objectif choisi. | L’ajustement mène au réessai et la réussite à la compétence suivante. Au retour, la séance est accessible sans diagnostic préalable. Le diagnostic reste facultatif et son rôle est expliqué. |
| UX-04 | P0 | Définir le critère de résultat par exercice. Gérer séparément note trouvée, note tenue selon la consigne et absence de mesure. | Le message correspond au résultat observable dans les cas réussite suivie d’un écart, signal perdu et micro coupé. Un essai à l’oreille donne un bilan distinct. |

**Points d’entrée du code** · `src/screens/first-note.js`, `src/content/first-note.js`, `src/app.js` et `src/styles/lagoon.css`.

## Lot 2 · Consolider la reprise, l’accessibilité et la performance

| ID | Priorité | Travail | Critère de recette |
| --- | --- | --- | --- |
| UX-05 | P1 | Ajouter les deux scénarios de reprise au prototype et vérifier la reprise après interruption dans l’application. | Avec ou sans objectif, la prochaine action est visible sur le premier écran mobile. Après changement d’onglet, fermeture ou refus, le statut du micro est explicite et la reprise requiert une action. |
| UX-06 | P1 | Maintenir l’accueil, le modèle sonore et les contrôles utilisables pendant le chargement de Lagon en 3D. | Le visuel WebP s’affiche en repli. La note et les boutons restent utilisables en cas de réseau lent, de WebGL indisponible ou de mouvement réduit. Comparer le temps jusqu’au premier son avec et sans 3D. |
| UX-07 | P1 | Définir le comportement d’un éventuel conseil génératif au bilan. | Le retour de justesse reste local et immédiat. Le conseil repose sur les observations disponibles et un message prédéfini couvre l’indisponibilité du service. Le raccordement au LLM constitue une décision d’implémentation distincte. |

## Lot 3 · Finaliser la charte et les points de contact de marque

| ID | Priorité | Travail | Critère de recette |
| --- | --- | --- | --- |
| ID-01 | P0 | Documenter les sources de l’icône, du portrait de marque et de la mascotte. | La charte identifie le portrait Lagon au micro sur fond bleu nuit comme icône d’installation. Elle distingue le portrait de marque, la 3D et les replis. Tester le cadrage et la lisibilité à petite taille sur fond clair et sombre. |
| ID-02 | P1 | Établir des variables communes pour les couleurs sémantiques et les composants. | Application et maquette emploient des rôles correspondant à la charte. Tester le focus, les états chargement et désactivé, le contraste des indicateurs sur les trois paliers et la cible tactile de 48 px retenue pour le produit. |
| ID-03 | P1 | Documenter le ton et décliner l’identité sur les supports d’acquisition. | La charte couvre encouragement, correction et incident micro. Les textes de la page de présentation et des captures de fiche d’application reprennent la même promesse. |

L’inventaire ID-01 peut commencer en parallèle du lot 1. La mise à jour visuelle finale de la charte suit les décisions sur les états, la jauge et les composants.

## Protocole avant validation

1. **Première visite** — Faire essayer le parcours en conditions réelles à cinq adultes débutants ou reprenants. Cible proposée : **4 sur 5 obtiennent un retour compréhensible en moins d’une minute et savent quoi ajuster**. Relever le temps au premier son et au premier retour intelligible.
2. **Branches d’erreur** — Sur Safari iPhone et un second navigateur mobile, vérifier refus micro, aucun signal, pratique à l’oreille, coupure, changement d’onglet et échec de lecture. Examiner le focus, les annonces et les libellés, dont le repère avec la couleur désactivée.
3. **Deuxième visite** — Faire reprendre le parcours après une interruption ou le lendemain. Observer sans aide si la séance suivante est trouvée avec ou sans objectif renseigné.
4. **Rendu et performance** — Comparer la 3D et son repli en réseau lent. Vérifier les états avec mouvement réduit, les contrastes et les actions au clavier, puis reporter les décisions confirmées dans le PDF et le wireframe.

Les cibles sont des critères de validation proposés. L’audit et le prototype permettent de préparer la recette, et les mesures de performance et les essais avec des voix réelles seront relevés pendant l’implémentation.
