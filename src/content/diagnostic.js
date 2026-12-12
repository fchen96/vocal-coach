export const questions = [
  { title: 'Peux-tu reproduire une note que tu entends ?', topic: 'Écoute et justesse', answers: ['Je ne sais pas si je chante plus haut ou plus bas.', 'J’entends la différence, mais je ne sais pas me corriger.', 'J’ajuste ma voix et je retrouve la note.', 'Je retrouve la note directement.'] },
  { title: 'Que remarques-tu quand tu inspires avant de chanter ?', topic: 'Respiration', answers: ['Mes épaules montent.', 'Je retiens l’air et je me crispe.', 'J’inspire sans me crisper, mais je dépense l’air vite.', 'Mes côtes s’ouvrent et mes épaules restent souples.'] },
  { title: 'Comment te sens-tu après un moment de chant ?', topic: 'Confort vocal', answers: ['Ma gorge est gênée ou ma voix devient rauque.', 'Ma voix perd vite de sa clarté.', 'Je fatigue surtout sur les passages difficiles.', 'Ma voix reste confortable.'] },
  { title: 'Que se passe-t-il quand la mélodie monte ?', topic: 'Notes aiguës', answers: ['Je tends le cou ou je pousse le volume.', 'Je préfère m’arrêter avant les notes aiguës.', 'Ma voix change brusquement de son.', 'J’allège le son sans me crisper.'] },
  { title: 'Peux-tu taper un rythme tout en chantant ?', topic: 'Pulsation', answers: ['Mes mains s’arrêtent quand je chante.', 'Mes mains suivent les syllabes du texte.', 'Je garde le rythme, sauf parfois entre deux phrases.', 'Je garde une pulsation régulière du début à la fin.'] },
  { title: 'Comment bougent ta mâchoire et ta langue en chantant ?', topic: 'Articulation', answers: ['Je sens ma bouche serrée, ou je ne sais pas encore.', 'Ma mâchoire bouge beaucoup et se crispe.', 'Ma bouche est souple, sauf quand la note monte.', 'Ma mâchoire et ma langue restent souples.'] },
  { title: 'Que retiens-tu après avoir entendu une petite mélodie ?', topic: 'Mémoire mélodique', answers: ['J’ai du mal à retrouver l’ordre des notes.', 'Je reconnais quand elle monte et descend.', 'Je peux la reprendre après plusieurs écoutes.', 'Je peux la reprendre après une ou deux écoutes.'] }
];

export function levelFromAnswers(answers) {
  const score = answers.reduce((total, answer) => total + answer, 0);
  if (score <= 7) return 0;
  if (score <= 14) return 1;
  return 2;
}
