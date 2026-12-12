# Conception de Melody

La [charte graphique V2](charte/Melody-Charte-graphique-V2.pdf) définit l’identité Melody, la palette Lagon lumineux, les états d’interface et le logo basé sur Lagon Bubble. Les six poses Lagon et le portrait sont tirés des SVG de l’application.

Le [wireframe interactif](wireframes/studio.html) représente le parcours cible après la première ouverture. Ouvrir le fichier depuis le dépôt ou le servir avec `python3 -m http.server 8000` à la racine, puis accéder à `/design/wireframes/studio.html`. La [maquette de parcours à 16 écrans](wireframes/parcours.html) correspond à une version antérieure.

## Parcours cible

| Écran | Comportement attendu |
| --- | --- |
| Accueil | Un essai vocal sans création de compte. Après l’essai, le Studio indique la prochaine compétence à travailler. |
| Écoute | Jouer et rejouer le son de référence. Une note plus grave est accessible si la première est inconfortable. |
| Micro | Expliquer l’usage du micro avant la permission système. En cas de refus, permettre de réessayer ou de pratiquer à l’oreille. |
| Essai | Afficher un seul repère de hauteur à la fois et l’accompagner d’un libellé et d’une flèche. Afficher aussi les états « signal insuffisant » et « micro coupé ». |
| Bilan | Donner une observation et un ajustement. Un essai à l’oreille affiche un bilan sans mesure. Le bouton principal rejoue l’exercice. |
| Personnalisation | Une question facultative oriente la séance suivante. Le rythme reste modifiable dans les réglages. |

## Conditions de test

Le son de référence est joué par le navigateur après un clic. Le sélecteur à côté de la maquette simule la permission, la justesse et le signal. Le wireframe ne demande aucun accès au micro et ne transmet ni audio ni préférences. Les choix sont conservés en mémoire pour la durée de la visite.

Pour l’implémentation, mesurer la hauteur localement et découpler l’affichage du repère de toute réponse générative. Au bilan, si le coach conversationnel est activé, limiter son intervention à un conseil fondé sur la mesure disponible. Garder une consigne prédéfinie utilisable si le service est indisponible.

Critère du premier test utilisateur : au moins 4 débutants sur 5 obtiennent un retour interprétable en une minute, puis expliquent un ajustement à tenter. Tester séparément le micro refusé, le signal insuffisant et la pratique à l’oreille. Le test doit reprendre sur Safari iPhone avant validation de la production.
