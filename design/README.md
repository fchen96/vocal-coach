# Melody · Dossier de conception et de passation

Ce dossier réunit les références visuelles, le prototype et les changements proposés pour la prochaine itération de Melody.

| Document | Usage |
| --- | --- |
| [Audit de design et UX](Melody-Audit-design-UX.md) | Constats, points forts et priorités de l’audit |
| [Plan d’implémentation](Melody-Plan-implementation.md) | Tâches, dépendances et critères de recette |
| [Parcours utilisateur cible](Melody-User-flow.md) | Navigation, états d’essai, bilan et reprise |
| [Charte graphique V2](charte/Melody-Charte-graphique-V2.pdf) | Identité Lagon lumineux, couleurs, typographie et exemples |
| [Kit d’icônes](charte/Melody-Kit-icones.zip) | Exports graphiques et poses vectorielles de la V2 |
| [Maquettes Live, Parcours et leçon guidée](live/index.html) | Direction approuvée pour la navigation et la pratique vocale |
| [Addendum à la charte](charte/Melody-Charte-Live.md) | Règles d’animation et de commande micro |
| [Passation ingénieur](live/Passation-ingenieur.md) | Comportements à intégrer et critères de recette |
| [Wireframe interactif](wireframes/studio.html) | Prototype de la première séance et simulateur d’états |

## Utiliser le prototype

Depuis la racine du dépôt, lancer `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000/design/wireframes/studio.html`. Le son de référence se joue au clic. Les permissions micro et les résultats de justesse sont simulés. Le prototype fonctionne avec ses visuels dans `wireframes/assets/`.

[Le wireframe à 16 écrans](wireframes/parcours.html) et le [simulateur historique](studio-simulator.html) restent des archives de conception. Pour préparer les prochaines modifications, utiliser le parcours cible et le plan d’implémentation. Leur point de départ est [l’application au commit e024c13](https://github.com/fchen96/vocal-coach/tree/e024c13be3ccba5f6b7ee1e8c41186f87520aabb).
