export const zIndex = {
  background: 0,
  paper: 1,
  photo: 2,
  overlays: 3,
  ui: 10,
};

export const spacing = (units = 1) => units * 8;

export const fonts = {
  body: 'System',
  handwritingMessy: 'Sacramento-Regular', // replace with loaded font if available
  handwritingNeat: 'Caveat-Regular',
  cursive: 'DancingScript-Regular',
  typewriter: 'SpecialElite-Regular',
};

export const colors = {
  ink: {
    black: '#1B1B1B',
    blue: '#1E40AF',
    red: '#B91C1C',
    gold: '#B8860B',
    silver: '#C0C0C0',
  },
  paper: {
    creamy: '#F7F3E8',
    kraft: '#D1BFA3',
    notebook: '#FAF8F5',
  },
};