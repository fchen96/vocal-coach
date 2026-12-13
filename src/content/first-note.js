export const objectives = {
  justesse: {label: 'Chanter plus juste', detail: 'Retrouver et stabiliser une hauteur.', title: 'Tenir une note stable', instruction: 'Fredonne sur « mou » et garde la hauteur pendant deux secondes.', hold: 2000, notes: [0]},
  chanson: {label: 'Préparer un morceau', detail: 'Commencer par un motif court.', title: 'Reprendre trois notes', instruction: 'Écoute les trois notes, puis essaie de les fredonner dans le même ordre.', notes: [0,4,7]},
  confiance: {label: 'Chanter avec plus d’aisance', detail: 'Commencer par un son facile.', title: 'Démarrer un son en douceur', instruction: 'Fredonne doucement sur « mou », en gardant la mâchoire relâchée.', notes: [0]}
};

export const firstNote = {title: 'Retrouver une note', instruction: 'Fredonne sur « mou », à un volume confortable.', notes: [0]};

export const outcomes = {
  low: {label: 'Un peu plus haut', icon: 'up', detail: 'Ta voix était sous la note cible.', tip: 'Réécoute la note, puis commence un peu plus haut.'},
  high: {label: 'Un peu plus bas', icon: 'down', detail: 'Ta voix était au-dessus de la note cible.', tip: 'Réécoute la note, puis commence un peu plus bas.'},
  matched: {label: 'Dans la cible', icon: 'check', detail: 'Tu as retrouvé la hauteur de référence.', tip: 'Réessaie en gardant la même hauteur un peu plus longtemps.'},
  near: {label: 'Tu es dans la cible', icon: 'check', detail: 'Tu as atteint la note cible.', tip: 'Essaie de garder cette hauteur pendant deux secondes.'},
  silence: {label: 'Je t’écoute…', icon: 'info', detail: 'Le signal était trop faible ou trop bref pour estimer ta note.', tip: 'Approche-toi un peu du micro, puis fredonne à un volume confortable.'},
  recorded: {label: 'Prise enregistrée', icon: 'check', detail: 'Tu as enregistré ton exercice.', tip: 'Réécoute ta voix et compare la succession des notes avec l’exemple.'},
  ear: {label: 'Essai à l’oreille terminé', icon: 'ear', detail: 'Tu as pratiqué à l’oreille.', tip: 'Écoute de nouveau l’exemple, puis compare-le à ton fredonnement.'}
};
