// ---------------------------------------------------------------------------
//  Language switcher data + helpers.  Goes next to config.js  ->  js/i18n.js
//
//  * To change a word, edit it in STR below.
//  * To add a language: add it to LANGS, then add a block with the same keys to STR
//    (a missing key falls back to English, so a half-finished language still works).
//  * Building names: edit them in PLACES (keyed by the building `id` from config.js, or by its
//    English name when it has no id). A building that is not listed keeps its English name.
// ---------------------------------------------------------------------------
const LS_KEY = 'campus-lang';

export const LANGS = [
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'th', label: 'ไทย', short: 'TH' },
  { id: 'lo', label: 'ລາວ', short: 'LO' }
];

const STR = {
  en: {
    title: 'Campus — Faculty of Engineering, NUOL',
    hint: 'Drag to look around, scroll or pinch to zoom, tap a pin',
    overview: 'Overview',
    viewModel: 'View model', backOverview: 'Back to overview',
    panorama: 'Panorama', panoSoon: 'Panorama (coming soon)',
    menu: 'Menu', ground: 'Ground', language: 'Language',
    night: '🌙 Night', day: '☀️ Day', fireworks: '🎆 Fireworks',
    myLocation: '📍 My location', stop: '📍 Stop',
    you: 'You', askName: 'Your name on the map?',
    finding: 'Finding your position…',
    outside: 'You are outside the campus map ({d} from it).',
    err1: 'Location permission was denied. Allow it in the browser settings to use this.',
    err2: 'Your position is not available right now.',
    err3: 'Getting your position took too long. Try again outdoors.',
    errX: 'Could not get your position.',
    noGeo: 'This browser cannot read your location.',
    needHttps: 'Location only works on a secure (https) page.',
    admin: 'Admin', adminLogin: 'Admin login', adminName: 'Username', adminPass: 'Password', adminLogIn: 'Log in', adminLogOut: 'Log out',
    adminBad: 'Wrong username or password.', adminNeedHttps: 'Login needs a secure (https) page or localhost.', adminBuild: 'Build mode',
    bToolPlace: 'Place', bToolSelect: 'Select', bToolDelete: 'Delete', bRotL: 'Turn left (Shift+R)', bRotR: 'Turn right (R)', bSmaller: 'Smaller', bBigger: 'Bigger',
    bGrid: 'Grid', bUndo: 'Undo', bDownload: 'Download', bKindRoad: 'Road', bKindTree: 'Tree', bKindBush: 'Bush', 'kind.road': 'Road', 'kind.tree': 'Tree', 'kind.bush': 'Bush', 'kind.paint': 'Paint', 'kind.building': 'Building', bRaise: 'Raise', bLower: 'Lower', bLength: 'Length', bAdjustOnly: 'Buildings are not added here: tap one to move, turn, resize or raise it', bHintDraw: 'Tap where it starts, then tap where it ends (or press and drag)', bHintEnd: 'Now tap where it ends (Esc = cancel)', 'kind.hedge': 'Hedge', 'kind.fence': 'Fence', loading: 'Loading', loadReady: 'Ready', loadMissing: '{n} file(s) could not be loaded', clock: 'Time', realTime: 'Follow the real time', timeNote: 'The sun and the brightness follow the hour. Move the slider to try another time.', bHintReset: 'Tap a building to put it back as it was', bKeys: 'wheel = turn · Shift+wheel = up/down · Ctrl+wheel = zoom · middle button = turn', bWidth: 'Width', bHeight: 'Height', bReset: 'Reset',
    bResetAsk: 'Go back to the saved file {f}? Changes that are not downloaded will be lost.',
    bDraft: 'Restored your unsaved draft.',
    bHintPlace: 'Tap the ground to place it', bHintSelect: 'Tap an item to edit it', bHintDelete: 'Tap an item to delete it',
    bCount: '{n} items', bUnsaved: 'not on the site yet: download and upload {f}', bSaved: 'same as the site',
    'theme.grass': 'Green grass', 'theme.spring': 'Spring', 'theme.summer': 'Summer (dry)',
    'theme.rain': 'Rainy season', 'theme.autumn': 'Autumn', 'theme.winter': 'Winter (snow)', 'theme.desert': 'Desert',
    'wx.spring': '🌸 Petals', 'wx.rain': '🌧️ Rain', 'wx.autumn': '🍂 Leaves', 'wx.winter': '❄️ Snow', 'wx.desert': '🌬️ Dust'
  },
  th: {
    title: 'แผนที่คณะ — คณะวิศวกรรมศาสตร์ NUOL',
    hint: 'ลากเพื่อมองรอบ เลื่อนเมาส์หรือบีบนิ้วเพื่อซูม แตะที่หมุด',
    overview: 'ภาพรวม',
    viewModel: 'ดูโมเดล', backOverview: 'กลับไปภาพรวม',
    panorama: 'พาโนรามา', panoSoon: 'พาโนรามา (เร็วๆ นี้)',
    menu: 'เมนู', ground: 'พื้น', language: 'ภาษา',
    night: '🌙 กลางคืน', day: '☀️ กลางวัน', fireworks: '🎆 พลุ',
    myLocation: '📍 ตำแหน่งของฉัน', stop: '📍 หยุด',
    you: 'คุณ', askName: 'ชื่อของคุณบนแผนที่?',
    finding: 'กำลังหาตำแหน่งของคุณ…',
    outside: 'คุณอยู่นอกแผนที่คณะ (ห่าง {d})',
    err1: 'ไม่ได้รับอนุญาตให้ใช้ตำแหน่ง กรุณาเปิดสิทธิ์ในการตั้งค่าเบราว์เซอร์',
    err2: 'ตอนนี้ยังหาตำแหน่งของคุณไม่ได้',
    err3: 'หาตำแหน่งนานเกินไป ลองใหม่อีกครั้งในที่โล่ง',
    errX: 'ไม่สามารถหาตำแหน่งของคุณได้',
    noGeo: 'เบราว์เซอร์นี้อ่านตำแหน่งไม่ได้',
    needHttps: 'ตำแหน่งใช้ได้เฉพาะบนหน้าเว็บ https เท่านั้น',
    admin: 'แอดมิน', adminLogin: 'เข้าสู่ระบบแอดมิน', adminName: 'ชื่อผู้ใช้', adminPass: 'รหัสผ่าน', adminLogIn: 'เข้าสู่ระบบ', adminLogOut: 'ออกจากระบบ',
    adminBad: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', adminNeedHttps: 'ต้องเปิดผ่านหน้าเว็บ https หรือ localhost จึงจะล็อกอินได้', adminBuild: 'โหมดสร้าง',
    bToolPlace: 'วาง', bToolSelect: 'เลือก', bToolDelete: 'ลบ', bRotL: 'หมุนซ้าย (Shift+R)', bRotR: 'หมุนขวา (R)', bSmaller: 'เล็กลง', bBigger: 'ใหญ่ขึ้น',
    bGrid: 'กริด', bUndo: 'ย้อนกลับ', bDownload: 'ดาวน์โหลด', bKindRoad: 'ถนน', bKindTree: 'ต้นไม้', bKindBush: 'พุ่มไม้', 'kind.road': 'ถนน', 'kind.tree': 'ต้นไม้', 'kind.bush': 'พุ่มไม้', 'kind.paint': 'ระบายสีพื้น', 'kind.building': 'ตึก', bRaise: 'ยกขึ้น', bLower: 'ลดลง', bLength: 'ความยาว', bAdjustOnly: 'ที่นี่ไม่เพิ่มตึกใหม่: แตะตึกเพื่อย้าย หมุน ปรับขนาด หรือยก/ลด', bHintDraw: 'แตะจุดเริ่ม แล้วแตะจุดสิ้นสุด (หรือกดค้างแล้วลาก)', bHintEnd: 'ตอนนี้แตะจุดสิ้นสุด (Esc = ยกเลิก)', 'kind.hedge': 'พุ่มไม้แนว', 'kind.fence': 'รั้ว', loading: 'กำลังโหลด', loadReady: 'พร้อมแล้ว', loadMissing: 'โหลดไม่สำเร็จ {n} ไฟล์', clock: 'เวลา', realTime: 'ตามเวลาจริง', timeNote: 'ดวงอาทิตย์และความสว่างจะเปลี่ยนตามชั่วโมง เลื่อนแถบเพื่อลองเวลาอื่น', bHintReset: 'แตะตึกเพื่อคืนค่าเดิม', bKeys: 'ลูกกลิ้ง = หมุน · Shift+ลูกกลิ้ง = ขึ้น/ลง · Ctrl+ลูกกลิ้ง = ซูม · ปุ่มกลาง = หมุน', bWidth: 'ความกว้าง', bHeight: 'ความสูง', bReset: 'รีเซ็ต',
    bResetAsk: 'กลับไปใช้ไฟล์ {f} ที่บันทึกไว้? สิ่งที่แก้และยังไม่ได้ดาวน์โหลดจะหายไป',
    bDraft: 'กู้คืนฉบับร่างที่ยังไม่ได้บันทึกแล้ว',
    bHintPlace: 'แตะพื้นเพื่อวาง', bHintSelect: 'แตะที่ชิ้นเพื่อแก้ไข', bHintDelete: 'แตะที่ชิ้นเพื่อลบ',
    bCount: '{n} ชิ้น', bUnsaved: 'ยังไม่อยู่บนเว็บ: ดาวน์โหลดแล้วอัปโหลด {f}', bSaved: 'ตรงกับบนเว็บ',
    'theme.grass': 'หญ้าสีเขียว', 'theme.spring': 'ฤดูใบไม้ผลิ', 'theme.summer': 'ฤดูร้อน (แห้ง)',
    'theme.rain': 'ฤดูฝน', 'theme.autumn': 'ฤดูใบไม้ร่วง', 'theme.winter': 'ฤดูหนาว (หิมะ)', 'theme.desert': 'ทะเลทราย',
    'wx.spring': '🌸 กลีบดอกไม้', 'wx.rain': '🌧️ ฝน', 'wx.autumn': '🍂 ใบไม้', 'wx.winter': '❄️ หิมะ', 'wx.desert': '🌬️ ฝุ่น'
  },
  lo: {
    title: 'ແຜນທີ່ຄະນະ — ຄະນະວິສະວະກຳສາດ NUOL',
    hint: 'ລາກເພື່ອເບິ່ງອ້ອມ, ໝູນລໍ້ ຫຼື ຖ່າງນິ້ວເພື່ອຊູມ, ແຕະທີ່ໝຸດ',
    overview: 'ພາບລວມ',
    viewModel: 'ເບິ່ງໂມເດວ', backOverview: 'ກັບຄືນພາບລວມ',
    panorama: 'ພາໂນຣາມາ', panoSoon: 'ພາໂນຣາມາ (ໄວໆນີ້)',
    menu: 'ເມນູ', ground: 'ພື້ນ', language: 'ພາສາ',
    night: '🌙 ກາງຄືນ', day: '☀️ ກາງເວັນ', fireworks: '🎆 ດອກໄມ້ໄຟ',
    myLocation: '📍 ຕຳແໜ່ງຂອງຂ້ອຍ', stop: '📍 ຢຸດ',
    you: 'ເຈົ້າ', askName: 'ຊື່ຂອງທ່ານໃນແຜນທີ່?',
    finding: 'ກຳລັງຊອກຫາຕຳແໜ່ງຂອງທ່ານ…',
    outside: 'ທ່ານຢູ່ນອກແຜນທີ່ຄະນະ (ຫ່າງ {d})',
    err1: 'ບໍ່ອະນຸຍາດໃຫ້ໃຊ້ຕຳແໜ່ງ ກະລຸນາເປີດສິດໃນການຕັ້ງຄ່າຂອງບຣາວເຊີ',
    err2: 'ຕອນນີ້ຍັງບໍ່ສາມາດຫາຕຳແໜ່ງຂອງທ່ານໄດ້',
    err3: 'ຫາຕຳແໜ່ງດົນເກີນໄປ ລອງໃໝ່ອີກຄັ້ງໃນບ່ອນໂລ່ງ',
    errX: 'ບໍ່ສາມາດຫາຕຳແໜ່ງຂອງທ່ານໄດ້',
    noGeo: 'ບຣາວເຊີນີ້ບໍ່ສາມາດອ່ານຕຳແໜ່ງໄດ້',
    needHttps: 'ຕຳແໜ່ງໃຊ້ໄດ້ສະເພາະໜ້າເວັບ https ເທົ່ານັ້ນ',
    admin: 'ແອດມິນ', adminLogin: 'ເຂົ້າສູ່ລະບົບແອດມິນ', adminName: 'ຊື່ຜູ້ໃຊ້', adminPass: 'ລະຫັດຜ່ານ', adminLogIn: 'ເຂົ້າສູ່ລະບົບ', adminLogOut: 'ອອກຈາກລະບົບ',
    adminBad: 'ຊື່ຜູ້ໃຊ້ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ', adminNeedHttps: 'ຕ້ອງເປີດຜ່ານໜ້າເວັບ https ຫຼື localhost ຈຶ່ງຈະເຂົ້າສູ່ລະບົບໄດ້', adminBuild: 'ໂໝດສ້າງ',
    bToolPlace: 'ວາງ', bToolSelect: 'ເລືອກ', bToolDelete: 'ລຶບ', bRotL: 'ໝູນຊ້າຍ (Shift+R)', bRotR: 'ໝູນຂວາ (R)', bSmaller: 'ນ້ອຍລົງ', bBigger: 'ໃຫຍ່ຂຶ້ນ',
    bGrid: 'ຕາຕະລາງ', bUndo: 'ຍ້ອນກັບ', bDownload: 'ດາວໂຫຼດ', bKindRoad: 'ຖະໜົນ', bKindTree: 'ຕົ້ນໄມ້', bKindBush: 'ພຸ່ມໄມ້', 'kind.road': 'ຖະໜົນ', 'kind.tree': 'ຕົ້ນໄມ້', 'kind.bush': 'ພຸ່ມໄມ້', 'kind.paint': 'ທາສີພື້ນ', 'kind.building': 'ຕຶກ', bRaise: 'ຍົກຂຶ້ນ', bLower: 'ລົດລົງ', bLength: 'ຄວາມຍາວ', bAdjustOnly: 'ບໍ່ເພີ່ມຕຶກໃໝ່ຢູ່ນີ້: ແຕະຕຶກເພື່ອຍ້າຍ ໝຸນ ປັບຂະໜາດ ຫຼື ຍົກ/ລົດ', bHintDraw: 'ແຕະຈຸດເລີ່ມ ແລ້ວແຕະຈຸດຈົບ (ຫຼື ກົດຄ້າງແລ້ວລາກ)', bHintEnd: 'ຕອນນີ້ແຕະຈຸດຈົບ (Esc = ຍົກເລີກ)', 'kind.hedge': 'ພຸ່ມໄມ້ແນວ', 'kind.fence': 'ຮົ້ວ', loading: 'ກຳລັງໂຫຼດ', loadReady: 'ພ້ອມແລ້ວ', loadMissing: 'ໂຫຼດບໍ່ສຳເລັດ {n} ໄຟລ໌', clock: 'ເວລາ', realTime: 'ຕາມເວລາຈິງ', timeNote: 'ດວງຕາເວັນ ແລະ ຄວາມສະຫວ່າງປ່ຽນຕາມຊົ່ວໂມງ ເລື່ອນແຖບເພື່ອລອງເວລາອື່ນ', bHintReset: 'ແຕະຕຶກເພື່ອກັບຄືນຄ່າເດີມ', bKeys: 'ລູກກິ້ງ = ໝຸນ · Shift+ລູກກິ້ງ = ຂຶ້ນ/ລົງ · Ctrl+ລູກກິ້ງ = ຊູມ · ປຸ່ມກາງ = ໝຸນ', bWidth: 'ຄວາມກວ້າງ', bHeight: 'ຄວາມສູງ', bReset: 'ຣີເຊັດ',
    bResetAsk: 'ກັບໄປໃຊ້ໄຟລ໌ {f} ທີ່ບັນທຶກໄວ້? ສິ່ງທີ່ແກ້ໄຂແລ້ວແຕ່ຍັງບໍ່ໄດ້ດາວໂຫຼດຈະຫາຍໄປ',
    bDraft: 'ກູ້ຄືນແບບຮ່າງທີ່ຍັງບໍ່ໄດ້ບັນທຶກແລ້ວ',
    bHintPlace: 'ແຕະພື້ນເພື່ອວາງ', bHintSelect: 'ແຕະທີ່ຊິ້ນເພື່ອແກ້ໄຂ', bHintDelete: 'ແຕະທີ່ຊິ້ນເພື່ອລຶບ',
    bCount: '{n} ຊິ້ນ', bUnsaved: 'ຍັງບໍ່ຢູ່ເທິງເວັບ: ດາວໂຫຼດແລ້ວອັບໂຫຼດ {f}', bSaved: 'ຕົງກັບເທິງເວັບ',
    'theme.grass': 'ຫຍ້າສີຂຽວ', 'theme.spring': 'ລະດູໃບໄມ້ປົ່ງ', 'theme.summer': 'ລະດູຮ້ອນ (ແຫ້ງ)',
    'theme.rain': 'ລະດູຝົນ', 'theme.autumn': 'ລະດູໃບໄມ້ຫຼົ່ນ', 'theme.winter': 'ລະດູໜາວ (ຫິມະ)', 'theme.desert': 'ທະເລຊາຍ',
    'wx.spring': '🌸 ກີບດອກໄມ້', 'wx.rain': '🌧️ ຝົນ', 'wx.autumn': '🍂 ໃບໄມ້', 'wx.winter': '❄️ ຫິມະ', 'wx.desert': '🌬️ ຝຸ່ນ'
  }
};

// Building names:  key = building id (or English name) -> { en, th: [name, short], lo: [name, short] }
const PLACES = {
  dean: { en: 'Electronic', th: ['อิเล็กทรอนิกส์', 'EN'], lo: ['ເອເລັກໂຕຣນິກ', 'EN'] },
  'telecom-annex': { en: 'Electronic and Telecommunications', th: ['อิเล็กทรอนิกส์และโทรคมนาคม', 'ตืก EN'], lo: ['ເອເລັກໂຕຣນິກ ແລະ ໂທລະຄົມມະນາຄົມ', 'ຕືກ EN'] },
  samosone: { en: 'Academie building', th: ['อาคารอะคาเดมี', 'อะคาเดมี'], lo: ['ຕຶກອາກາເດມີ', 'ອາກາເດມີ'] },
  jica: { en: 'CEIT', th: ['CEIT', 'CEIT'], lo: ['CEIT', 'CEIT'] },
  dorm: { en: 'Dormitory building', th: ['อาคารหอพัก', 'หอพัก'], lo: ['ຕຶກຫໍພັກ', 'ຫໍພັກ'] },
  Parking: { en: 'Parking road', th: ['ถนนจอดรถ', 'ที่จอดรถ'], lo: ['ທາງຈອດລົດ', 'ບ່ອນຈອດລົດ'] },
  Football: { en: 'Field of football', th: ['สนามฟุตบอล', 'สนามฟุตบอล'], lo: ['ສະໜາມບານເຕະ', 'ເດິ່ນບານເຕະ'] },
  Basketball: { en: 'Field of basketball', th: ['สนามบาสเกตบอล', 'สนามบาสเกตบอล'], lo: ['ສະໜາມບານສົ້ມ', 'ເດິ່ນບານບ້ວງ'] },
  library: { en: 'Electronics Library', th: ['หอสมุดอิเล็กทรอนิกส์', 'หอสมุดไฟฟ้า'], lo: ['ຫໍສະໝຸດເອເລັກໂຕຣນິກ', 'ຫໍສະໝຸດໄຟຟ້າ'] },
  Center_engineering: { en: 'Center for Engineering', th: ['ศูนย์วิศวกรรม', 'ศูนย์วิศวະ'], lo: ['ສູນວິສະວະກຳ', 'ສູນວິສະວະກຳ'] },
  Faculty_building: { en: 'Faculty Building', th: ['อาคารคณะ', 'อาคารคณะ'], lo: ['ຕຶກຄະນະ', 'ຕຶກຄະນະ'] },
  'mech-lab': { en: 'Mechanical Engineering LAB', th: ['ห้องปฏิบัติการวิศวกรรมเครื่องกล', 'แล็บเครื่องกล'], lo: ['ຫ້ອງທົດລອງວິສະວະກຳຈັກກົນ', 'ແລັບຈັກກົນ'] },
  monument: { en: 'Monument', th: ['อนุสาวรีย์', 'อนุสาวรีย์'], lo: ['ອະນຸສາວະລີ', 'ອະນຸສາວະລີ'] }
};
const BY_EN = {};
Object.values(PLACES).forEach((v) => { BY_EN[v.en] = v; });

/* ---------- state ---------- */
const ids = LANGS.map((l) => l.id);
function initial() {
  try { const s = localStorage.getItem(LS_KEY); if (s && ids.includes(s)) return s; } catch (e) { /* ignore */ }
  const nav = ((typeof navigator !== 'undefined' && (navigator.language || '')) || '').toLowerCase().slice(0, 2);
  return ids.includes(nav) ? nav : 'en';
}
let lang = initial();
const listeners = [];
const apply = () => { try { document.documentElement.lang = lang; document.title = t('title'); } catch (e) { /* ignore */ } };

export const getLang = () => lang;
export function setLang(id) {
  if (!ids.includes(id) || id === lang) return;
  lang = id;
  try { localStorage.setItem(LS_KEY, id); } catch (e) { /* ignore */ }
  apply();
  listeners.forEach((f) => f(lang));
}
export const onLang = (f) => { listeners.push(f); };

// t('key', { d: '5 m' }); missing key -> English -> the optional fallback -> the key itself
export function t(key, vars, fallback) {
  let s = STR[lang] && STR[lang][key];
  if (s === undefined) s = STR.en[key];
  if (s === undefined) s = fallback !== undefined ? fallback : key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
  return s;
}
// A building's name in the current language.  p = anything with id / name / short
export function placeText(p, field) {
  const own = p[field] !== undefined ? p[field] : p.name;
  if (lang === 'en') return own;
  const e = PLACES[p.id] || BY_EN[p.name];
  const v = e && e[lang];
  return v ? (field === 'short' ? v[1] : v[0]) : own;
}
apply();