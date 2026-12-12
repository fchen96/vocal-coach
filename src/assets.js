export const stages = [
  {folder: 'lvl1_beginner', name: 'Lagon Bubble', icon: 'lvl1_lagon', theme: 'lagon', focus: 'Appuis, souffle et premières mélodies'},
  {folder: 'lvl2_intermediate', name: 'Pop Star', icon: 'lvl2_pop', theme: 'pop', focus: 'Coordination, résonance et passage'},
  {folder: 'lvl3_expert', name: 'Diva Ocean', icon: 'lvl3_diva', theme: 'diva', focus: 'Voix mixte, nuances et interprétation'}
];

export function mascot(index, pose = 'idle') {
  const filename = index === 0 ? `melody_lvl1_${pose}.svg` : `melodie_lvl${index + 1}_${pose}.webp`;
  return new URL(`../assets/mascot/${stages[index].folder}/${filename}`, import.meta.url).href;
}

export function portrait(index) {
  const filename = index === 0 ? 'melody-lagon-avatar.svg' : `melodie_${stages[index].icon}.webp`;
  return new URL(`../assets/icons/${filename}`, import.meta.url).href;
}

export function illustration(level, pose = 'idle') {
  return `<div class="art art--${stages[level].theme}" data-pose="${pose}">
    <div class="art-motion"><div class="art-frames">
      <img class="art-frame" src="${mascot(level, pose)}" data-frame="${pose}" data-visible alt="" width="640" height="640">
    </div></div></div>`;
}
