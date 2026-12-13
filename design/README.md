# Melody · Dossier de conception et de passation

Ce dossier réunit les références visuelles, le prototype et les changements proposés pour la prochaine itération de Melody.

| Document | Usage |
| --- | --- |
| [Audit de design et UX](Melody-Audit-design-UX.md) | Constats, points forts et priorités de l’audit |
| [Plan d’implémentation](Melody-Plan-implementation.md) | Tâches, dépendances et critères de recette |
| [Parcours utilisateur cible](Melody-User-flow.md) | Navigation, états d’essai, bilan et reprise |
| [Charte graphique V3](charte/Melody-Charte-graphique-V3.pdf) | Identité et composants de l’application V3 |
| [Charte graphique V2](charte/Melody-Charte-graphique-V2.pdf) | Référence historique de l’audit |
| [Kit d’icônes](charte/Melody-Kit-icones.zip) | Exports graphiques et poses vectorielles de la V2 |
| [Maquettes Live, Parcours et leçon guidée](live/index.html) | Direction approuvée pour la navigation et la pratique vocale |
| [Addendum à la charte](charte/Melody-Charte-Live.md) | Règles d’animation et de commande micro |
| [Passation ingénieur](live/Passation-ingenieur.md) | Comportements à intégrer et critères de recette |
| [Wireframe V3](wireframes/studio.html) | Prototype du Studio, de la conversation et des prises vocales V3 |
| [User flow V3](Melody-User-Flow.pdf) | Parcours de la version V3 |
| [Prototype première note V2](wireframes/premiere-note-v2.html) | Prototype de la première séance et simulateur d’états |

## Utiliser le prototype

Depuis la racine du dépôt, lancer `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000/design/live/`. Les états du micro et les retours du coach sont simulés. Les visuels du prototype sont dans `wireframes/assets/`.

[Le wireframe à 16 écrans](wireframes/parcours.html) et le [simulateur historique](studio-simulator.html) restent des archives de conception. Pour préparer les prochaines modifications, utiliser le parcours cible et le plan d’implémentation. L’audit initial date du commit e024c13. La version V3 est incluse et les maquettes Live documentent la direction suivante.
