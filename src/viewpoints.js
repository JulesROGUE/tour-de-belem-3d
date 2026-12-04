// Points de vue nommés, proches des angles des photos de référence (Wikimedia Commons).
// Ouverts par location.hash (#facade, #plage, #aerien, #detail), par les boutons ou les touches 1 à 4.
export const VIEWPOINTS = [
  {
    id: 'facade',
    key: '1',
    label: 'Depuis le Tage',
    short: 'Tage',
    icon: 'sailing',
    // Comme « Torre de belem vista do tejo.jpg » : face sud, loggia, proue du bastion.
    position: [0, 5.2, 84],
    target: [0, 15.4, 4],
  },
  {
    id: 'plage',
    key: '2',
    label: 'Depuis la plage',
    short: 'Plage',
    icon: 'beach_access',
    // Comme « Torre Belém April 2009-4a.jpg » : faces est et nord, passerelle, flanc est du bastion.
    position: [50, 6.2, -48],
    target: [0, 14, 3],
  },
  {
    id: 'aerien',
    key: '3',
    label: 'Vue aérienne',
    short: 'Aérien',
    icon: 'flight',
    // Vue plongeante du sud-ouest : plan du bastion, claustrim, terrasses.
    position: [-60, 52, 66],
    target: [0, 7, 8],
  },
  {
    id: 'detail',
    key: '4',
    label: 'Loggia et guérites',
    short: 'Loggia',
    icon: 'zoom_in',
    // Comme le gros plan de la loggia : sept arcs, blason, sphères armillaires, guérites de la tour haute.
    position: [17, 21, 38],
    target: [0, 21.2, 3],
  },
];

export const DEFAULT_VIEW = 'facade';

export function getViewpoint(id) {
  return VIEWPOINTS.find((v) => v.id === id) ?? VIEWPOINTS[0];
}

export function viewFromHash() {
  const id = decodeURIComponent((location.hash || '').replace(/^#/, ''));
  return VIEWPOINTS.some((v) => v.id === id) ? id : DEFAULT_VIEW;
}
