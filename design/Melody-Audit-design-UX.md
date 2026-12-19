# Melody — Audit de marque, wireframe et parcours utilisateur

**13 décembre 2026 · Revue de conception et du code**

## Synthèse

Melody a déjà une identité reconnaissable et un premier exercice qui incarne sa promesse. Le virage le plus important est en place dans l’application actuelle : un débutant peut essayer sa voix dès l’accueil, avant le diagnostic. **La prochaine étape consiste à soigner la continuité entre la marque, le premier essai et le retour à l’application.** La charte, le prototype et le code racontent aujourd’hui des versions légèrement différentes de cette histoire.

Je viserais en premier les **adultes débutants ou reprenants**, notamment ceux qui hésitent à chanter devant quelqu’un. Le produit doit aussi fonctionner pour une personne qui refuse le micro, pratique en silence ou utilise un téléphone moins puissant. Ces usages donnent une cible de conception et des critères de test concrets.

| Livrable audité | Point fort | Priorité |
| --- | --- | --- |
| Charte graphique V2 | Palette claire utilisable et mascotte reconnaissable | Documenter le logo, les usages 2D et 3D et les composants tels qu’ils fonctionnent aujourd’hui |
| Wireframe interactif | Premier essai cohérent et branches d’erreur testables | Aligner les interactions avec l’application et ajouter les écrans de reprise |
| User flow | Accès immédiat à une expérience vocale sans compte | Clarifier le passage du premier bilan à la prochaine compétence |

## Périmètre et versions

| Élément | Source examinée |
| --- | --- |
| Charte et wireframe | [PDF V2](https://github.com/fchen96/vocal-coach/blob/748588e/design/charte/Melody-Charte-graphique-V2.pdf) · [Wireframe interactif](https://github.com/fchen96/vocal-coach/tree/748588e/design/wireframes) · [PR nº 1 encore ouverte](https://github.com/fchen96/vocal-coach/pull/1) |
| User flow de référence | [Parcours cible et conditions de test](https://github.com/fchen96/vocal-coach/blob/748588e/design/README.md) |
| Application actuelle | [Commit e024c13 sur main](https://github.com/fchen96/vocal-coach/tree/e024c13be3ccba5f6b7ee1e8c41186f87520aabb) · [Application publiée](https://fchen96.github.io/vocal-coach/) |

La revue croise les planches du PDF, les rendus du wireframe et le code de l’application actuelle. La page publiée charge bien le thème clair et l’icône Lagon. Les constats sur la permission, la justesse et le rendu 3D reposent sur le code. Leur comportement sur Safari iPhone avec de vraies voix reste à valider.

## 1. Charte graphique · Melody-Charte-graphique-V2.pdf

### Ce qui fonctionne

- **Lagon lumineux a une identité cohérente.** Ivoire, menthe, bleu encre et vert profond créent un univers immédiatement lisible. Le couple bouton vert et texte blanc est documenté à **5,76:1**. Le document montre les couleurs en situation et explique leur rôle.
- **Lagon Bubble a de bons signes de reconnaissance.** Le béret, les lunettes et la couleur des cheveux constituent une signature. Le portrait au micro sur fond bleu nuit est une bonne icône d’application. La différence de cadrage avec la mascotte de l’interface est légitime.
- **La charte relie identité et produit.** Elle montre les poses, la permission micro, les retours de justesse, des maquettes et une hiérarchie typographique. La règle « une consigne, une action » est particulièrement adaptée à un exercice vocal.

### Ce que j’améliorerais

| Priorité | Écart concret | Correction et validation |
| --- | --- | --- |
| P0 | La charte décrit les poses Lagon en SVG. L’application utilise maintenant un modèle 3D et un repli WebP. | Publier une planche de référence pour les trois usages du personnage : icône d’installation, portrait de marque et mascotte animée. Pour chaque usage, préciser le fichier source, le cadrage, le fond et le repli. Conserver Lagon Bubble au micro sur fond bleu nuit comme icône principale. Vérifier la lisibilité à petite taille et sur fond clair et sombre. |
| P1 | Le PDF définit une palette et des boutons. Les valeurs sont reprises dans le prototype et dans l’application à des endroits différents. | Documenter un jeu commun de variables sémantiques pour fond, texte, action, focus, ajustement, réussite et incident. Ajouter les états désactivé et chargement, la taille tactile cible de 48 px et des exemples de contraste sur les surfaces réellement utilisées, y compris les paliers Pop et Diva. |
| P1 | Le ton est bienveillant, mais ses règles restent implicites. Les supports de marque s’arrêtent surtout à l’écran et à l’icône. | Ajouter une planche de langage avec trois cas clés : encouragement, correction et incident. Exemple : « Un peu plus haut » pendant l’essai, « Commence légèrement plus haut au prochain essai » au bilan. Décliner ensuite la signature Melody sur la page de présentation et les captures de fiche d’application avec une promesse identique. |

L’accessibilité de la charte se vérifie sur les composants et les états effectivement affichés. Les ratios des couleurs de base ne suffisent pas à couvrir, par exemple, une bordure de focus, un repère de hauteur ou un indicateur sur une surface de palier. [WCAG 2.2](https://www.w3.org/TR/wcag/)

## 2. Wireframe · design/wireframes/studio.html

### Ce qui fonctionne

- Le fil écoute, pratique et bilan est court et démontrable. Le son de référence se joue réellement et les essais de justesse, le refus micro et le signal faible peuvent être simulés.
- Les contrôles de recette sont placés à côté de la maquette. La personne qui révise le produit peut ouvrir un état précis tout en voyant un écran utilisateur simple.
- Le retour est compréhensible sans interpréter une valeur en cents. Le résultat à l’oreille a un bilan dédié et la question de personnalisation déclenche une séance différente.

### Ce que j’améliorerais

| Priorité | Écart concret | Correction et validation |
| --- | --- | --- |
| P0 | Dans le wireframe, le repère monte ou descend. Dans l’application, le point se déplace horizontalement. Le wireframe permet aussi de passer à l’étape suivante avant d’avoir écouté, alors que le chemin mesuré de l’application attend la fin de l’exemple. | Tester une jauge verticale et l’horizontale en demandant à des débutants dans quel sens corriger. Décider ensuite d’une seule convention. Aligner la règle de lecture et afficher explicitement « Exemple en cours » ou « Exemple terminé ». Prévoir le cas où le son ne peut pas se jouer. |
| P0 | Les réglages du prototype permettent de simuler la justesse ou le refus. Plusieurs transitions réellement importantes restent difficiles à comparer, notamment autorisation en cours, micro coupé pendant l’essai et retour après une interruption. | Ajouter une vue d’états avec le texte affiché, le contrôle disponible et la destination suivante. Couvrir attente, activation, écoute, signal faible, maintien, réussite, pause, refus et repli. Vérifier les libellés, le focus et l’annonce du changement au clavier. |
| P1 | Le premier essai est mieux conçu que la suite. La reprise et les réglages sont représentés, mais la hiérarchie d’une deuxième visite mérite un écran à part entière. | Ajouter deux états de reprise : « objectif choisi, prochaine séance prête » et « objectif non choisi, séance recommandée ». Garder une action principale visible dès le premier écran mobile dans les deux cas. Fournir un lien direct pour tester chaque scénario. |

[Repère horizontal et gestion de la lecture dans l’application](https://github.com/fchen96/vocal-coach/blob/e024c13be3ccba5f6b7ee1e8c41186f87520aabb/src/screens/first-note.js) · [Prototype et styles](https://github.com/fchen96/vocal-coach/tree/748588e/design/wireframes)

## 3. User flow · design/README.md et src/app.js

### Ce qui fonctionne

- **Le premier retour vocal précède désormais le diagnostic.** C’est une amélioration majeure par rapport à l’ancien parcours. Le micro est demandé au moment où il sert et la pratique à l’oreille préserve une expérience utile.
- La mesure de hauteur est locale. Le bilan décrit ce qui a été observé ou indique une pratique sans mesure. Cette distinction construit la confiance.
- L’objectif de progression est utile lorsqu’il modifie l’exercice. La voie « Préparer un morceau » propose déjà un motif plutôt qu’une note isolée.

### Ce que j’améliorerais

| Priorité | Écart concret | Correction et validation |
| --- | --- | --- |
| P0 | Après le premier bilan, « Réessayer », « Personnaliser » et « Voir mon parcours » mènent dans des directions différentes. Dans « Mon parcours », la carte complète dépend encore du diagnostic de niveau. | Donner à chaque résultat une suite principale. Après un ajustement, proposer de refaire l’essai. Après une réussite, proposer la compétence suivante. Au retour, afficher cette séance sans condition de profil. Garder le diagnostic accessible en option et expliquer ce qu’il affine. |
| P0 | Le bilan peut conserver une réussite atteinte à un moment de l’essai alors que le retour en direct change ensuite. Cette logique est valide pour un objectif ponctuel, mais la formulation doit préciser ce qui a été atteint. | Définir la règle par exercice, par exemple « note trouvée au moins une fois » ou « note tenue pendant la durée demandée ». Faire correspondre la copie du bilan et la mesure. Tester réussite suivie d’un écart, signal perdu et microphone coupé. |
| P1 | Le premier contact dépend à la fois du chargement visuel, de l’audio et des permissions. Le modèle Lagon pèse **6 448 576 octets**, soit environ **6,15 Mio**, hors moteur. Un repli WebP existe. | Afficher immédiatement la pose légère et charger la 3D sans retarder l’écoute ou le bouton. Mesurer l’activation du premier son sur iPhone en réseau lent, avec et sans rendu 3D. Maintenir les contrôles utilisables pendant le chargement. |
| P1 | Le parcours décrit l’essai idéal, mais gagnerait à préciser le retour d’une interruption et les limites du coaching génératif. | Définir ce qui se passe si l’utilisateur change d’onglet, ferme la session ou revient après un refus. Le repère immédiat reste local. Un éventuel coach génératif reformule un conseil mesuré après l’essai, avec une réponse prédéfinie disponible si le service est indisponible. |

[Parcours implémenté dans app.js](https://github.com/fchen96/vocal-coach/blob/e024c13be3ccba5f6b7ee1e8c41186f87520aabb/src/app.js) · [Chargement et repli de la mascotte](https://github.com/fchen96/vocal-coach/blob/e024c13be3ccba5f6b7ee1e8c41186f87520aabb/src/screens/lagon-renderer.js)

## Ordre de travail et validation

1. **Réunir les références.** Identifier le PDF, le wireframe et le flow comme documents canoniques et les synchroniser avec l’application actuelle. Décider de la convention de jauge, du comportement lecture et de la prochaine action après chaque bilan.
2. **Tester l’expérience avant d’ajouter des écrans.** Sur Safari iPhone et sur un second navigateur mobile, faire essayer le vrai parcours à cinq débutants ou reprenants. Cible proposée : **4 sur 5 obtiennent un retour interprétable en une minute et expliquent ce qu’ils essaieront ensuite**. Mesurer séparément la capacité à terminer à l’oreille après un refus.
3. **Tester la deuxième visite.** Demander à chaque participant de reprendre le lendemain ou après une interruption. Observer s’il trouve la prochaine séance sans aide, se souvient du conseil et comprend le rôle du diagnostic.
4. **Finaliser la charte à partir des états validés.** Publier les visuels de marque et les composants définitifs, puis mesurer le temps jusqu’au premier son et vérifier le rendu de repli sur téléphone.

**Décision à privilégier** — Conserver l’identité Lagon et concentrer le prochain travail sur une séance qui donne envie d’en refaire une. La sensation de produit abouti viendra d’un retour fiable, d’un deuxième geste évident et d’une identité cohérente d’un écran à l’autre.
