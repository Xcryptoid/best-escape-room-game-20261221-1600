// The Last Lamp at Gullrock — every constant the room, locks and clues agree on.
// One storm-locked lighthouse lamp room, three door locks, and the clues that open them:
// the tide painting counts out the keypad code, the stopped clock sets the dial safe,
// and the padlocked cabinet holds the crank that winds the door chain away.

export const VIEW = { width: 1280, height: 800 };
export const TITLE = 'The Last Lamp at Gullrock';
export const KEYPAD_CODE = '4179'; // 4 gulls, 1 boat, 7 stars, 9 waves in the tide painting
export const DIAL_CODE = [8, 2, 5]; // the wall clock stopped at 8:25

export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'Small, warm from the coat pocket. Fits a padlock.' },
  crank: { name: 'Winch Crank', blurb: 'A heavy iron crank with a wooden grip.' },
  'log-page': { name: 'Torn Log Page', blurb: '"Count the painting. Trust the stopped clock."' },
  'iron-key': { name: 'Iron Door Key', blurb: 'Long, cold, and unmistakably for the big door.' },
};
export const ITEM_ORDER = ['brass-key', 'crank', 'log-page', 'iron-key'];

// Clickable rectangles in canvas space, in the order the input layer tests them.
// Labels are drawn as small pills so every lock and clue reads at a glance.
export const HOTSPOTS = [
  { id: 'painting', x: 468, y: 118, w: 252, h: 168, label: 'TIDE PAINTING · CLUE' },
  { id: 'clock', x: 764, y: 112, w: 104, h: 132, label: 'STOPPED CLOCK' },
  { id: 'window', x: 52, y: 104, w: 196, h: 268, label: 'STORM WINDOW' },
  { id: 'coat', x: 272, y: 196, w: 92, h: 196, label: 'KEEPER’S COAT' },
  { id: 'cabinet', x: 58, y: 452, w: 214, h: 196, label: 'PADLOCKED CABINET' },
  { id: 'lens', x: 404, y: 318, w: 300, h: 262, label: 'GREAT LENS' },
  { id: 'safe', x: 728, y: 486, w: 176, h: 162, label: 'DIAL SAFE' },
  { id: 'desk', x: 728, y: 352, w: 188, h: 118, label: 'LOGBOOK DESK' },
  { id: 'keypad', x: 938, y: 286, w: 76, h: 118, label: 'KEYPAD LOCK' },
  { id: 'winch', x: 926, y: 452, w: 92, h: 128, label: 'CHAIN WINCH' },
  { id: 'door', x: 1028, y: 128, w: 204, h: 520, label: 'IRON DOOR · 3 LOCKS' },
  { id: 'rug', x: 330, y: 606, w: 330, h: 58, label: 'WORN RUG' },
];

export const HINTS = [
  'Search the keeper’s coat and lift the worn rug. Keepers hide small things close.',
  'The brass key opens the padlocked cabinet. Take what is inside.',
  'Fit the crank to the chain winch beside the door, then turn it.',
  'Count what the tide painting shows, left to right: gulls, boat, stars, waves.',
  'The dial safe wants the time the wall clock stopped at, digit by digit.',
  'With chain, keypad and iron key all dealt with, the iron door itself will open.',
];

export const PALETTE = {
  ink: '#101820', brass: '#d9a441', brassLight: '#f2c96b', cream: '#f4e8cf',
  teal: '#1d4e4a', sea: '#14384f', rust: '#a8502f', paper: '#e8d9b0',
};
