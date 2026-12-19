# Melody · Parcours utilisateur cible

## Navigation Live et parcours

**Live** ouvre la conversation vocale libre après « Lancer le live ». **Parcours** présente les compétences, l’avancement et la prochaine leçon. Une leçon ouverte depuis cette carte partage la commande micro du Live. **Réglages** rassemble les préférences.

Après le modèle sonore, l’analyse reprend si le micro était actif. Une coupure volontaire se maintient entre les étapes. Quitter ou masquer la session libère le micro. Reprendre est une action explicite après interruption. Le navigateur peut demander une autorisation à nouveau si l’accès a expiré ou a changé.

[Maquettes du Live, du Parcours et de la leçon guidée](live/index.html) · [Passation et recette](live/Passation-ingenieur.md)

## Premier essai et retour au Studio

```mermaid
flowchart TD
  A["Studio · Première visite"] --> B["Écouter la note"]
  B --> C["Activer le micro"]
  B --> D["Pratiquer à l’oreille"]
  C -->|"Accès disponible"| E["Fredonner et ajuster"]
  C -->|"Refus ou indisponibilité"| R["Réessayer ou poursuivre à l’oreille"]
  R --> C
  R --> D
  D --> F["Bilan"]
  E --> F
  F -->|"Ajustement ou signal faible"| B
  F -->|"Objectif atteint"| G["Prochaine compétence"]
  F -->|"Facultatif"| H["Choisir un objectif"]
  H --> G
  G --> I["Studio · Reprendre"]
```

Le parcours d’entrée donne accès à un essai sans compte. Le diagnostic reste disponible dans « Mon parcours » pour affiner la sélection des leçons. Un objectif choisi adapte le prochain exercice. Au retour, le Studio propose aussi une séance à la personne qui a passé cette question.

## États de l’essai

| État | Message ou contrôle attendu | Suite |
| --- | --- | --- |
| Prêt à écouter | « Jouer l’exemple » | Lecture sur action explicite |
| Lecture en cours | « Exemple en cours » et « Arrêter l’écoute » | Fin de lecture, réécoute ou pratique à l’oreille |
| Lecture impossible | « Le son n’a pas pu être lu » | Réessayer, sortir de l’essai ou poursuivre uniquement si un repère audible a déjà été entendu |
| Autorisation en attente | « Activation du micro… » | Annuler, attendre ou continuer à l’oreille |
| Refus ou micro indisponible | Aide adaptée à l’erreur effectivement identifiée | Réessayer ou pratiquer à l’oreille |
| Micro coupé ou session suspendue | « Micro coupé » et « Reprendre » | Réactivation explicite ou sortie |
| Aucun signal exploitable | « Je n’entends pas encore ta note » | Ajuster la position, réessayer ou terminer sans mesure |
| Note hors cible | « Un peu plus haut » ou « Un peu plus bas », avec flèche et repère | Corriger, essayer une référence plus confortable ou terminer |
| Note dans la cible | « Dans la cible » ou « Garde cette note » selon la durée requise | Confirmer au bilan l’événement effectivement observé |
| Pratique à l’oreille | Exemple sonore et consigne de comparaison | Bilan de pratique sans évaluation de justesse |

Le repère immédiat est calculé localement. Un changement d’onglet ou une sortie libère le micro et arrête le son. Au retour, l’interface affiche un état explicite et demande une action pour reprendre. Un conseil génératif éventuel intervient au bilan avec un repli vers une consigne prédéfinie.

## Action mise en avant au bilan

| Résultat | Action principale | Libellé de bilan proposé |
| --- | --- | --- |
| Note trouvée ou tenue selon le critère de l’exercice | Essayer la prochaine compétence | « Tu as retrouvé la note » ou « Tu as tenu la note pendant la durée demandée » |
| Ajustement nécessaire | Réessayer | « Commence un peu plus haut » ou « Commence un peu plus bas » |
| Signal insuffisant | Réessayer le micro | « Melody n’a pas pu mesurer ta note » |
| Pratique à l’oreille | Continuer à l’oreille | « Tu as pratiqué à l’oreille » |

Les liens secondaires permettent de personnaliser la suite ou d’ouvrir le parcours. La réussite est liée au critère de l’exercice et son libellé reste valable si la voix s’éloigne de la cible après l’avoir atteint.
