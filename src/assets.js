export const stages = [
  {folder: 'lvl1_beginner', name: 'Lagon Bubble', icon: 'lvl1_lagon', theme: 'lagon', focus: 'Appuis, souffle et premières mélodies'},
  {folder: 'lvl2_intermediate', name: 'Pop Star', icon: 'lvl2_pop', theme: 'pop', focus: 'Coordination, résonance et passage'},
  {folder: 'lvl3_expert', name: 'Diva Ocean', icon: 'lvl3_diva', theme: 'diva', focus: 'Voix mixte, nuances et interprétation'}
];

export function mascot(index, pose = 'idle') {
  return new URL('../assets/mascot/' + stages[index].folder + '/melodie_lvl' + (index + 1) + '_' + pose + '.webp', import.meta.url).href;
}

export function portrait(index) {
  return new URL('../assets/icons/melodie_' + stages[index].icon + '.webp', import.meta.url).href;
}

export function preloadPoses(index) {
  for (const pose of ['idle','speaking','success','muted','loading','error']) new Image().src = mascot(index, pose);
}

export function illustration(level, pose = 'idle') {
  return `<div class="art art--${stages[level].theme}" data-pose="${pose}"><img src="${mascot(level, pose)}" alt="" width="640" height="640"></div>`;
}
