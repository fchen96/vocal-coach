# Conception de Melody

- [Charte graphique V3](charte/Melody-Charte-graphique-V3.pdf) avec la palette Lagon lumineux, les trois mascottes et les états de l’interface.
- [Wireframe interactif](wireframes/studio.html) avec le Studio, la conversation, la prise vocale, le bilan, le Parcours et le Profil.
- [User flow](Melody-User-Flow.pdf) avec les entrées, les alternatives et les règles de progression.

## Tester le parcours

Lancer `python3 -m http.server 8000` à la racine du dépôt. Le wireframe s’ouvre sur `/design/wireframes/studio.html` et l’application sur `/`. Le wireframe utilise trois leçons pour illustrer la progression. L’application contient le premier essai, le diagnostic facultatif et les trois programmes de vingt leçons.

1. Depuis le Studio, lancer une conversation ou ouvrir un exercice directement. Le fil reste lisible et permet de répondre au clavier si la dictée est indisponible.
2. Appuyer sur **Parler à Melody** ou **Enregistrer ma voix**. Le navigateur demande l’accès au premier usage si nécessaire. L’application réutilise la piste déjà accordée entre les actions et la libère lorsque la page passe en arrière-plan.
3. Écouter l’exemple, enregistrer une prise, la réécouter puis terminer l’essai. En cas de refus ou d’incident, le repli **S’exercer à l’oreille** apparaît dans l’exercice.
4. Depuis le Profil ou le bilan, choisir un objectif en jours ou en séances. Une leçon ou un essai terminé valide au plus un jour de pratique. Plusieurs séances peuvent compter pour un objectif en séances le même jour.

Utiliser une adresse HTTPS sur téléphone. Les réponses de conversation sont scénarisées. Synthèse vocale et dictée dépendent du navigateur. Les prises audio sont disponibles pendant l’essai et au bilan et peuvent être téléchargées. Le profil, les objectifs et la progression se conservent dans le navigateur.
