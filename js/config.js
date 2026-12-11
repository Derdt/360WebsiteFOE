// ---------------------------------------------------------------------------
//  Campus configuration — everything you are likely to edit lives in this file.
// ---------------------------------------------------------------------------

// Folder (relative to campus.html) that holds your VR pages:
// engineering.html, monument.html, ...  Change it if your folder has another name.
export const VR_DIR = 'pages/';

// The layout was traced from the Google Maps screenshot (676 x 500 px).
// A building is described in screenshot pixels: x, y = top-left corner, w, h = size.
export const MAP_SCALE = 20;                 // screenshot pixels per 3D unit
export const MAP_CENTER = { x: 290, y: 200 }; // screenshot pixel that becomes the 3D origin

export const CAMPUS = { x0: -24, x1: 16, z0: -14, z1: 17.5 };       // flat campus ground (3D units)
export const ROAD_RIGHT = { from: [780, -300], to: [780, 900], width: 2.6 }; // main road on the right (angled, as in the aerial photo)
export const ROAD_BOTTOM = {y: 690, width: 1.8 };                  // road along the bottom
export const LAKE = { x: -21, z: 25, rx: 12, rz: 9, waterY: -0.85 };

// Effects shown when the page opens (visitors can still switch them with the buttons on screen).
//   night / fireworks / weather : true = on, false = off   (weather = what falls with the ground theme: snow, petals, leaves, dust)
//   theme    : ground when the page opens: 'grass' | 'spring' | 'summer' | 'autumn' | 'winter' | 'desert'
//              (visitors change it with the hamburger button; add your own themes at the top of world.js)
//   timeMode : 'real' = the sun and brightness follow the visitor's real clock automatically (default for new visitors)
//              'classic' = the Day / Night button only.  A visitor who picks a mode in the clock panel keeps their choice.
//   ui       : show the on-screen buttons
//   uiCorner : 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right'
//   remember : keep the visitor's last choice in the browser (set false to always start from these values)
export const EFFECTS = { night: true, fireworks: true, weather: false, theme: 'winter', timeMode: 'real', ui: true, uiCorner: 'bottom-left', remember: true };

// Real-world GPS -> position on this map  (the "My location" button, bottom-right of the page).
//   refs : known real points. Each is a GPS position plus the spot on the map where it is:
//            model: 'File.glb'  = the centre of that building's model (first match in BUILDINGS)
//            or give map pixels directly:  x: 123, y: 456
//          1 ref   -> the position is exact at that point; the size and direction come from the two estimates below
//          2+ refs -> size and direction are worked out from the points themselves (more points = more accurate)
//   Get a point's GPS in Google Maps: press and hold on the spot, then copy the two numbers shown.
//   Try it without walking: open  campus.html?gpstest  and click on the map to place yourself.
export const GPS = {
  enabled: true,
  refs: [
    { lat: 17.939896024230634, lng: 102.62491889372168, x: -100, y: 65 },   // map pixels = the middle of the Road building (x -130 + 60/2, y 50 + 30/2)
    // { lat: 0, lng: 0, model: 'EN.glb' },          // <- add a 2nd point here to make positions accurate
  ],
  metersPerPixel: 0.5,   // only used while there is ONE ref: real metres per map pixel (an estimate!)
  rotationDeg: 0,        // only used while there is ONE ref: 0 = north is up on the map
  defaultName: 'You'     // name on the marker (visitors are asked for their own name)
};



// ---------------------------------------------------------------------------
// Things the admin can place on the map (menu button -> Admin -> Build mode).  One entry per KIND.
//   label / icon : the button in Build mode
//   file         : this kind's data file next to this one (the page writes it: Build mode -> Download).
//                  It does not have to exist yet.
//   scale        : starting size when placing  (a type can have its own `scale`)
//   snap         : grid size in map pixels while placing
//   types        : the choices for this kind, one model each.  id = a short name that is saved in the data file
//                  (don't rename it later), name = shown on the button, model = file inside /models.
//                  With more than one type, Build mode shows a button for each.
//   w, h         : (road) footprint in map pixels, also used to keep scenery trees off it
//   center       : true = the model is centred on the clicked spot (roads); trees usually stand on their trunk
//   clearance    : how far (map pixels) the random scenery trees keep away from each item
//
// To add a NEW kind (rocks, lamps, benches ...): copy one entry, give it a new name, label, file and models.
// To add another TYPE of tree: add one line to `types` of `tree`.
// ---------------------------------------------------------------------------
// Pictures for ground paint.  file = path from the page (campus.html);  repeat = how many times the picture is tiled across
// one shape (1 = the whole picture fits the shape, so it grows / shrinks with it; 3 = a 3x3 pattern);  color = shown if the picture is missing.
const PAINT_TEXTURES = [
  { id: 'grass',    name: 'Grass',    file: 'textures/grass.jpg',    repeat: 1, color: 0x6aa84f },
  { id: 'concrete', name: 'Concrete', file: 'textures/images.jpeg', repeat: 1, color: 0xb0aca4 },
  { id: 'stone',  name: 'Stone',  file: 'textures/images1.jpeg',  repeat: 1, color: 0x9a9a96 },
  // { id: 'sand', name: 'Sand', file: 'textures/sand.jpg', repeat: 1, color: 0xd9c38b },
];
const PAINT_SHAPES = [
  { id: 'rect', icon: '▭' }, { id: 'circle', icon: '◯' }, { id: 'triangle', icon: '△' }
];

export const PLACEABLES = {
  road: {
    label: 'Road', icon: '🛣', file: 'roads-data.js', snap: 10, scale: 0.1, center: true, w: 78, h: 38, stretch: true,
    types: [{ id: 'road', name: 'Road', model: 'block1.glb' }]
  },
  tree: {
    label: 'Tree', icon: '🌳', file: 'trees-data.js', snap: 5, scale: 0.25, clearance: 15,
    types: [
      { id: 'tree1', name: 'Tree 1', model: 'trees/Tree1.glb' },
      { id: 'tree2', name: 'Tree 2', model: 'trees/Tree2.glb' },
      { id: 'tonmai1', name: 'Tonmai 1', model: 'trees/ton-mai1.glb', scale: 1 },
      { id: 'tonmai2', name: 'Tonmai 2', model: 'trees/ton-mai2.glb', scale: 1 }
      // { id: 'pine', name: 'Pine', model: 'trees/Pine.glb', scale: 0.4 },
    ]
  },
  bush: {
    label: 'Bush', icon: '🌿', file: 'bush-data.js', snap: 5, scale: 0.5, clearance: 15,
    types: [{ id: 'bush1', name: 'Bush 1', model: 'bush/bush.glb' }]
  },

  // Hedge: a green block you place by tapping its START and then its END (it stretches between the two).
  // model = a 4-unit-long block; w = how long (map px) one piece is at the starting `scale` (4 x 0.5 x 20 = 40).
  hedge: {
    label: 'Hedge', icon: '🟩', file: 'hedge-data.js', snap: 5, scale: 0.5, stretch: true, w: 40, h: 12,
    types: [{ id: 'hedge1', name: 'Hedge 1', model: 'bush/hedge.glb' }]
  },

  // Fence: wrought-iron panels. Tap where it STARTS, then tap where it ENDS: it fills the way with WHOLE panels
  // (the end moves to the nearest full panel, nothing is cut or stretched).
  //   pieceLen = distance (model units) between two panels;  w = that distance in map px at the starting scale (1.9 x 0.25 x 20 = 9.5)
  fence: {
    label: 'Fence', icon: '🚧', file: 'fence-data.js', snap: 5, scale: 0.25, tile: true, pieceLen: 1.9, w: 9.5, h: 3,
    types: [{ id: 'fence1', name: 'Iron fence', model: 'Fences/fence.glb' }]
  },

  light: {
    label: 'Light', icon: '💡', file: 'lights-data.js', snap: 5, scale: 0.5, clearance: 15,
    types: [
      { id: 'light1', name: 'Light 1', model: 'lights/Light.glb', light: { x: 2.61, y: 5.75, z: 0, color: 0xffd9a0, intensity: 12, distance: 12, size: 0.3 } },
      { id: 'light2', name: 'Light 2', model: 'lights/Light2.glb', light: { x: 2.61, y: 5.75, z: 0, color: 0xffd9a0, intensity: 12, distance: 12, size: 0.3 } },
    ]
  },
  // The buildings listed in BUILDINGS below: in Build mode you can move, turn, resize and raise / sink them.
  // Only what you change is saved (buildings-data.js); the BUILDINGS list itself stays as it is.
  building: { label: 'Building', icon: '🏢', file: 'buildings-data.js', adjust: true, snap: 5 },
  // Ground paint: shapes filled with a picture, laid flat on the ground (for spots the ground theme can't colour).
  // To add a picture: put it in textures/ and add ONE line to PAINT_TEXTURES.  To add a shape: add it to PAINT_SHAPES.
  paint: {
    label: 'Paint', icon: '🎨', file: 'paint-data.js', snap: 5, decal: true, w: 60, h: 60,
    types: PAINT_TEXTURES.flatMap((tx) => PAINT_SHAPES.map((sh) => ({
      id: tx.id + '-' + sh.id, name: tx.name + ' ' + sh.icon, shape: sh.id, texture: tx.file, repeat: tx.repeat, color: tx.color
    })))
  }
};

// ---------------------------------------------------------------------------
// Admin accounts (menu button -> Admin).  hash = SHA-256 of  "name:password".
// To make a hash, open the page, press F12, paste this in the Console (change NAME and PASSWORD):
//   crypto.subtle.digest('SHA-256', new TextEncoder().encode('NAME:PASSWORD')).then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')))
// The starting account is   admin / nuol-admin   -> CHANGE IT before you publish.
// NOTE: this only unlocks the editor in the visitor's own browser. Nobody can change the real site
// from there: the site only changes when YOU upload a new roads-data.js.
// ---------------------------------------------------------------------------
export const ADMIN = {
  users: [
    { name: 'admin', hash: '01119a034b26a01dd7d19ac015bc1cc22a2dfe1efbaf2cdce597345ba185dd76' }
  ]
};

// Buildings.  Only entries with an `id` are clickable places (pin + button + info panel).
//   f      = number of floors
//   flat   = flat roof (otherwise a pitched roof)
//   vrPage = file inside VR_DIR opened by "Enter VR"; use null while a page is not ready
//   pinHeight = height of THIS building's pin icon above its roof (3D units, one floor is about 0.6):
//               0 = default,  3 = higher,  -0.5 = lower.  Only buildings with an `id` have a pin.
export const BUILDINGS = [
  {

    description: 'Faculty of Engineering, National University of Laos.',
    vrPage: 'engineering.html',

    model: 'Agriculture_building.glb',

    // ปรับโมเดลได้จากตรงนี้
    modelScale: 0.2,
    modelRotation: Math.PI / -2,
    modelYOffset: 0,

    // ตำแหน่งบนแผนที่เดิม
    x: 345,
    y: 120,
    w: 54,
    h: 40,

    f: 3,
    roof: '#c23a2b',
    wall: 0xf8edd2
  },

  { 
    id: 'dean', 
    name: "Electronic", 
    short: "EN",
    icon: 'cap',
    pinHeight: 0,        // pin icon height: + higher, - lower

    description: 'Dept of Electronic and Telecommunications (EN) building.',
    vrPage: 'EN_Building.html',

    model: 'EN.glb',

    // ปรับโมเดลได้จากตรงนี้
    modelScale: 0.15,
    modelRotation: Math.PI / -1,
    modelYOffset: 0,

    x: 480, 
    y: 370, 
    w: 80, 
    h: 42,

    f: 2, 
    roof: '#b83a2e'
  },

  { 
    id: 'telecom-annex', 
    name: "Electronic and Telecommunications", 
    short: "EN Annex",
    icon: 'cap',
    pinHeight: 0,        // pin icon height: + higher, - lower

    description: 'Dept of Electronic and Telecommunications (EN) building.',
    vrPage: null,

    model: 'Electronic.glb',

    // ปรับโมเดลได้จากตรงนี้
    modelScale: 0.15,
    modelRotation: Math.PI / -1,
    modelYOffset: 0,

    x: 480, 
    y: 500, 
    w: 80, 
    h: 42,

    f: 2, 
    roof: '#b83a2e'
  },
  
  {

    description: 'Not yet matched to a real building — shown as a placeholder block until confirmed.',
    vrPage: null,
    placeholder: true,

    model: 'R7.glb',

    modelScale: 0.20,
    modelRotation: Math.PI / 2,
    modelYOffset: 0,

    x: 90, y: -620, w: 60, h: 30, f: 1, flat: true,
    roof: 0xbfe3f5, wall: 0xbfe3f5
  },

  {

    description: 'Not yet matched to a real building — shown as a placeholder block until confirmed.',
    vrPage: null,
    placeholder: true,

    model: 'R1andR2_buiding.glb',

    modelScale: 0.15,
    modelRotation: 0,
    modelYOffset: 0,

    x: 450, y: -680, w: 60, h: 30, f: 1, flat: true,
    roof: 0xbfe3f5, wall: 0xbfe3f5
  },
  
  { 
    id:'samosone',
    name: 'Academie building',
    short: 'Academie',
    icon: 'star',
    pinHeight: 0,        // pin icon height: + higher, - lower

    description: 'Academie building — position/model not yet confirmed, shown as a placeholder block.',
    vrPage: null,
    placeholder: true,

    model: 'SAMOSONE_Building.glb',

    modelScale: 0.20,
    modelRotation: 0,
    modelYOffset: 0,

    x: 270, y: -700, w: 60, h: 30, f: 1, flat: true,
    roof: 0xbfe3f5, wall: 0xbfe3f5
  },

  {
    id: 'jica',
    name: 'CEIT',
    short: 'CEIT',
    icon: 'desk',
    pinHeight: 0,        // pin icon height: + higher, - lower

    description: 'CEIT building on campus.',
    vrPage: 'CEIT_Building.html',

    model: 'CEIT_BUILDING.glb',

    modelScale: 0.15,
    modelRotation: 0,
    modelYOffset: 0,

    x: 490, y: 260, w: 76, h: 34, f: 2, flat: true,
    roof: 0x8d939a,
    wall: 0xd8d5cd
  },

  { 
    name: 'Dormitory building',
    short: 'Dormitory',
    icon: 'home',

    description: 'Dormitory building.',
    vrPage: null,
    
    model: 'Dormitory_1.glb',
    
    modelScale: 0.18,
    modelRotation: Math.PI / -1,
    modelYOffset: 0,

    x: 560, y: 175, w: 84, h: 56, f: 2,
    roof: '#b73c2d'
  },

  { 
    id:'Parking',
    name: 'Parking road',
    short: 'Parking',
    icon: 'book',
    pinHeight: 0,        // pin icon height: + higher, - lower

    model: 'Parking.glb',

    modelScale: 0.13,
    modelRotation: Math.PI / -2,
    modelYOffset: 0,

    description: 'All Sports buildings.',
    vrPage: null,

    x: 560, y: 105, w: 60, h: 30, f: 1,
    roof: '#b95a3a'
  },

  { 
    id:'Football',
    name: 'Field of football',
    short: 'Football',
    icon: 'book',
    pinHeight: 0,        // pin icon height: + higher, - lower

    model: 'Football.glb',

    modelScale: 0.22,
    modelRotation: Math.PI / -2,
    modelYOffset: 0,

    description: 'All Sports buildings.',
    vrPage: null,

    x: 500, y: -60, w: 60, h: 30, f: 1,
    roof: '#b95a3a'
  },

  { 
    id:'Basketball',
    name: 'Field of basketball',
    short: 'Basketball',
    icon: 'book',
    pinHeight: 0,        // pin icon height: + higher, - lower

    model: 'Basketball.glb',

    modelScale: 0.20,
    modelRotation: Math.PI / -2,
    modelYOffset: -0.2,

    description: 'All Sports buildings.',
    vrPage: null,

    x: 200, y: 0, w: 60, h: 30, f: 1,
    roof: '#b95a3a'
  },

  { 
    id:'library',
    name: 'Electronics Library',
    short: 'Library',
    icon: 'book',
    pinHeight: 0,        // pin icon height: + higher, - lower

    description: 'Electronics Library building — position/model not yet confirmed, shown as a placeholder block.',
    vrPage: 'Centrual_Library.html',
    placeholder: true,

    model: 'library_faifa_building.glb',

    modelScale: 0.20,
    modelRotation: Math.PI / -2,
    modelYOffset: 0,

    x: 190, y: -400, w: 60, h: 30, f: 1, flat: true,
    roof: 0xbfe3f5, wall: 0xbfe3f5
  },

  { 
    id:'Center_engineering',
    name: 'Center for Engineering',
    short: 'Engineering',
    icon: 'book',
    pinHeight: -4.5,        // pin icon height: + higher, - lower

    description: 'Center for Engineering building — position/model not yet confirmed, shown as a placeholder block.',
    vrPage: 'TheCircleOne.html',
    placeholder: true,

    model: 'Center_engineering.glb',

    modelScale: 0.02,
    modelRotation: Math.PI / 8,
    modelYOffset: 0,

    x: -150, y: -135, w: 60, h: 30, f: 1, flat: true,
    roof: 0xbfe3f5, wall: 0xbfe3f5
  },

  { 
    id:'Faculty_building',
    name: 'Faculty Building',
    short: 'Faculty',
    icon: 'book',
    pinHeight: 0,        // pin icon height: + higher, - lower

    description: 'Faculty Building — position/model not yet confirmed, shown as a placeholder block.',
    vrPage: 'KanaBorDee.html',
    placeholder: true,

    model: 'Facuty_building.glb',

    modelScale: 0.30,
    modelRotation: Math.PI / 2,
    modelYOffset: 0,

    x: -450, y: -110, w: 60, h: 30, f: 1, flat: true,
    roof: 0xbfe3f5, wall: 0xbfe3f5
  },
  
  { 

    model: 'Chemical_update.glb',

    modelScale: 0.15,
    modelRotation: Math.PI / 2,
    modelYOffset: 0,

    description: 'Chemical building.',
    vrPage: null,

    x: 0, y: 120, w: 60, h: 30, f: 1,
    roof: '#b95a3a'
  },

  {

    model: 'logistics.glb',

    modelScale: 0.18,
    modelRotation: 0,
    modelYOffset: 0,

    description: 'Logistics building.',
    vrPage: null,

    x: -120, y: 320, w: 60, h: 30, f: 1,
    roof: '#b95a3a'
  },

  

  { 

    model: 'Road_Building.glb',

    modelScale: 0.22,
    modelRotation:Math.PI / -2,
    modelYOffset: 0,

    description: 'Road building.',
    vrPage: null,

    x: -130, y: 50, w: 60, h: 30, f: 1,
    roof: '#b95a3a'
  },

  

  {

    modelScale: 0.21,
    modelRotation: 0,
    modelYOffset: 0,

    model: 'ASIVA2_building.glb',

    x: 298, y: 250, w: 78, h: 38, f: 2, flat: true,

    roof: 0xa9aeb4,
    wall: 0xdcd9d0
  },

  {

    modelScale: 0.12,
    modelRotation: 0,
    modelYOffset: 0,

    model: 'Asiva1_UD.glb',

    x: 298, y: 430, w: 78, h: 38, f: 2, flat: true,

    roof: 0xa9aeb4,
    wall: 0xdcd9d0
  },

  { 
    id: 'mech-lab',
    name: 'Mechanical Engineering LAB',
    short: 'Mech Lab',
    icon: 'cap',
    pinHeight: 0,        // pin icon height: + higher, - lower

    description: 'Mechanical Engineering laboratory building.',
    vrPage: null,

    modelScale: 0.25,
    modelRotation: Math.PI / 2,
    modelYOffset: 0,

    model: 'Laboratory_Blocks.glb',

    x: 560, y: -350, w: 78, h: 38, f: 2, flat: true,

    roof: 0xa9aeb4,
    wall: 0xdcd9d0
  },

  {

    description: 'Identity not fully confirmed — named after its model file.',
    vrPage: null,

    modelScale: 0.21,
    modelRotation: Math.PI / 1,
    modelYOffset: 0,

    model: 'Sathabun_phutthana_asiva.glb',

    x: 130, y: 200, w: 78, h: 38, f: 2, flat: true,

    roof: 0xa9aeb4,
    wall: 0xdcd9d0
  },

  { 

    description: 'Identity not fully confirmed — named after its model file.',
    vrPage: null,

    modelScale: 1.5,
    modelRotation: Math.PI / 1,
    modelYOffset: 0,

    model: 'Untitled.glb',

    x: -400, y: 100, w: 150, h: 38, f: 2, flat: true,

  },

  {

    description: 'Identity not fully confirmed — named after its model file.',
    vrPage: null,

    modelScale: 1.5,
    modelRotation: Math.PI / 1,
    modelYOffset: 0,

    model: 'Untitled.glb',

    x: -560, y: 135, w: 78, h: 38, f: 2, flat: true,

    roof: 0xa9aeb4,
    wall: 0xdcd9d0
  },

  {

    description: 'Identity not fully confirmed — named after its model file.',
    vrPage: null,

    modelScale: 1.5,
    modelRotation: Math.PI / 1,
    modelYOffset: 0,

    model: 'Untitled.glb',

    x: 100, y: 460, w: 78, h: 38, f: 2, flat: true,

    roof: 0xa9aeb4,
    wall: 0xdcd9d0
  },

  { 

    description: 'Identity not fully confirmed — named after its model file.',
    vrPage: null,

    modelScale: 1.5,
    modelRotation: Math.PI / 1,
    modelYOffset: 0,

    model: 'Untitled.glb',

    x: -460, y: 300, w: 78, h: 38, f: 2, flat: true,

    roof: 0xa9aeb4,
    wall: 0xdcd9d0
  },

  {

    description: 'Identity not fully confirmed — named after its model file.',
    vrPage: null,

    modelScale: 3,
    modelRotation: Math.PI / 1,
    modelYOffset: 0,

    model: 'Untitled.glb',

    x: -400, y: -450, w: 78, h: 38, f: 2, flat: true,

    roof: 0xa9aeb4,
    wall: 0xdcd9d0
  },


  // (inner campus road pieces are no longer listed here: see ROADS below and js/roads-data.js)

  // Decorative buildings (no id = not clickable)
  // { x: 156, y: 205, w: 38, h: 34, f: 2, flat: true, roof: 0xd9d4c8, wall: 0xf4f1ea },
  // { x: 98,  y: 154, w: 58, h: 32, f: 2, roof: '#c8442f' },
  // { x: 22,  y: 252, w: 62, h: 95, f: 2, roof: '#b53a2c' },
  // { x: 108, y: 332, w: 46, h: 64, f: 1, roof: '#c0402f' },
  // { x: 230, y: 228, w: 66, h: 32, f: 2, roof: '#c2412e' },
  // { x: 342, y: 222, w: 62, h: 44, f: 2, roof: '#c0402f' },
  // { x: 420, y: 214, w: 78, h: 76, f: 3, roof: '#d4562b' },
  // { x: 346, y: 292, w: 48, h: 44, f: 2, roof: '#e0703a' },
  // { x: 456, y: 304, w: 42, h: 78, f: 2, roof: '#c2412e' },
  // { x: 346, y: 352, w: 40, h: 56, f: 1, roof: '#b83a2e' },
  // { x: 500, y: 148, w: 124, h: 54, f: 3, roof: '#3f78a6', wall: 0xe9e4d8 },
  // { x: 520, y: 302, w: 80, h: 60, f: 2, flat: true, roof: 0x8d939a, wall: 0xd8d5cd },
  // { x: 520, y: 392, w: 76, h: 34, f: 1, flat: true, roof: 0x8d939a, wall: 0xd8d5cd },
  // { x: 535, y: 0,   w: 60, h: 24, f: 1, flat: true, roof: 0xa9aeb4, wall: 0xdcd9d0 },
  // { x: 14,  y: 88,  w: 86, h: 30, f: 1, roof: '#a94a3a' },
  // { x: 14,  y: 124, w: 80, h: 26, f: 1, roof: '#c0402f' },
  // { x: 104, y: 2,   w: 40, h: 24, f: 1, flat: true, roof: 0xa9aeb4, wall: 0xdcd9d0 },
  // { x: 208, y: 162, w: 90, h: 32, f: 2, roof: '#a3452f' },
  // { x: 350, y: 186, w: 76, h: 26, f: 2, roof: '#8e3a2a' },
  // { x: 0,   y: 196, w: 80, h: 44, f: 2, roof: '#8a3b2b' },
  // { x: 18,  y: 356, w: 54, h: 40, f: 1, roof: '#b83a2e' },
  // { x: 28,  y: 408, w: 52, h: 36, f: 1, roof: '#4c7a4a' }
];

// The monument stands on the courtyard circle (position in screenshot pixels).
export const MONUMENT = {
  id: 'monument', name: 'Monument', short: 'Monument', icon: 'star',
  description: 'The campus monument.',
  vrPage: 'monument.html',
  x: 270, y: 110
};