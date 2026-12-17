// Each row contains a permanent ID, a title, an instruction, and optional audio support.
const programmes = [
  [
    { title: 'Se détendre', rows: [
      ['lagon-01', 'Trouver ses appuis', 'Pose les pieds à largeur de bassin. Garde les genoux souples et laisse les épaules tomber. Respire naturellement.', 'timer', 25],
      ['lagon-02', 'Relâcher la mâchoire', 'Fais de petits cercles du bout des doigts sur tes joues. Laisse ta mâchoire s’ouvrir légèrement, sans tirer.', 'timer', 25],
      ['lagon-03', 'Détendre la langue', 'Laisse la langue souple, puis dis « ya, ya, ya » lentement. Observe si ta mâchoire peut rester tranquille.'],
      ['lagon-04', 'Souffler sur « sss »', 'Inspire tranquillement, puis laisse sortir un filet d’air régulier sur « sss ». Reprends de l’air dès que tu en as besoin.', 'timer', 25],
      ['lagon-05', 'Laisser revenir l’air', 'Souffle doucement sur « ch », puis détends le ventre et laisse l’air revenir naturellement. Recommence deux fois.']
    ] },
    { title: 'Découvrir sa voix', rows: [
      ['lagon-06', 'Dessiner une petite sirène', 'Sur « vvv », fais glisser ta voix un peu vers le haut, puis vers le bas. Reste dans les hauteurs faciles.'],
      ['lagon-07', 'Retrouver une note', 'Écoute la note, imagine son son, puis essaie de la rejoindre sur « mou ». Change d’octave si c’est plus confortable.', 'pitch', [0]],
      ['lagon-08', 'Faire vibrer les lèvres', 'Avec des lèvres détendues, essaie un léger « brrr ». Si ça s’arrête, reprends doucement sur « vvv ».'],
      ['lagon-09', 'Démarrer un son en douceur', 'Dis puis chante « ha, hé, hi, ho, hou » sur une hauteur facile. Commence chaque son sans à-coup.'],
      ['lagon-10', 'Sentir le « mmm »', 'Ferme doucement les lèvres et fredonne un « mmm ». Observe les vibrations près des lèvres, à faible volume.', 'timer', 25],
      ['lagon-11', 'Entendre si ça monte', 'Écoute les deux notes et choisis si la seconde est plus haute ou plus basse.', 'direction'],
      ['lagon-12', 'Souffler en rythme', 'Suis quatre battements avec quatre petits « f ». Relâche le ventre après le quatrième.', 'beat']
    ] },
    { title: 'Chanter une mélodie', rows: [
      ['lagon-13', 'Suivre cinq notes', 'Écoute la gamme, puis suis-la sur « nou ». Garde les lèvres souples et arrondies.', 'melody', [0,2,4,5,7,5,4,2,0]],
      ['lagon-14', 'Du « ou » au « o »', 'Fredonne « mou », puis ouvre vers « mo » sans quitter ta note. Garde le mouvement des lèvres petit.', 'pitch', [0]],
      ['lagon-15', 'Fredonner comme dans une paille', 'Arrondis les lèvres comme autour d’une paille et fredonne un court motif. Cherche un son facile et régulier.'],
      ['lagon-16', 'Sauter d’une note à l’autre', 'Écoute les trois notes, puis reprends-les sur « né ». Essaie de viser la note du milieu sans glisser.', 'melody', [0,4,0]],
      ['lagon-17', 'Marcher et chanter', 'Marque les battements avec tes pieds ou ta main. Ajoute une syllabe chantée sur chaque battement.', 'beat'],
      ['lagon-18', 'Articuler sans serrer', 'Sur un son confortable, enchaîne « la, lé, li, lo, lou ». Laisse la langue bouger avec légèreté.'],
      ['lagon-19', 'Finir une phrase', 'Chante un court « ma », puis arrête-le doucement. Attends que l’air revienne pour recommencer.'],
      ['lagon-20', 'Chanter un air familier', 'Choisis un air simple que tu connais. Chante une phrase à la fois et garde la fin de chaque phrase aussi souple que le début.']
    ] }
  ],
  [
    { title: 'Coordonner souffle et son', rows: [
      ['pop-01', 'Garder les côtes souples', 'Prends une inspiration confortable. Chante « za » quelques secondes en gardant les épaules et le ventre libres.', 'pitch', [0]],
      ['pop-02', 'Dessiner un arpège sur « goug »', 'Écoute le motif et reprends-le doucement sur « goug ». Garde chaque départ léger.', 'melody', [0,4,7,4,0]],
      ['pop-03', 'Faire briller un « nya »', 'Suis les notes sur « nya », à faible volume. Cherche un son clair et souple.', 'melody', [0,2,4,2,0]],
      ['pop-04', 'Explorer un son léger', 'Imite une chouette sur « hou », à une hauteur confortable, puis laisse la voix redescendre doucement.'],
      ['pop-05', 'Passer du « yo » au « ou »', 'Fais un petit saut ascendant sur « yo, ou ». Accueille le changement de couleur et répète sans pousser.', 'melody', [0,7,0]],
      ['pop-06', 'Trouver de l’espace', 'Inspire doucement comme si tu sentais un parfum, puis chante « ma, é, i, o, ou » sur un son facile.'],
      ['pop-07', 'Rapprocher les voyelles', 'Chante « i, é, a, o, ou » sur une petite suite de notes. Garde les mouvements de mâchoire discrets.']
    ] },
    { title: 'Franchir le passage', rows: [
      ['pop-08', 'Rebondir sur « ha »', 'Reprends l’arpège par petites notes légères sur « ha ». Laisse un peu d’espace entre les sons.', 'melody', [0,4,7,12,7,4,0]],
      ['pop-09', 'Explorer les sons graves', 'Descends par petits pas sur « a ». Reviens au milieu dès que le son devient difficile ou inconfortable.'],
      ['pop-10', 'Arrondir une voyelle en montant', 'Sur une montée confortable, fais évoluer « ma » vers un « mo » ouvert. Garde la mâchoire souple.'],
      ['pop-11', 'Relier les notes', 'Chante la suite sur « nou ». Relie les hauteurs en gardant le son continu et léger.', 'melody', [0,2,4,5,7,5,4,2,0]],
      ['pop-12', 'Glisser sur « ng »', 'Prends le son final de « parking » et glisse un peu autour de ta zone de passage. Essaie ensuite d’ouvrir sur « a ».'],
      ['pop-13', 'Répartir le souffle', 'Chante le motif deux fois sur « vi ». Économise l’air au départ et respire entre les deux si tu en as besoin.', 'melody', [0,2,4,2,0]],
      ['pop-14', 'Chanter des demi-tons', 'Écoute la montée et la descente. Imite ces petits pas sur « mou », lentement.', 'melody', [0,1,2,3,4,3,2,1,0]]
    ] },
    { title: 'Appliquer à un morceau', rows: [
      ['pop-15', 'Projeter un « hey » léger', 'Imagine que tu interpelles quelqu’un doucement. Fais suivre « hey » d’un « o » un peu plus bas.', 'melody', [7,0]],
      ['pop-16', 'Chanter en triolets', 'Garde une pulsation régulière. Place trois « la » légers pendant chaque battement.', 'beat'],
      ['pop-17', 'Viser un saut d’arpège', 'Écoute le motif et reprends-le sans lever le menton. Change d’octave si nécessaire.', 'melody', [0,7,4,12,0]],
      ['pop-18', 'Articuler un virelangue', 'Répète une phrase difficile à articuler, d’abord parlée, puis sur une note facile. Garde les voyelles fluides.'],
      ['pop-19', 'Chanter doucement dans le médium', 'Essaie un « sou » sur une note confortable avec peu de volume. Garde un son clair du début à la fin.', 'pitch', [0]],
      ['pop-20', 'Préparer un refrain plus haut', 'Choisis un refrain un peu plus haut que son couplet. Repère tes prises d’air et les voyelles que tu peux arrondir.']
    ] }
  ],
  [
    { title: 'Travailler la voix mixte', rows: [
      ['diva-01', 'Équilibrer la voix sur « ney »', 'Chante un arpège sur « ney ». Allège le son à la montée et reste dans une étendue facile.', 'melody', [0,4,7,12,7,4,0]],
      ['diva-02', 'Faire varier le volume', 'Sur « a », pars doucement, augmente un peu le volume puis reviens au départ. Garde la même hauteur.', 'pitch', [0]],
      ['diva-03', 'Laisser le son onduler', 'Chante un « ma » confortable. Relâche la langue et la mâchoire et observe si le son ondule naturellement.'],
      ['diva-04', 'Projeter sur « ya »', 'Essaie un « ya » clair et léger sur trois hauteurs voisines. Augmente graduellement la présence du son en gardant le confort.', 'melody', [0,2,4,2,0]],
      ['diva-05', 'Accélérer une gamme', 'Chante quatre sons par battement dans une petite gamme. Commence lentement, puis accélère si le motif reste net.', 'beat'],
      ['diva-06', 'Anticiper un grand intervalle', 'Écoute le saut et imagine la note d’arrivée avant de la chanter. Choisis une octave que tu peux chanter facilement.', 'melody', [0,11,0]],
      ['diva-07', 'Reprendre un riff descendant', 'Écoute la descente et reprends-la sur une voyelle. Garde chaque note distincte, même en accélérant.', 'melody', [7,4,2,0,-3]]
    ] },
    { title: 'Affiner le contrôle', rows: [
      ['diva-08', 'Du son droit au vibrato', 'Commence par une note stable, puis relâche progressivement la mâchoire. Laisse l’ondulation apparaître si elle vient.'],
      ['diva-09', 'Tester deux voyelles en hauteur', 'Dans une zone confortable, alterne « i » et « ou ». Observe laquelle te permet de garder le son souple.'],
      ['diva-10', 'Enchaîner des arpèges', 'Reprends le motif dans les deux sens et garde les transitions légères, surtout à la descente.', 'melody', [0,4,7,12,7,4,0]],
      ['diva-11', 'Reprendre l’air rapidement', 'Parle une phrase en rythme. Marque une courte pause pour laisser revenir l’air, puis reprends au battement suivant.', 'beat'],
      ['diva-12', 'Changer la couleur du son', 'Chante la même phrase avec un son clair, puis plus rond. Compare ce qui change en gardant un effort constant.'],
      ['diva-13', 'Garder la tonalité sans accompagnement', 'Écoute la note de départ, chante une courte strophe sans accompagnement, puis rejoue la note pour vérifier ton repère.', 'melody', [0]],
      ['diva-14', 'Imaginer une deuxième voix', 'Écoute le motif puis essaie une réponse à la tierce. Travaille d’abord la réponse seule, puis avec une autre voix.', 'melody', [0,2,4,2,0]]
    ] },
    { title: 'Interpréter et se préparer', rows: [
      ['diva-15', 'Dire le texte à travers la mélodie', 'Lis une phrase comme si tu la disais à quelqu’un. Chante-la en gardant cette intention et en reliant les voyelles.'],
      ['diva-16', 'Répartir son énergie entre les morceaux', 'Choisis trois morceaux. Repère le plus exigeant et choisis l’ordre qui te permet de garder la voix confortable.'],
      ['diva-17', 'Retrouver son calme avant d’entrer', 'Prends quelques respirations naturelles. Parle la première phrase, puis chante-la quand tu te sens prêt.', 'timer', 25],
      ['diva-18', 'Jouer avec la distance au micro', 'Si tu as un micro de scène, essaie le même passage à deux distances. Écoute comment le volume perçu change.'],
      ['diva-19', 'Varier une phrase', 'Chante la même phrase deux fois. Change d’abord un rythme, puis une hauteur, en gardant le caractère du morceau.'],
      ['diva-20', 'Faire un retour sur son interprétation', 'Si tu le souhaites, filme une prise avec ton téléphone. Regarde tes appuis et ta posture, puis écoute l’intention du texte.']
    ] }
  ]
];

export const programmesByLevel = programmes.map(groups => {
  let index = 0;
  return groups.map(group => ({
    title: group.title,
    lessons: group.rows.map(([id, title, instruction, kind = 'guided', value]) => ({
      id, index: index++, title, instruction, kind, value, group: group.title
    }))
  }));
});

export const lessonsByLevel = programmesByLevel.map(groups => groups.flatMap(group => group.lessons));
