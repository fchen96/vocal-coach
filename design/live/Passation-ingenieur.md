# Melody · Passation Live, parcours et leçon guidée

[Les trois maquettes](index.html) couvrent le Live libre, le Parcours et la leçon guidée. Les états micro et le bilan y sont simulés.

Les règles du bouton et du mouvement sont réunies dans l’[addendum à la charte](../charte/Melody-Charte-Live.md).

## Addendum au parcours

| Action | Résultat |
| --- | --- |
| Lancer le Live ou une leçon | Démarrage explicite de la session. Demander l’accès si nécessaire. Réutiliser l’accès conservé par le navigateur lors des sessions suivantes. |
| Parler ou chanter | Flux continu dans la session active. Pour les leçons, analyse locale de la hauteur après l’exemple, avec un repère verbal. |
| Réécouter l’exemple | Suspendre l’analyse de la voix pendant l’exemple pour éviter de mesurer le son joué. Revenir à l’état micro choisi précédemment. |
| Couper le micro | Stopper la capture et suspendre l’analyse. Garder la coupure tant que l’utilisateur ne réactive pas son micro, y compris au changement d’étape. |
| Quitter, masquer ou terminer | Arrêter le flux et afficher un état clair. Une reprise demande une action explicite après une interruption. |
| Arriver depuis Parcours | Afficher chapitre, progression, étape actuelle et prochaine compétence. La leçon reprend les commandes du Live. |
| Échec de permission ou service indisponible | Afficher une erreur actionnable et conserver une voie à l’oreille. Un service conversationnel absent doit être signalé, avec les capacités réellement disponibles. |

## Recette d’implémentation

1. Vérifier la première permission et la réutilisation lorsqu’elle est conservée. Tester refus, déconnexion, relance et arrêt du flux hors session.
2. En leçon, vérifier qu’après l’exemple l’analyse redémarre automatiquement si le micro était actif, et reste coupée dans l’autre cas.
3. Vérifier à 320, 390 et 768 px que le micro, les textes et le cadrage de Lagon restent stables. Tester réduction des animations et lecture des états par une aide technique.
4. Supprimer l’entrée de conversation en haut au profit de Live, Parcours et Réglages. Distinguer le retour local d’une éventuelle conversation avec un modèle distant. Aucun enregistrement ou transfert audio implicite.
5. Conserver la progression existante, tester la reprise de la leçon actuelle et garder une action principale lisible au bilan.

Le dossier décrit la cible. Les choix dépendant d’un service audio distant nécessitent un transport réel et une information sur l’usage des données avant activation.
