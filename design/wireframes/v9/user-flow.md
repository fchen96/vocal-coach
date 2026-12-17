# Melody V9 · User flow

```mermaid
flowchart TD
    A["Landing page"] -->|"Chanter une leçon"| B["Créer un profil"]
    A -->|"Se connecter"| C["Retrouver un profil local"]
    A -->|"Explorer le studio"| D["Studio"]
    B --> D
    C --> D
    D -->|"Carte de la leçon"| E["Mon parcours"]
    E -->|"Choisir une leçon"| D
    D -->|"Ma régularité"| F["Connexions et objectif hebdomadaire"]
    F --> D
    D <-->|Navigation principale| G["Réglages"]
    G -->|"Compte · Se déconnecter"| A
    D -->|"Démarrer en live"| H["Autoriser le micro"]
    H -->|"Accordé"| I["Exercice vocal"]
    H -->|"Indisponible ou refusé"| J["Réessayer, écouter ou revenir au Studio"]
    J -->|"Réessayer"| H
    J -->|"Écouter sans valider"| K["Écoute guidée"]
    J --> D
    K --> D
    I <-->|Couper ou reprendre le micro| L["Pause"]
    I -->|"Quitter sans valider"| D
    L -->|"Quitter sans valider"| D
    I -->|"Essai effectué · terminer"| M["Bilan"]
    M -->|"Retour au Studio"| D
    M -->|"Démarrer la suite en live"| H
```

| Écran | Comportement attendu |
| --- | --- |
| Landing et accès | La création et la connexion acceptent une adresse saisie. L’invité accède au Studio sans adresse. Un profil déjà actif arrive dans le Studio. |
| Studio | « On chante ensemble en live ? » présente la leçon sélectionnée, commencée ou suivante selon l’état du parcours. Les deux menus principaux sont **Studio** et **Réglages**. |
| Mon parcours | Affiche les thèmes et l’état des leçons. Le choix ramène dans le Studio. Le micro s’active uniquement au démarrage explicite de la session. |
| Exercice et pause | Melody guide à l’oral. Couper le micro met l’exercice en pause. Reprendre garde la leçon. Quitter ferme la session audio et laisse la leçon non validée. Un refus initial laisse la leçon dans son état précédent. |
| Bilan | Valide après un essai terminé et une action explicite. Met à jour la progression et les séances. La leçon suivante prête à démarrer est visible au bilan quand il en reste une. |
| Ma régularité | Les jours de connexion et les séances comptent séparément. |
| Réglages | Le changement de niveau demande confirmation et réinitialise la progression des leçons tout en conservant la série et les séances. La déconnexion retourne à la landing. |

## Points à reprendre pour la production

- Le profil V9 est local. L’empreinte de l’adresse sert à retrouver la progression dans ce navigateur. Pour un compte portable, implémenter l’authentification et définir la synchronisation de la progression.
- Les interventions de Melody sont scénarisées et le retour audio repose sur la détection de signal. Qualifier la fiabilité en environnement bruyant avant de l’utiliser pour valider des exercices en production.
- Vérifier sur iPhone les autorisations du micro, la sortie pendant une demande d’accès, la pause, la reprise et la navigation au clavier. Tester avec des utilisateurs la distinction entre **Chanter une leçon** et **Explorer le studio**.
