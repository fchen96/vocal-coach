export const stages = [
  {folder: 'lvl1_beginner', name: 'Lagon & bulles', icon: 'lvl1_lagon', sessions: 0},
  {folder: 'lvl2_intermediate', name: 'Pop & studio', icon: 'lvl2_pop', sessions: 3},
  {folder: 'lvl3_expert', name: 'Diva de l’océan', icon: 'lvl3_diva', sessions: 10}
];
export function stageIndex(count) {
  return stages.reduce((current, stage, index) => count >= stage.sessions ? index : current, 0);
}
export function mascot(index, pose = 'idle') {
  return new URL('../assets/mascot/' + stages[index].folder + '/melodie_lvl' + (index + 1) + '_' + pose + '.webp', import.meta.url).href;
}
export function portrait(index) {
  return new URL('../assets/icons/melodie_' + stages[index].icon + '.webp', import.meta.url).href;
}
export function preloadPoses(index) {
  for (const pose of ['idle','speaking','success','muted','loading','error']) new Image().src = mascot(index, pose);
}
