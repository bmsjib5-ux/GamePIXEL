'use strict';
// Game data: types, moves, monster species, wild encounter tables.

const TYPES = {
  normal:   { name: 'ปกติ',   color: '#8a8a7a' },
  fire:     { name: 'ไฟ',     color: '#e0562f' },
  water:    { name: 'น้ำ',    color: '#2f86e0' },
  leaf:     { name: 'พืช',    color: '#3f9d45' },
  electric: { name: 'ไฟฟ้า', color: '#c99a10' },
  rock:     { name: 'หิน',    color: '#8a745f' },
  ghost:    { name: 'ผี',     color: '#8560b8' },
  wind:     { name: 'ลม',     color: '#3fa9bf' },
  ice:      { name: 'น้ำแข็ง', color: '#5aa7d8' },
  // the legendary monster's own type: outside the match-up table, so it is left out of it
  legend:   { name: 'ตำนาน', color: '#c08a12', hidden: true },
};

// TYPE_CHART[attacking type][defending type] = damage multiplier (1 when missing)
const STRONG = 1.5, WEAK = 0.67;
// Every type is weak to at least one other:
//   fire <- water, rock      water <- leaf, electric    leaf <- fire
//   electric <- rock         rock <- water, leaf        ghost <- ghost, fire
//   normal <- rock           wind <- electric           ice <- fire, rock
// Wind blows leaves away and fans out small fires, but cannot move rock or outrun lightning.
const TYPE_CHART = {
  fire:     { leaf: STRONG, ghost: STRONG, ice: STRONG, water: WEAK, rock: WEAK, fire: WEAK },
  // ice freezes plants and stills the wind, but melts in fire and shatters on rock
  ice:      { leaf: STRONG, wind: STRONG, fire: WEAK, water: WEAK, ice: WEAK },
  wind:     { leaf: STRONG, fire: STRONG, rock: WEAK, electric: WEAK, wind: WEAK },
  water:    { fire: STRONG, rock: STRONG, leaf: WEAK, water: WEAK },
  leaf:     { water: STRONG, rock: STRONG, fire: WEAK, leaf: WEAK, wind: WEAK },
  electric: { water: STRONG, wind: STRONG, leaf: WEAK, rock: WEAK, electric: WEAK },
  rock:     { fire: STRONG, electric: STRONG, normal: STRONG, ice: STRONG, leaf: WEAK, rock: WEAK },
  ghost:    { ghost: STRONG, normal: WEAK },
  normal:   { rock: WEAK, ghost: WEAK },
};

const MAX_MOVES = 4;      // a monster remembers at most this many moves

const MOVES = {
  tackle:       { name: 'พุ่งชน',          type: 'normal',   power: 40 },
  shell_bash:   { name: 'กระดองกระแทก',    type: 'normal',   power: 55 },
  wing_slap:    { name: 'ปีกตบ',           type: 'normal',   power: 55 },
  // moves of another type, learned at level 11, that answer the monster's own weakness
  static_wool:  { name: 'ขนไฟฟ้าสถิต',     type: 'electric', power: 60 },
  coral_slam:   { name: 'ปะการังกระแทก',   type: 'rock',     power: 60 },
  rock_roll:    { name: 'กลิ้งบดหิน',       type: 'rock',     power: 60 },
  leaf_cutter:  { name: 'กรามตัดใบ',       type: 'leaf',     power: 60 },
  sun_prism:    { name: 'ผลึกรวมแสง',      type: 'fire',     power: 60 },
  dew_dust:     { name: 'ละอองน้ำค้าง',     type: 'water',    power: 60 },
  ember:        { name: 'ประกายถ่าน',      type: 'fire',     power: 45 },
  flame_wool:   { name: 'ขนเพลิง',         type: 'fire',     power: 65 },
  bubble:       { name: 'ฟองสบู่',          type: 'water',    power: 45 },
  horn_jet:     { name: 'เขาพ่นน้ำ',        type: 'water',    power: 65 },
  leaf_toss:    { name: 'ปาใบไม้',          type: 'leaf',     power: 45 },
  bud_bloom:    { name: 'ดอกตูมบาน',       type: 'leaf',     power: 65 },
  spark:        { name: 'ประกายไฟฟ้า',     type: 'electric', power: 45 },
  fork_bolt:    { name: 'สายฟ้าส้อมเสียง',  type: 'electric', power: 65 },
  pebble:       { name: 'ปากรวด',          type: 'rock',     power: 45 },
  crystal_slam: { name: 'ผลึกกระแทก',      type: 'rock',     power: 65 },
  lantern_glow: { name: 'แสงโคม',          type: 'ghost',    power: 45 },
  wing_haunt:   { name: 'ปีกหลอน',         type: 'ghost',    power: 65 },
  // moves of the second set of monsters
  lantern_flare: { name: 'โคมเพลิง',       type: 'fire',     power: 65 },
  teapot_steam:  { name: 'ไอน้ำกาเดือด',   type: 'water',    power: 65 },
  lotus_spray:   { name: 'ฝักบัวพ่นน้ำ',   type: 'water',    power: 45 },
  pond_splash:   { name: 'ตีน้ำกระจาย',    type: 'water',    power: 65 },
  thorn_roll:    { name: 'กลิ้งหนาม',      type: 'leaf',     power: 45 },
  durian_drop:   { name: 'ทุเรียนหล่น',    type: 'leaf',     power: 65 },
  leaf_gust:     { name: 'ลมใบตอง',        type: 'leaf',     power: 65 },
  plug_shock:    { name: 'ช็อตปลั๊ก',      type: 'electric', power: 65 },
  cairn_fall:    { name: 'หินซ้อนถล่ม',    type: 'rock',     power: 65 },
  string_snare:  { name: 'สายป่านพัน',     type: 'ghost',    power: 45 },
  night_dive:    { name: 'โฉบกลางคืน',     type: 'ghost',    power: 65 },
  peck:          { name: 'จิก',            type: 'normal',   power: 40 },
  dawn_crow:     { name: 'ขันรับอรุณ',     type: 'normal',   power: 55 },
  spur_kick:     { name: 'เตะเดือย',       type: 'normal',   power: 70 },
  horn_charge:   { name: 'ขวิด',           type: 'normal',   power: 55 },
  mud_stomp:     { name: 'ย่ำโคลน',        type: 'normal',   power: 70 },
  // strongest move of each evolved monster of the second set, learned at level 12
  lantern_blaze:  { name: 'โคมประทีปลุก', type: 'fire', power: 80 },
  kettle_burst:   { name: 'กาเดือดระเบิด', type: 'water', power: 80 },
  lotus_storm:    { name: 'พายุบัวหลวง', type: 'water', power: 80 },
  king_thorn:     { name: 'หนามราชา', type: 'leaf', power: 80 },
  leaf_blade:     { name: 'ใบตองคมกริบ', type: 'leaf', power: 80 },
  kilo_volt:      { name: 'พันโวลต์', type: 'electric', power: 80 },
  tower_crash:    { name: 'หอคอยถล่ม', type: 'rock', power: 80 },
  shadow_swoop:   { name: 'โฉบเงาราตรี', type: 'ghost', power: 80 },
  sunrise_peck:   { name: 'จิกรับอรุณ', type: 'normal', power: 80 },
  quake_stomp:    { name: 'กระทืบโคลนสะเทือน', type: 'normal', power: 80 },
  // moves of the floating-market monsters (stage 4)
  fin_whip:      { name: 'ครีบฟาด',         type: 'water',    power: 50 },
  rainbow_fin:   { name: 'ครีบรุ้งพิฆาต',    type: 'water',    power: 75 },
  candle_wisp:   { name: 'เปลวเทียนหลอน',   type: 'ghost',    power: 50 },
  river_drift:   { name: 'ลอยกระทงอาถรรพ์', type: 'ghost',    power: 75 },
  glow_flash:    { name: 'แสงหิ่งห้อย',      type: 'electric', power: 50 },
  swarm_bolt:    { name: 'ฝูงหิ่งห้อยช็อต',   type: 'electric', power: 75 },
  vine_tangle:   { name: 'รากพันขา',        type: 'leaf',     power: 50 },
  bloom_raft:    { name: 'แพดอกผักตบ',      type: 'leaf',     power: 75 },
  dive_flame:    { name: 'โฉบเพลิง',         type: 'fire',     power: 75 },
  // strongest move of each evolved floating-market monster, learned at level 22
  silk_torrent:   { name: 'สายธารแพรไหม', type: 'water', power: 85 },
  lantern_parade: { name: 'ขบวนกระทงวิญญาณ', type: 'ghost', power: 85 },
  star_field:     { name: 'ทุ่งดาวหิ่งห้อย', type: 'electric', power: 85 },
  floating_isle:  { name: 'เกาะลอยพิฆาต', type: 'leaf', power: 85 },
  phoenix_dive:   { name: 'ดิ่งเพลิงสุริยา', type: 'fire', power: 85 },
  // the zodiac spirits' moves
  star_roar:     { name: 'คำรามดารา',       type: 'normal',   power: 70 },
  sun_crown:     { name: 'มงกุฎสุริยา',      type: 'fire',     power: 90 },
  star_fall:     { name: 'ดาวตกกลางน้ำ',    type: 'ghost',    power: 70 },
  twin_tide:     { name: 'วงวารีแฝดดารา',   type: 'water',    power: 90 },
  laurel_charge: { name: 'พุ่งชัยพฤกษ์',     type: 'leaf',     power: 70 },
  earth_stars:   { name: 'ธรณีพฤษภดารา',   type: 'rock',     power: 90 },
  star_sting:    { name: 'เหล็กในดารา',      type: 'ghost',    power: 70 },
  tail_thunder:  { name: 'หางอัสนีพิจิก',    type: 'electric', power: 90 },
  star_arrow:    { name: 'ศรดาวตก',          type: 'wind',     power: 90 },
  aurora_horn:   { name: 'เขาแสงเหนือ',       type: 'ice',      power: 90 },
  // moves of the sea monsters (stage 7)
  seagrass_wrap: { name: 'สาหร่ายพันตัว',   type: 'leaf',     power: 55 },
  tide_hug:      { name: 'กอดคลื่นยักษ์',    type: 'water',    power: 80 },
  sting_shock:   { name: 'หนวดช็อต',        type: 'electric', power: 55 },
  sea_spark:     { name: 'ระลอกประกายไฟ',   type: 'electric', power: 80 },
  conch_cry:     { name: 'เสียงสังข์หลอน',   type: 'ghost',    power: 55 },
  spirit_wave:   { name: 'คลื่นวิญญาณ',      type: 'ghost',    power: 80 },
  claw_pinch:    { name: 'ก้ามหนีบ',          type: 'normal',   power: 55 },
  shell_crash:   { name: 'เปลือกหินถล่ม',    type: 'rock',     power: 80 },
  // moves of the Frost Peak monsters (stage 10)
  mist_hoot:     { name: 'เสียงฮูกหมอก',        type: 'wind',     power: 55 },
  cloud_dive:    { name: 'โฉบทะเลหมอก',         type: 'wind',     power: 85 },
  frost_paw:     { name: 'อุ้งเท้าน้ำแข็ง',       type: 'ice',      power: 55 },
  blizzard_maul: { name: 'ตะปบพายุหิมะ',        type: 'ice',      power: 85 },
  cliff_butt:    { name: 'ขวิดหน้าผา',           type: 'rock',     power: 55 },
  avalanche:     { name: 'หินถล่มยอดดอย',       type: 'rock',     power: 85 },
  petal_drift:   { name: 'กลีบซากุระดอย',        type: 'leaf',     power: 55 },
  blossom_storm: { name: 'พายุนางพญาเสือโคร่ง', type: 'leaf',     power: 85 },
  // moves of the sunflower-field monsters (stage 9)
  sun_petal:     { name: 'กลีบตะวัน',          type: 'leaf',     power: 55 },
  solar_bloom:   { name: 'ทานตะวันบานสะพรั่ง', type: 'leaf',     power: 85 },
  honey_sting:   { name: 'เหล็กในน้ำผึ้ง',     type: 'wind',     power: 55 },
  swarm_gale:    { name: 'พายุฝูงผึ้ง',         type: 'wind',     power: 85 },
  cat_claw:      { name: 'ข่วนวิเชียร',         type: 'normal',   power: 55 },
  lucky_pounce:  { name: 'ตะครุบนำโชค',        type: 'normal',   power: 85 },
  straw_curse:   { name: 'คำสาปฟาง',           type: 'ghost',    power: 55 },
  crow_storm:    { name: 'ฝูงกาอาถรรพ์',       type: 'ghost',    power: 85 },
  // moves of the hot-spring monsters (stage 8)
  ember_peck:    { name: 'จิกถ่านแดง',       type: 'fire',     power: 55 },
  blaze_tail:    { name: 'หางไฟลุกโชน',     type: 'fire',     power: 80 },
  hot_splash:    { name: 'สาดน้ำร้อน',        type: 'water',    power: 55 },
  steam_geyser:  { name: 'น้ำพุร้อนพุ่ง',      type: 'water',    power: 80 },
  lava_tusk:     { name: 'เขี้ยวลาวา',        type: 'rock',     power: 55 },
  magma_rush:    { name: 'พุ่งชนแมกมา',      type: 'fire',     power: 80 },
  spore_steam:   { name: 'สปอร์ไอร้อน',      type: 'leaf',     power: 55 },
  mycel_bloom:   { name: 'ดอกเห็ดบาน',       type: 'leaf',     power: 80 },
  // ice moves (the snow fawn line)
  frost_breath:  { name: 'ลมหนาว',         type: 'ice',      power: 45 },
  ice_shard:     { name: 'เกล็ดน้ำแข็ง',     type: 'ice',      power: 65 },
  snow_storm:    { name: 'พายุหิมะ',         type: 'ice',      power: 80 },
  crystal_horn:  { name: 'เขาคริสตัล',       type: 'ice',      power: 90 },
  // wind moves (the wind swiftlet line)
  breeze:        { name: 'ลมโชย',          type: 'wind',     power: 45 },
  wind_slash:    { name: 'ใบมีดลม',         type: 'wind',     power: 65 },
  whirlwind:     { name: 'ลมหมุนวน',        type: 'wind',     power: 80 },
  storm_wing:    { name: 'ปีกวายุ',          type: 'wind',     power: 90 },
  // moves of the wind monsters
  gust:          { name: 'ลมกรรโชก',        type: 'wind',     power: 45 },
  cloud_puff:    { name: 'ปุยเมฆพัด',        type: 'wind',     power: 45 },
  chime_ring:    { name: 'เสียงกระดิ่งลม',   type: 'wind',     power: 45 },
  swift_dive:    { name: 'โฉบลมเย็น',        type: 'wind',     power: 65 },
  glide_slash:   { name: 'ร่อนตัดลม',        type: 'wind',     power: 65 },
  cloud_spin:    { name: 'เมฆหมุนวน',        type: 'wind',     power: 65 },
  chime_wave:    { name: 'คลื่นเสียงวายุ',    type: 'wind',     power: 65 },
  pinwheel_spin: { name: 'กังหันหมุนติ้ว',    type: 'wind',     power: 65 },
  // strongest move of each evolved wind monster
  storm_dive:    { name: 'ดิ่งพายุ',          type: 'wind',     power: 80 },
  sky_glide:     { name: 'เหินฟ้าถล่ม',       type: 'wind',     power: 80 },
  cyclone:       { name: 'พายุไซโคลน',       type: 'wind',     power: 80 },
  temple_gale:   { name: 'ระฆังพายุ',         type: 'wind',     power: 80 },
  typhoon:       { name: 'พายุไต้ฝุ่น',        type: 'wind',     power: 85 },
  // strongest move of each final evolution
  inferno_horn:   { name: 'เขาเพลิงผลาญ',    type: 'fire',     power: 85 },
  tidal_spiral:   { name: 'เกลียวคลื่นยักษ์', type: 'water',    power: 85 },
  forest_bloom:   { name: 'พฤกษาผลิบาน',     type: 'leaf',     power: 85 },
  thunder_crown:  { name: 'มงกุฎอัสนี',       type: 'electric', power: 85 },
  mountain_crash: { name: 'ภูผาถล่ม',         type: 'rock',     power: 85 },
  moon_lantern:   { name: 'โคมจันทรา',        type: 'ghost',    power: 85 },
};

// Cooldown: after a move is used, it rests for this many turns before it can be used again.
// Weak moves (power 50 or less) can be used every turn; the stronger the move, the longer
// the rest. A move may set its own value with "cd".
function moveCooldown(id) {
  const mv = MOVES[id];
  if (mv.cd !== undefined) return mv.cd;
  return mv.power <= 50 ? 0 : mv.power <= 65 ? 1 : mv.power <= 80 ? 2 : 3;
}

// Warm-up: when a monster comes out to fight, its stronger moves are not ready yet.
// Power 50 or less: ready at once; 55-65: after 1 turn; 70 or more: after 2 turns.
// (The monster's weakest move is always ready at once, so it always has something to use.)
function moveWarmup(id) {
  const p = MOVES[id].power;
  return p <= 50 ? 0 : p <= 65 ? 1 : 2;
}

// levels at which a monster reaches its first and its final evolution
const EVO_LEVEL_1 = 20, EVO_LEVEL_2 = 30;
// the monsters of stage 2 (Route 1) evolve once, at this level
const EVO_LEVEL_ROUTE = 20;
// the floating-market monsters of stage 4 evolve once, at this level
const EVO_LEVEL_TOWN = 20;   // all first evolutions happen at Lv.20, second ones at Lv.30

// moves: [level learned, move id]. A monster learns each move on reaching that level;
// past MAX_MOVES the player picks one to forget.
const SPECIES = {
  lamb:     { name: 'ถ่านปุย',     type: 'fire',     img: 'starter_fire_lamb',
              hp: 45, atk: 52, def: 43, spd: 55,
              moves: [[1, 'tackle'], [1, 'ember'], [4, 'horn_charge'], [8, 'flame_wool'], [11, 'static_wool']],
              evolve: { level: EVO_LEVEL_1, to: 'lamb2' } },
  narwhal:  { name: 'ฟองวาฬ',     type: 'water',    img: 'starter_water_narwhal',
              hp: 50, atk: 48, def: 55, spd: 43,
              moves: [[1, 'tackle'], [1, 'bubble'], [4, 'horn_charge'], [8, 'horn_jet'], [11, 'coral_slam']],
              evolve: { level: EVO_LEVEL_1, to: 'narwhal2' } },
  pangolin: { name: 'ใบนิ่ม',      type: 'leaf',     img: 'starter_leaf_pangolin',
              hp: 48, atk: 49, def: 58, spd: 40,
              moves: [[1, 'tackle'], [1, 'leaf_toss'], [4, 'shell_bash'], [8, 'bud_bloom'], [11, 'rock_roll']],
              evolve: { level: EVO_LEVEL_1, to: 'pangolin2' } },
  beetle:   { name: 'ด้วงสายฟ้า',  type: 'electric', img: 'wild_electric_beetle',
              hp: 40, atk: 55, def: 40, spd: 60,
              moves: [[1, 'tackle'], [1, 'spark'], [4, 'horn_charge'], [8, 'fork_bolt'], [11, 'leaf_cutter']],
              evolve: { level: EVO_LEVEL_1, to: 'beetle2' } },
  tortoise: { name: 'เต่าผลึก',    type: 'rock',     img: 'wild_rock_tortoise',
              hp: 55, atk: 45, def: 65, spd: 25,
              moves: [[1, 'tackle'], [1, 'pebble'], [4, 'shell_bash'], [8, 'crystal_slam'], [11, 'sun_prism']],
              evolve: { level: EVO_LEVEL_1, to: 'tortoise2' } },
  moth:     { name: 'โคมราตรี',    type: 'ghost',    img: 'wild_ghost_moth',
              hp: 42, atk: 50, def: 42, spd: 58,
              moves: [[1, 'tackle'], [1, 'lantern_glow'], [4, 'wing_slap'], [8, 'wing_haunt'], [11, 'dew_dust']],
              evolve: { level: EVO_LEVEL_1, to: 'moth2' } },

  // Second set of monsters: they live on Route 1 (stage 2).
  frog:     { name: 'กบโคม',        type: 'fire',     img: 'wild_fire_frog',
              hp: 48, atk: 50, def: 45, spd: 50,
              moves: [[1, 'tackle'], [1, 'ember'], [8, 'lantern_flare']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'frog2' } },
  crab:     { name: 'ปูกาน้ำ',      type: 'water',    img: 'wild_water_crab',
              hp: 45, atk: 46, def: 66, spd: 30,
              moves: [[1, 'tackle'], [1, 'bubble'], [8, 'teapot_steam']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'crab2' } },
  duck:     { name: 'เป็ดฝักบัว',   type: 'water',    img: 'wild_water_duck',
              hp: 44, atk: 47, def: 42, spd: 57,
              moves: [[1, 'tackle'], [1, 'lotus_spray'], [8, 'pond_splash']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'duck2' } },
  durian:   { name: 'ทุเรียนกลิ้ง', type: 'leaf',     img: 'wild_leaf_durian',
              hp: 52, atk: 54, def: 62, spd: 28,
              moves: [[1, 'tackle'], [1, 'thorn_roll'], [8, 'durian_drop']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'durian2' } },
  bat:      { name: 'ค้างคาวใบตอง', type: 'leaf',     img: 'wild_leaf_bat',
              hp: 40, atk: 48, def: 38, spd: 64,
              moves: [[1, 'tackle'], [1, 'leaf_toss'], [8, 'leaf_gust']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'bat2' } },
  gecko:    { name: 'ตุ๊กแกปลั๊ก',  type: 'electric', img: 'wild_electric_gecko',
              hp: 46, atk: 53, def: 44, spd: 52,
              moves: [[1, 'tackle'], [1, 'spark'], [8, 'plug_shock']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'gecko2' } },
  snail:    { name: 'ทากหินซ้อน',   type: 'rock',     img: 'wild_rock_snail',
              hp: 58, atk: 42, def: 68, spd: 20,
              moves: [[1, 'tackle'], [1, 'pebble'], [8, 'cairn_fall']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'snail2' } },
  kite:     { name: 'ว่าวหลอน',     type: 'ghost',    img: 'wild_ghost_kite',
              hp: 38, atk: 54, def: 36, spd: 66,
              moves: [[1, 'tackle'], [1, 'string_snare'], [8, 'night_dive']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'kite2' } },
  rooster:  { name: 'ไก่แจ้จอมโวย', type: 'normal',   img: 'wild_normal_rooster',
              hp: 42, atk: 56, def: 40, spd: 60,
              moves: [[1, 'peck'], [1, 'dawn_crow'], [8, 'spur_kick']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'rooster2' } },
  buffalo:  { name: 'ควายโคลน',     type: 'normal',   img: 'wild_normal_buffalo',
              hp: 62, atk: 55, def: 54, spd: 30,
              moves: [[1, 'tackle'], [1, 'horn_charge'], [8, 'mud_stomp']],
              evolve: { level: EVO_LEVEL_ROUTE, to: 'buffalo2' } },
  // Monsters of the floating market (stage 4). They appear from level 14, so they
  // already know their middle move when met.
  betta:      { name: 'ปลากัดรุ้ง',      type: 'water',    img: 'wild_water_betta',
                hp: 50, atk: 62, def: 46, spd: 66,
                moves: [[1, 'tackle'], [1, 'fin_whip'], [12, 'bubble'], [17, 'rainbow_fin']],
                evolve: { level: EVO_LEVEL_TOWN, to: 'betta2' } },
  krathong:   { name: 'กระทงผี',        type: 'ghost',    img: 'wild_ghost_krathong',
                hp: 52, atk: 58, def: 54, spd: 56,
                moves: [[1, 'tackle'], [1, 'candle_wisp'], [12, 'ember'], [17, 'river_drift']],
                evolve: { level: EVO_LEVEL_TOWN, to: 'krathong2' } },
  firefly:    { name: 'หิ่งห้อยสายฟ้า',  type: 'electric', img: 'wild_electric_firefly',
                hp: 46, atk: 60, def: 44, spd: 72,
                moves: [[1, 'tackle'], [1, 'glow_flash'], [12, 'wing_slap'], [17, 'swarm_bolt']],
                evolve: { level: EVO_LEVEL_TOWN, to: 'firefly2' } },
  hyacinth:   { name: 'ผักตบชวา',       type: 'leaf',     img: 'wild_leaf_hyacinth',
                hp: 64, atk: 50, def: 62, spd: 40,
                moves: [[1, 'tackle'], [1, 'vine_tangle'], [12, 'bubble'], [17, 'bloom_raft']],
                evolve: { level: EVO_LEVEL_TOWN, to: 'hyacinth2' } },
  kingfisher: { name: 'กระเต็นเพลิง',    type: 'fire',     img: 'wild_fire_kingfisher',
                hp: 48, atk: 66, def: 42, spd: 70,
                moves: [[1, 'peck'], [1, 'ember'], [12, 'wing_slap'], [17, 'dive_flame']],
                evolve: { level: EVO_LEVEL_TOWN, to: 'kingfisher2' } },
  // Evolved forms of the floating-market monsters (stage 4); each evolves once, at EVO_LEVEL_TOWN.
  // Stats are the base form's x1.35.
  betta2: { name: 'ปลากัดราชันย์', type: 'water', img: 'wild_water_betta_evo1',
              hp: 68, atk: 84, def: 62, spd: 89,
              moves: [[1, 'tackle'], [1, 'fin_whip'], [12, 'bubble'], [17, 'rainbow_fin'], [22, 'silk_torrent']] },
  krathong2: { name: 'กระทงเทียนหลวง', type: 'ghost', img: 'wild_ghost_krathong_evo1',
              hp: 70, atk: 78, def: 73, spd: 76,
              moves: [[1, 'tackle'], [1, 'candle_wisp'], [12, 'ember'], [17, 'river_drift'], [22, 'lantern_parade']] },
  firefly2: { name: 'หิ่งห้อยจักรพรรดิ', type: 'electric', img: 'wild_electric_firefly_evo1',
              hp: 62, atk: 81, def: 59, spd: 97,
              moves: [[1, 'tackle'], [1, 'glow_flash'], [12, 'wing_slap'], [17, 'swarm_bolt'], [22, 'star_field']] },
  hyacinth2: { name: 'เกาะผักตบยักษ์', type: 'leaf', img: 'wild_leaf_hyacinth_evo1',
              hp: 86, atk: 68, def: 84, spd: 54,
              moves: [[1, 'tackle'], [1, 'vine_tangle'], [12, 'bubble'], [17, 'bloom_raft'], [22, 'floating_isle']] },
  kingfisher2: { name: 'พญากระเต็นอัคคี', type: 'fire', img: 'wild_fire_kingfisher_evo1',
              hp: 65, atk: 89, def: 57, spd: 94,
              moves: [[1, 'peck'], [1, 'ember'], [12, 'wing_slap'], [17, 'dive_flame'], [22, 'phoenix_dive']] },
  // Evolved forms of the second set (stage 2). Each of them evolves once, at EVO_LEVEL_ROUTE.
  // Stats are the base form's x1.35.
  frog2: { name: 'คางคกประทีป', type: 'fire', img: 'wild_fire_frog_evo1',
              hp: 65, atk: 68, def: 61, spd: 68,
              moves: [[1, 'tackle'], [1, 'ember'], [8, 'lantern_flare'], [12, 'lantern_blaze']] },
  crab2: { name: 'ปูกาหลวง', type: 'water', img: 'wild_water_crab_evo1',
              hp: 61, atk: 62, def: 89, spd: 40,
              moves: [[1, 'tackle'], [1, 'bubble'], [8, 'teapot_steam'], [12, 'kettle_burst']] },
  duck2: { name: 'หงส์บัวหลวง', type: 'water', img: 'wild_water_duck_evo1',
              hp: 59, atk: 63, def: 57, spd: 77,
              moves: [[1, 'tackle'], [1, 'lotus_spray'], [8, 'pond_splash'], [12, 'lotus_storm']] },
  durian2: { name: 'ทุเรียนราชา', type: 'leaf', img: 'wild_leaf_durian_evo1',
              hp: 70, atk: 73, def: 84, spd: 38,
              moves: [[1, 'tackle'], [1, 'thorn_roll'], [8, 'durian_drop'], [12, 'king_thorn']] },
  bat2: { name: 'ค้างคาวปลีทอง', type: 'leaf', img: 'wild_leaf_bat_evo1',
              hp: 54, atk: 65, def: 51, spd: 86,
              moves: [[1, 'tackle'], [1, 'leaf_toss'], [8, 'leaf_gust'], [12, 'leaf_blade']] },
  gecko2: { name: 'ตุ๊กแกพันโวลต์', type: 'electric', img: 'wild_electric_gecko_evo1',
              hp: 62, atk: 72, def: 59, spd: 70,
              moves: [[1, 'tackle'], [1, 'spark'], [8, 'plug_shock'], [12, 'kilo_volt']] },
  snail2: { name: 'ทากหอคอยหิน', type: 'rock', img: 'wild_rock_snail_evo1',
              hp: 78, atk: 57, def: 92, spd: 27,
              moves: [[1, 'tackle'], [1, 'pebble'], [8, 'cairn_fall'], [12, 'tower_crash']] },
  kite2: { name: 'ว่าวจุฬาเงา', type: 'ghost', img: 'wild_ghost_kite_evo1',
              hp: 51, atk: 73, def: 49, spd: 89,
              moves: [[1, 'tackle'], [1, 'string_snare'], [8, 'night_dive'], [12, 'shadow_swoop']] },
  rooster2: { name: 'พญาไก่แจ้', type: 'normal', img: 'wild_normal_rooster_evo1',
              hp: 57, atk: 76, def: 54, spd: 81,
              moves: [[1, 'peck'], [1, 'dawn_crow'], [8, 'spur_kick'], [12, 'sunrise_peck']] },
  buffalo2: { name: 'พญาควายโคลน', type: 'normal', img: 'wild_normal_buffalo_evo1',
              hp: 84, atk: 74, def: 73, spd: 40,
              moves: [[1, 'tackle'], [1, 'horn_charge'], [8, 'mud_stomp'], [12, 'quake_stomp']] },
  // Evolved forms. A monster changes into the next form after a battle once it reaches
  // the level in its "evolve" entry. Stats are the base form's x1.25, then x1.55.
  lamb2: { name: 'เพลิงปุย', type: 'fire', img: 'starter_fire_lamb_evo1',
              hp: 56, atk: 65, def: 54, spd: 69,
              moves: [[1, 'tackle'], [1, 'ember'], [4, 'horn_charge'], [8, 'flame_wool'], [11, 'static_wool']],
              evolve: { level: EVO_LEVEL_2, to: 'lamb3' } },
  lamb3: { name: 'ราชาแกะเพลิง', type: 'fire', img: 'starter_fire_lamb_evo2',
              hp: 70, atk: 81, def: 67, spd: 85,
              moves: [[1, 'tackle'], [1, 'ember'], [4, 'horn_charge'], [8, 'flame_wool'], [11, 'static_wool'], [14, 'inferno_horn']] },
  narwhal2: { name: 'คลื่นวาฬ', type: 'water', img: 'starter_water_narwhal_evo1',
              hp: 62, atk: 60, def: 69, spd: 54,
              moves: [[1, 'tackle'], [1, 'bubble'], [4, 'horn_charge'], [8, 'horn_jet'], [11, 'coral_slam']],
              evolve: { level: EVO_LEVEL_2, to: 'narwhal3' } },
  narwhal3: { name: 'สมุทรวาฬ', type: 'water', img: 'starter_water_narwhal_evo2',
              hp: 78, atk: 74, def: 85, spd: 67,
              moves: [[1, 'tackle'], [1, 'bubble'], [4, 'horn_charge'], [8, 'horn_jet'], [11, 'coral_slam'], [14, 'tidal_spiral']] },
  pangolin2: { name: 'พุ่มนิ่ม', type: 'leaf', img: 'starter_leaf_pangolin_evo1',
              hp: 60, atk: 61, def: 72, spd: 50,
              moves: [[1, 'tackle'], [1, 'leaf_toss'], [4, 'shell_bash'], [8, 'bud_bloom'], [11, 'rock_roll']],
              evolve: { level: EVO_LEVEL_2, to: 'pangolin3' } },
  pangolin3: { name: 'พฤกษานิ่ม', type: 'leaf', img: 'starter_leaf_pangolin_evo2',
              hp: 74, atk: 76, def: 90, spd: 62,
              moves: [[1, 'tackle'], [1, 'leaf_toss'], [4, 'shell_bash'], [8, 'bud_bloom'], [11, 'rock_roll'], [14, 'forest_bloom']] },
  beetle2: { name: 'ด้วงอัสนี', type: 'electric', img: 'wild_electric_beetle_evo1',
              hp: 50, atk: 69, def: 50, spd: 75,
              moves: [[1, 'tackle'], [1, 'spark'], [4, 'horn_charge'], [8, 'fork_bolt'], [11, 'leaf_cutter']],
              evolve: { level: EVO_LEVEL_2, to: 'beetle3' } },
  beetle3: { name: 'จอมด้วงวัชระ', type: 'electric', img: 'wild_electric_beetle_evo2',
              hp: 62, atk: 85, def: 62, spd: 93,
              moves: [[1, 'tackle'], [1, 'spark'], [4, 'horn_charge'], [8, 'fork_bolt'], [11, 'leaf_cutter'], [14, 'thunder_crown']] },
  tortoise2: { name: 'เต่าศิลาแก้ว', type: 'rock', img: 'wild_rock_tortoise_evo1',
              hp: 69, atk: 56, def: 81, spd: 31,
              moves: [[1, 'tackle'], [1, 'pebble'], [4, 'shell_bash'], [8, 'crystal_slam'], [11, 'sun_prism']],
              evolve: { level: EVO_LEVEL_2, to: 'tortoise3' } },
  tortoise3: { name: 'เต่าภูผาผลึก', type: 'rock', img: 'wild_rock_tortoise_evo2',
              hp: 85, atk: 70, def: 101, spd: 39,
              moves: [[1, 'tackle'], [1, 'pebble'], [4, 'shell_bash'], [8, 'crystal_slam'], [11, 'sun_prism'], [14, 'mountain_crash']] },
  moth2: { name: 'โคมวิญญาณ', type: 'ghost', img: 'wild_ghost_moth_evo1',
              hp: 52, atk: 62, def: 52, spd: 72,
              moves: [[1, 'tackle'], [1, 'lantern_glow'], [4, 'wing_slap'], [8, 'wing_haunt'], [11, 'dew_dust']],
              evolve: { level: EVO_LEVEL_2, to: 'moth3' } },
  moth3: { name: 'จันทร์ราตรี', type: 'ghost', img: 'wild_ghost_moth_evo2',
              hp: 65, atk: 78, def: 65, spd: 90,
              moves: [[1, 'tackle'], [1, 'lantern_glow'], [4, 'wing_slap'], [8, 'wing_haunt'], [11, 'dew_dust'], [14, 'moon_lantern']] },
};
// ---- The wind monsters (ธาตุลม). Each evolves once (see FAMILY for the terms). Their art is
// drawn by tools/draw_wind_monsters.py.
Object.assign(SPECIES, {
  swallow:   { name: 'นางแอ่นลมเย็น', type: 'wind', img: 'wild_wind_swallow',
               hp: 40, atk: 52, def: 38, spd: 70,
               moves: [[1, 'peck'], [1, 'gust'], [4, 'wing_slap'], [8, 'swift_dive']],
               evolve: { level: 20, to: 'swallow2' } },
  squirrel:  { name: 'กระรอกร่อนลม', type: 'wind', img: 'wild_wind_squirrel',
               hp: 46, atk: 50, def: 46, spd: 58,
               moves: [[1, 'tackle'], [1, 'gust'], [4, 'leaf_toss'], [8, 'glide_slash']],
               evolve: { level: 20, to: 'squirrel2' } },
  cloud:     { name: 'ปุยเมฆ', type: 'wind', img: 'wild_wind_cloud',
               hp: 58, atk: 44, def: 56, spd: 40,
               moves: [[1, 'tackle'], [1, 'cloud_puff'], [8, 'cloud_spin'], [11, 'dew_dust']],
               evolve: { level: 30, to: 'cloud2' } },
  chime:     { name: 'กระดิ่งลม', type: 'wind', img: 'wild_wind_chime',
               hp: 44, atk: 56, def: 50, spd: 48,
               moves: [[1, 'tackle'], [1, 'chime_ring'], [8, 'chime_wave'], [11, 'lantern_glow']],
               evolve: { level: 30, to: 'chime2' } },
  fox:       { name: 'จิ้งจอกกังหัน', type: 'wind', img: 'wild_wind_fox',
               hp: 46, atk: 58, def: 44, spd: 64,
               moves: [[1, 'tackle'], [1, 'gust'], [4, 'horn_charge'], [8, 'pinwheel_spin'], [11, 'rock_roll']],
               evolve: { level: 20, to: 'fox2' } },
  swallow2:  { name: 'นางแอ่นพายุ', type: 'wind', img: 'wild_wind_swallow_evo1',
               hp: 54, atk: 70, def: 51, spd: 94,
               moves: [[1, 'peck'], [1, 'gust'], [4, 'wing_slap'], [8, 'swift_dive'], [12, 'storm_dive']] },
  squirrel2: { name: 'กระรอกเหินฟ้า', type: 'wind', img: 'wild_wind_squirrel_evo1',
               hp: 62, atk: 67, def: 62, spd: 78,
               moves: [[1, 'tackle'], [1, 'gust'], [4, 'leaf_toss'], [8, 'glide_slash'], [12, 'sky_glide']] },
  cloud2:    { name: 'เมฆาวายุ', type: 'wind', img: 'wild_wind_cloud_evo1',
               hp: 78, atk: 59, def: 76, spd: 54,
               moves: [[1, 'tackle'], [1, 'cloud_puff'], [8, 'cloud_spin'], [11, 'dew_dust'], [12, 'cyclone']] },
  chime2:    { name: 'ระฆังวายุ', type: 'wind', img: 'wild_wind_chime_evo1',
               hp: 60, atk: 76, def: 68, spd: 64,
               moves: [[1, 'tackle'], [1, 'chime_ring'], [8, 'chime_wave'], [11, 'lantern_glow'], [12, 'temple_gale']] },
  fox2:      { name: 'จิ้งจอกพายุหมุน', type: 'wind', img: 'wild_wind_fox_evo1',
               hp: 62, atk: 80, def: 60, spd: 88,
               moves: [[1, 'tackle'], [1, 'gust'], [4, 'horn_charge'], [8, 'pinwheel_spin'], [11, 'rock_roll'], [12, 'typhoon']] },
});

// The legendary monster. It is met exactly once, in the village's tall grass (stage 1),
// as the LEGEND_AFTER-th wild encounter there. Its level is shown as infinite: it cannot be
// hurt or caught, and it leaves by itself. Meeting it again is left for a later update.
SPECIES.legend = { name: 'คชานภา', type: 'legend', img: 'legend_sky_elephant', frontOnly: true,
                   hp: 255, atk: 255, def: 255, spd: 255, moves: [[1, 'tackle']] };
const LEGEND_AFTER = 3;

// ---- The wind swiftlet (stage 6 onward): a small hovering swiftlet that grows into a
// wind spirit bird. Uncommon: one evolution at Lv.30.
SPECIES.swift = { name: 'นางแอ่นลม', type: 'wind', img: 'wild_wind_swift',
                  hp: 52, atk: 62, def: 46, spd: 82,
                  moves: [[1, 'tackle'], [1, 'breeze'], [12, 'peck'], [22, 'wind_slash']],
                  evolve: { level: 30, to: 'swift2' } };
SPECIES.swift2 = { name: 'วายุปักษา', type: 'wind', img: 'wild_wind_swift_evo1',
                   hp: 70, atk: 84, def: 60, spd: 98,
                   moves: [[1, 'tackle'], [1, 'breeze'], [12, 'peck'], [22, 'wind_slash'], [30, 'whirlwind'], [36, 'storm_wing']] };

// ---- The snow fawn (ice): a fluffy fawn with ice-crystal antlers that grows into a crystal
// deer. It lives high on Doi Mok Yen, and comes down to every field during Christmas.
SPECIES.fawn = { name: 'กวางหิมะน้อย', type: 'ice', img: 'wild_ice_fawn',
                 hp: 56, atk: 58, def: 54, spd: 66,
                 moves: [[1, 'tackle'], [1, 'frost_breath'], [10, 'horn_charge'], [18, 'ice_shard']],
                 evolve: { level: 30, to: 'fawn2' } };
SPECIES.fawn2 = { name: 'กวางคริสตัล', type: 'ice', img: 'wild_ice_fawn_evo1',
                  hp: 74, atk: 82, def: 70, spd: 84,
                  moves: [[1, 'tackle'], [1, 'frost_breath'], [10, 'horn_charge'], [18, 'ice_shard'],
                          [30, 'snow_storm'], [36, 'crystal_horn']] };

// ---- Rarity. Rarer monsters turn up less often in the grass (enc multiplies their weight in
// the encounter tables) and evolve on harder terms.
const RARITY = {
  common:   { name: 'ธรรมดา',    stars: '★',    color: '#8a8478', enc: 1 },
  uncommon: { name: 'ไม่ธรรมดา', stars: '★★',   color: '#2f8a3a', enc: 0.6 },
  rare:     { name: 'หายาก',     stars: '★★★',  color: '#3f6fd0', enc: 0.25 },
  zodiac:   { name: 'ราศี',      stars: '★★★★',  color: '#7d4fd0', enc: 0, catch: 0.35 },   // see ZODIAC below
  legend:   { name: 'ตำนาน',     stars: '★★★★★', color: '#c98a10', enc: 0 },   // above the zodiac spirits (★★★★)
};
// Each family (named by its first form): its rarity, then the terms of each evolution step,
// [level, gym stone needed or nothing]. Only rare monsters need a stone from a gym.
//   common:   one evolution at Lv.20
//   uncommon: one evolution at Lv.30, or two at Lv.20 and Lv.30
//   rare:     Lv.20 + a gym stone (and Lv.30 + the Water Gym's stone for a second form)
const FAMILY = {
  lamb:     ['rare', [20, 'stone_rock'], [30, 'stone_water']],
  narwhal:  ['rare', [20, 'stone_rock'], [30, 'stone_water']],
  pangolin: ['rare', [20, 'stone_rock'], [30, 'stone_water']],
  beetle:   ['uncommon', [20], [30]],
  tortoise: ['uncommon', [20], [30]],
  moth:     ['uncommon', [20], [30]],
  frog: ['common', [20]], crab: ['common', [20]], duck: ['common', [20]], bat: ['common', [20]],
  rooster: ['common', [20]],
  snail: ['uncommon', [30]], buffalo: ['uncommon', [30]], gecko: ['uncommon', [30]],
  kite: ['rare', [20, 'stone_rock']], durian: ['rare', [20, 'stone_rock']],
  betta: ['common', [20]], hyacinth: ['common', [20]],
  firefly: ['uncommon', [30]], kingfisher: ['uncommon', [30]],
  swift: ['uncommon', [30]], fawn: ['uncommon', [30]],
  krathong: ['rare', [20, 'stone_water']],
  swallow: ['common', [20]], squirrel: ['common', [20]],
  cloud: ['uncommon', [30]], chime: ['uncommon', [30]],
  fox: ['rare', [20, 'stone_rock']],
};
for (const [first, [rarity, ...steps]] of Object.entries(FAMILY)) {
  let sp = first;
  for (let i = 0; sp; i++) {
    SPECIES[sp].rarity = rarity;
    const evo = SPECIES[sp].evolve;
    if (!evo) break;
    const [level, item] = steps[i];
    evo.level = level;
    if (item) evo.item = item; else delete evo.item;
    sp = evo.to;
  }
}
SPECIES.legend.rarity = 'legend';

// ---- The zodiac spirits (★★★★): cute but strong, no evolution. Either can appear in the
// tall grass of any stage, but only rarely (ZODIAC_CHANCE of wild encounters), a little above
// the zone's levels. They are hard to catch (the tier's "catch" multiplies the chance) and
// each turn there is a ZODIAC_FLEE chance that they float back up to the sky.
SPECIES.leo = { name: 'สิงห์สุริยา', type: 'fire', img: 'zodiac_fire_leo', rarity: 'zodiac',
                hp: 70, atk: 88, def: 66, spd: 82,
                moves: [[1, 'tackle'], [1, 'ember'], [1, 'star_roar'], [1, 'sun_crown']] };
SPECIES.pisces = { name: 'มีนดาราคู่', type: 'water', img: 'zodiac_water_pisces', rarity: 'zodiac',
                   hp: 78, atk: 72, def: 76, spd: 80,
                   moves: [[1, 'bubble'], [1, 'pond_splash'], [1, 'star_fall'], [1, 'twin_tide']] };
SPECIES.taurus = { name: 'พฤษภศิลาดาว', type: 'rock', img: 'zodiac_rock_taurus', rarity: 'zodiac',
                   hp: 86, atk: 80, def: 85, spd: 55,
                   moves: [[1, 'tackle'], [1, 'pebble'], [1, 'laurel_charge'], [1, 'earth_stars']] };
SPECIES.scorpio = { name: 'พิจิกอัสนี', type: 'electric', img: 'zodiac_electric_scorpio', rarity: 'zodiac',
                    hp: 66, atk: 86, def: 68, spd: 86,
                    moves: [[1, 'tackle'], [1, 'spark'], [1, 'star_sting'], [1, 'tail_thunder']] };
SPECIES.sagittarius = { name: 'ธนูวายุดารา', type: 'wind', img: 'zodiac_wind_sagittarius', rarity: 'zodiac',
                        hp: 66, atk: 88, def: 62, spd: 90,
                        moves: [[1, 'tackle'], [1, 'breeze'], [1, 'star_roar'], [1, 'star_arrow']] };
SPECIES.capricorn = { name: 'มกรหิมะดารา', type: 'ice', img: 'zodiac_ice_capricorn', rarity: 'zodiac',
                      hp: 82, atk: 76, def: 80, spd: 68,
                      moves: [[1, 'tackle'], [1, 'frost_breath'], [1, 'star_fall'], [1, 'aurora_horn']] };
const ZODIAC = ['leo', 'pisces', 'taurus', 'scorpio', 'sagittarius', 'capricorn'];

// ---- The sea monsters of Ao Dao Thale (stage 7). They live only late in the game, so they
// are as strong as an evolved form and do not evolve.
SPECIES.dugong = { name: 'พะยูนสาหร่าย', type: 'water', img: 'wild_water_dugong', rarity: 'rare',
                   hp: 90, atk: 62, def: 78, spd: 42,
                   moves: [[1, 'tackle'], [1, 'bubble'], [1, 'seagrass_wrap'], [30, 'tide_hug']] };
SPECIES.jelly = { name: 'แมงกะพรุนอัสนี', type: 'electric', img: 'wild_electric_jelly', rarity: 'common',
                  hp: 60, atk: 78, def: 56, spd: 74,
                  moves: [[1, 'tackle'], [1, 'spark'], [1, 'sting_shock'], [30, 'sea_spark']] };
SPECIES.conch = { name: 'สังข์วิญญาณ', type: 'ghost', img: 'wild_ghost_conch', rarity: 'uncommon',
                  hp: 66, atk: 72, def: 70, spd: 58,
                  moves: [[1, 'tackle'], [1, 'candle_wisp'], [1, 'conch_cry'], [30, 'spirit_wave']] };
SPECIES.hermit = { name: 'ปูเสฉวนศิลา', type: 'rock', img: 'wild_rock_hermit', rarity: 'common',
                   hp: 70, atk: 76, def: 84, spd: 40,
                   moves: [[1, 'tackle'], [1, 'pebble'], [1, 'claw_pinch'], [30, 'shell_crash']] };
// ---- The monsters of the Hot Springs Valley (stage 8): late-game, as strong as an evolved
// form, and they do not evolve.
SPECIES.fireback = { name: 'ไก่ฟ้าพญาลอ', type: 'fire', img: 'wild_fire_fireback', rarity: 'rare',
                     hp: 70, atk: 86, def: 62, spd: 84,
                     moves: [[1, 'tackle'], [1, 'ember'], [1, 'ember_peck'], [34, 'blaze_tail']] };
SPECIES.macaque = { name: 'ลิงแสมน้ำอุ่น', type: 'water', img: 'wild_water_macaque', rarity: 'uncommon',
                    hp: 78, atk: 66, def: 68, spd: 70,
                    moves: [[1, 'tackle'], [1, 'bubble'], [1, 'hot_splash'], [34, 'steam_geyser']] };
SPECIES.boar = { name: 'หมูป่าลาวา', type: 'rock', img: 'wild_rock_boar', rarity: 'common',
                 hp: 80, atk: 82, def: 80, spd: 44,
                 moves: [[1, 'tackle'], [1, 'pebble'], [1, 'lava_tusk'], [34, 'magma_rush']] };
SPECIES.mushroom = { name: 'เห็ดไอร้อน', type: 'leaf', img: 'wild_leaf_mushroom', rarity: 'common',
                     hp: 76, atk: 64, def: 72, spd: 52,
                     moves: [[1, 'tackle'], [1, 'vine_tangle'], [1, 'spore_steam'], [34, 'mycel_bloom']] };
// ---- The monsters of the Sunflower Fields (stage 9): late-game, and they do not evolve.
SPECIES.sunflower = { name: 'ทานตะวันน้อย', type: 'leaf', img: 'wild_leaf_sunflower', rarity: 'common',
                      hp: 74, atk: 70, def: 70, spd: 62,
                      moves: [[1, 'tackle'], [1, 'vine_tangle'], [1, 'sun_petal'], [38, 'solar_bloom']] };
SPECIES.bee = { name: 'ผึ้งหลวงลมทอง', type: 'wind', img: 'wild_wind_bee', rarity: 'uncommon',
                hp: 62, atk: 80, def: 58, spd: 92,
                moves: [[1, 'tackle'], [1, 'breeze'], [1, 'honey_sting'], [38, 'swarm_gale']] };
SPECIES.catsiam = { name: 'แมววิเชียรมาศ', type: 'normal', img: 'wild_normal_catsiam', rarity: 'rare',
                    hp: 72, atk: 84, def: 64, spd: 90,
                    moves: [[1, 'tackle'], [1, 'cat_claw'], [1, 'star_roar'], [38, 'lucky_pounce']] };
SPECIES.scarecrow = { name: 'หุ่นไล่กาหลอน', type: 'ghost', img: 'wild_ghost_scarecrow', rarity: 'uncommon',
                      hp: 80, atk: 76, def: 74, spd: 56,
                      moves: [[1, 'tackle'], [1, 'candle_wisp'], [1, 'straw_curse'], [38, 'crow_storm']] };
// ---- The monsters of the Frost Peak (stage 10): late-game, and they do not evolve.
SPECIES.owl = { name: 'นกเค้าทะเลหมอก', type: 'wind', img: 'wild_wind_owl', rarity: 'uncommon',
                hp: 70, atk: 78, def: 66, spd: 88,
                moves: [[1, 'tackle'], [1, 'breeze'], [1, 'mist_hoot'], [42, 'cloud_dive']] };
SPECIES.bear = { name: 'หมีควายน้ำค้างแข็ง', type: 'ice', img: 'wild_ice_bear', rarity: 'rare',
                 hp: 92, atk: 88, def: 76, spd: 54,
                 moves: [[1, 'tackle'], [1, 'frost_breath'], [1, 'frost_paw'], [42, 'blizzard_maul']] };
SPECIES.goral = { name: 'เลียงผาศิลา', type: 'rock', img: 'wild_rock_goral', rarity: 'common',
                  hp: 78, atk: 80, def: 86, spd: 60,
                  moves: [[1, 'tackle'], [1, 'pebble'], [1, 'cliff_butt'], [42, 'avalanche']] };
SPECIES.cherry = { name: 'ภูตนางพญาเสือโคร่ง', type: 'leaf', img: 'wild_leaf_cherry', rarity: 'common',
                   hp: 72, atk: 74, def: 70, spd: 76,
                   moves: [[1, 'tackle'], [1, 'vine_tangle'], [1, 'petal_drift'], [42, 'blossom_storm']] };
const ZODIAC_CHANCE = 0.01, ZODIAC_LEVEL_UP = 2, ZODIAC_FLEE = 0.10;

const STARTERS = ['lamb', 'narwhal', 'pangolin'];
// the species the professor asks you to collect (evolved forms do not count separately)
const GOAL_SPECIES = ['lamb', 'narwhal', 'pangolin', 'beetle', 'tortoise', 'moth'];
// the rival takes the starter that is weak to yours, so the first duel is winnable
const RIVAL_PICK = { lamb: 'pangolin', narwhal: 'lamb', pangolin: 'narwhal' };

// [species, weight]; levels are inclusive
const ENCOUNTERS = {
  west: { levels: [2, 4], table: [['beetle', 50], ['tortoise', 35], ['moth', 15]] },
  east: { levels: [3, 5], table: [['moth', 38], ['beetle', 20], ['tortoise', 15],
                                  ['lamb', 9], ['narwhal', 9], ['pangolin', 9]] },
  // Route 1 (stage 2): the second set of monsters lives here
  route_a: { levels: [5, 7],  table: [['rooster', 26], ['frog', 22], ['duck', 20], ['bat', 18], ['gecko', 14]] },
  route_b: { levels: [6, 8],  table: [['crab', 26], ['duck', 22], ['snail', 20], ['buffalo', 20], ['kite', 12]] },
  route_c: { levels: [8, 10], table: [['durian', 22], ['kite', 18], ['gecko', 16], ['buffalo', 14], ['snail', 10],
                                      ['beetle2', 8], ['tortoise2', 6], ['moth2', 6]] },
  // Route 2 (stage 3): stronger monsters, and some of them have already evolved
  route_d: { levels: [10, 12], table: [['rooster', 20], ['bat', 18], ['gecko', 18], ['kite', 14],
                                       ['beetle2', 16], ['moth2', 14], ['swallow', 14], ['squirrel', 12]] },
  route_e: { levels: [11, 13], table: [['duck', 22], ['crab', 20], ['frog', 18], ['tortoise2', 14],
                                       ['duck2', 9], ['crab2', 9], ['narwhal2', 8], ['swallow', 10]] },
  route_f: { levels: [12, 14], table: [['buffalo', 16], ['snail', 14], ['durian', 16], ['kite2', 10], ['gecko2', 10],
                                       ['rooster2', 10], ['bat2', 8], ['lamb2', 8], ['pangolin2', 8],
                                       ['squirrel', 10], ['cloud', 8], ['fox', 8]] },
  // Bang Bua town (stage 4)
  // the five floating-market monsters make up about half of what lives here
  route_g: { levels: [14, 16], table: [['betta', 16], ['hyacinth', 16], ['firefly', 14], ['kingfisher', 12],
                                       ['krathong', 8], ['duck2', 8], ['crab2', 8], ['frog2', 6], ['bat2', 6],
                                       ['gecko2', 6], ['kite2', 6], ['moth2', 6], ['beetle2', 6], ['chime', 10]] },
  route_h: { levels: [16, 18], table: [['krathong', 14], ['kingfisher', 12], ['firefly', 12], ['betta', 8],
                                       ['hyacinth', 8], ['buffalo2', 10], ['durian2', 10], ['snail2', 8],
                                       ['rooster2', 8], ['tortoise2', 8], ['narwhal2', 6], ['lamb2', 5],
                                       ['pangolin2', 5], ['beetle3', 3], ['moth3', 3], ['cloud', 8], ['chime', 8],
                                       ['fox', 8]] },
  // the ancient city ruins (stage 5): ghosts and stone, and many evolved forms
  route_i: { levels: [18, 21], table: [['moth2', 14], ['tortoise2', 14], ['snail', 12], ['gecko', 12], ['krathong', 12],
                                       ['kite', 12], ['firefly', 10], ['buffalo', 10], ['bat2', 10], ['durian', 8]] },
  route_j: { levels: [20, 24], table: [['kite2', 12], ['tortoise2', 12], ['moth2', 12], ['snail2', 10], ['buffalo2', 10],
                                       ['durian2', 10], ['krathong2', 8], ['gecko2', 8], ['beetle2', 8],
                                       ['tortoise3', 4], ['moth3', 4], ['beetle3', 4]] },
  // Doi Mok Yen (stage 6): tea terraces, then the misty pine forest; mostly evolved forms
  route_k: { levels: [24, 27], table: [['swift', 12], ['gecko2', 14], ['firefly2', 12], ['kite2', 12], ['bat2', 12], ['durian2', 10],
                                       ['hyacinth2', 10], ['rooster2', 10], ['snail2', 10], ['beetle2', 8],
                                       ['swallow2', 12], ['squirrel2', 12], ['cloud', 10], ['chime', 10]] },
  route_l: { levels: [26, 30], table: [['fawn', 4], ['swift', 10], ['swift2', 3], ['moth2', 12], ['kite2', 12], ['tortoise2', 12], ['gecko2', 10], ['firefly2', 10],
                                       ['kingfisher2', 10], ['buffalo2', 10], ['krathong2', 8],
                                       ['beetle3', 5], ['moth3', 5], ['tortoise3', 5],
                                       ['swallow2', 10], ['squirrel2', 10], ['cloud2', 8], ['chime2', 8], ['fox2', 8]] },
  // Ao Dao Thale (stage 7): the four sea monsters, with some evolved forms
  route_m: { levels: [28, 31], table: [['swift', 8], ['jelly', 16], ['hermit', 16], ['conch', 10], ['dugong', 6], ['crab2', 10],
                                       ['duck2', 10], ['betta2', 10], ['kingfisher2', 8], ['tortoise2', 6], ['narwhal2', 4]] },
  route_n: { levels: [30, 33], table: [['swift2', 6], ['hermit', 14], ['jelly', 14], ['conch', 12], ['dugong', 8], ['krathong2', 8],
                                       ['kite2', 8], ['buffalo2', 8], ['tortoise3', 5], ['moth3', 5], ['beetle3', 4],
                                       ['narwhal3', 4]] },
  // the Hot Springs Valley (stage 8): the four hot-spring monsters, with some evolved forms
  route_o: { levels: [32, 35], table: [['macaque', 14], ['mushroom', 14], ['boar', 12], ['fireback', 4], ['frog2', 10],
                                       ['kingfisher2', 8], ['durian2', 8], ['snail2', 8], ['fawn', 3]] },
  route_p: { levels: [34, 37], table: [['boar', 14], ['macaque', 12], ['mushroom', 12], ['fireback', 6], ['kingfisher2', 8],
                                       ['tortoise3', 5], ['moth3', 5], ['beetle3', 5], ['swift2', 5]] },
  // the Sunflower Fields (stage 9): the four field monsters, with some evolved forms
  route_q: { levels: [38, 41], table: [['sunflower', 16], ['bee', 14], ['scarecrow', 10], ['catsiam', 4], ['rooster2', 10],
                                       ['buffalo2', 10], ['durian2', 8], ['swift2', 6], ['fawn', 3]] },
  route_r: { levels: [40, 43], table: [['scarecrow', 14], ['bee', 12], ['sunflower', 12], ['catsiam', 6], ['boar', 8],
                                       ['macaque', 6], ['kite2', 8], ['moth3', 5], ['beetle3', 5], ['fireback', 3]] },
  // the Frost Peak (stage 10): the four peak monsters, with the cold-loving ones from before
  route_s: { levels: [42, 45], table: [['goral', 16], ['cherry', 16], ['owl', 12], ['bear', 4], ['fawn2', 8],
                                       ['swift2', 8], ['tortoise3', 6], ['snail2', 6], ['moth3', 4]] },
  route_t: { levels: [44, 47], table: [['owl', 14], ['cherry', 12], ['goral', 12], ['bear', 7], ['fawn2', 8],
                                       ['bee', 6], ['scarecrow', 6], ['boar', 6], ['beetle3', 5], ['kite2', 4]] },
};
// the rival's team for the rematch at the end of Route 1: [species, level]; "starter2" is
// the first evolution of the starter he took
const RIVAL_REMATCH = [['rooster', 9], ['starter2', 10]];

// The Rock Gym on Route 1. Two trainers stand in the way of the leader; beating the leader
// gives the badge that opens the road to stage 3. team: [species, level]
const GYM = {
  hiker:  { name: 'นักปีนเขาภูผา',   flag: 'gym1',   team: [['snail', 8], ['buffalo', 9]] },
  kid:    { name: 'นักสำรวจน้องแก้ว', flag: 'gym2',   team: [['tortoise', 10], ['crab', 10]] },
  leader: { name: 'หัวหน้ายิมศิลา',   flag: 'badge1', team: [['snail', 11], ['buffalo', 12], ['tortoise2', 13]] },
};
// The Water Gym in Bang Bua (stage 4). Two trainers stand on the bridges over the canals
// in its hall; beating the leader gives the second badge. team: [species, level]
const GYM2 = {
  swimmer: { name: 'นักว่ายน้ำน้องปลา', flag: 'g2a',    team: [['duck2', 15], ['crab2', 16]] },
  rower:   { name: 'ฝีพายลุงเรือ',      flag: 'g2b',    team: [['betta', 16], ['crab2', 16], ['duck2', 17]] },
  leader:  { name: 'หัวหน้ายิมวารี',     flag: 'badge2', team: [['betta', 18], ['crab2', 18], ['duck2', 19], ['narwhal3', 20]] },
};

// The Thunder Gym on Doi Mok Yen (stage 6). Two trainers stand in the gaps of the rows of
// lantern posts in its hall; beating the leader gives the third badge. team: [species, level]
const GYM3 = {
  climber: { name: 'ไกด์ดอยพี่หมอก',     flag: 'g3a',    team: [['gecko2', 27], ['tortoise2', 27], ['beetle2', 28]] },
  picker:  { name: 'สาวเก็บชาน้องใบชา',  flag: 'g3b',    team: [['firefly2', 28], ['hyacinth2', 28], ['gecko2', 29]] },
  leader:  { name: 'หัวหน้ายิมอัสนี',     flag: 'badge3', team: [['gecko2', 30], ['firefly2', 31], ['kite2', 31], ['beetle3', 33]] },
};
// Trainers on the way up Doi Mok Yen
const DOI_TRAINERS = {
  rower: { name: 'ลุงเรือขึ้นดอย',     flag: 'r6t1', team: [['crab2', 25], ['duck2', 25], ['betta2', 26]] },
  kid:   { name: 'นักดูดาวน้องฟ้า',   flag: 'r6t2', team: [['moth2', 27], ['kite2', 27], ['firefly2', 28]] },
};

// Stage 7: the trainers on the bay, and the rival's team at the end of the beach
const BAY_TRAINERS = {
  fisher:  { name: 'ชาวประมงลุงคลื่น',   flag: 'r7t1', team: [['dugong', 30], ['crab2', 31], ['betta2', 31]] },
  swimmer: { name: 'นักดำน้ำน้องปะการัง', flag: 'r7t2', team: [['jelly', 31], ['conch', 31], ['duck2', 32]] },
};
const RIVAL_BAY = [['kite2', 32], ['betta2', 32], ['hermit', 33], ['rooster2', 33], ['starter3', 35]];
// Stage 8: the Fire Gym and the trainers of the valley
const GYM4 = {
  cook:   { name: 'ลุงต้มไข่ธารร้อน',   flag: 'g4a',    team: [['frog2', 34], ['kingfisher2', 34], ['fireback', 35]] },
  ranger: { name: 'เจ้าหน้าที่อุทยานน้องเพลิน', flag: 'g4b', team: [['boar', 35], ['durian2', 35], ['mushroom', 36]] },
  leader: { name: 'หัวหน้ายิมเพลิง',    flag: 'badge4', team: [['kingfisher2', 37], ['frog2', 37], ['boar', 38], ['fireback', 38], ['lamb3', 40]] },
};
// Stage 9: the trainers of the Sunflower Fields, and the rival's full team at the far end
// Stage 10: the trainers of the Frost Peak, and the Peak Guardian at the far end
const PEAK_TRAINERS = {
  hiker:   { name: 'นักเดินป่าลุงหนาว', flag: 'r10t1', team: [['goral', 43], ['tortoise3', 43], ['owl', 44]] },
  climber: { name: 'นักปีนผาสาวน้ำค้าง', flag: 'r10t2', team: [['cherry', 44], ['fawn2', 44], ['bear', 45]] },
};
const GUARDIAN_PEAK = [['owl', 46], ['goral', 46], ['fawn2', 47], ['cherry', 47], ['bee', 47], ['bear', 49]];
const FIELD_TRAINERS = {
  farmer: { name: 'ลุงชาวไร่ทานตะวัน', flag: 'r9t1', team: [['boar', 39], ['catsiam', 40], ['sunflower', 40]] },
  kid:    { name: 'เด็กเลี้ยงผึ้งน้องน้ำผึ้ง', flag: 'r9t2', team: [['bee', 40], ['mushroom', 40], ['swift2', 41]] },
};
const RIVAL_FIELD = [['kite2', 42], ['betta2', 42], ['hermit', 43], ['fireback', 43], ['scarecrow', 44], ['starter3', 46]];
const SPRING_TRAINERS = {
  hiker:  { name: 'นักเดินป่าแช่น้ำร้อน', flag: 'r8t1', team: [['snail2', 33], ['tortoise2', 33], ['boar', 34]] },
  picker: { name: 'สาวเก็บเห็ดน้องหอม', flag: 'r8t2', team: [['mushroom', 34], ['hyacinth2', 34], ['macaque', 35]] },
};

// Trainers along Route 2 (stage 3): each fights once, when spoken to.
const ROUTE2_TRAINERS = {
  hiker: { name: 'นักเดินป่าผาหิน', flag: 'r2t1', team: [['snail2', 12], ['buffalo', 13]] },
  kid:   { name: 'เด็กตกปลาริมบึง', flag: 'r2t2', team: [['duck', 12], ['crab2', 13], ['frog2', 13]] },
};
// The rival's final team at the end of Route 2; "starter3" is the last form of his starter.
// Beating it clears stage 3.
const RIVAL_FINAL = [['kite2', 14], ['rooster2', 15], ['starter3', 16]];
// Stage 5: the trainers in the ruins, and the rival's team at the old city gate
const RUINS_TRAINERS = {
  digger: { name: 'นักโบราณคดีศิลป์', flag: 'r5t1', team: [['snail2', 20], ['tortoise2', 21], ['kite', 21]] },
  herder: { name: 'เด็กเลี้ยงควายต้นข้าว', flag: 'r5t2', team: [['buffalo', 20], ['rooster2', 21], ['buffalo2', 22]] },
};
const RIVAL_RUINS = [['kite2', 23], ['rooster2', 23], ['betta2', 24], ['starter3', 26]];
// Items in the bag. kind "ball" catches wild monsters (rate multiplies the catch chance);
// kind "heal" restores hit points in battle. price is in gold coins.
const ITEMS = {
  capsule:     { name: 'แคปซูล',     kind: 'ball', rate: 1,   price: 60,
                 desc: 'จับมอนสเตอร์ป่า ทำให้อ่อนแรงก่อนจะจับง่ายขึ้น' },
  capsule_gold:{ name: 'แคปซูลทอง',  kind: 'ball', rate: 1.6, price: 180,
                 desc: 'จับติดง่ายกว่าแคปซูลธรรมดามาก' },
  potion:      { name: 'ยา',          kind: 'heal', heal: 20,  price: 50,
                 desc: 'ฟื้นพลังชีวิต 20 แต้ม' },
  potion_plus: { name: 'ยาชั้นดี',     kind: 'heal', heal: 60,  price: 150,
                 desc: 'ฟื้นพลังชีวิต 60 แต้ม' },
  // gym stones: rare monsters need one to evolve. Each gym's leader gives some; once you hold
  // the gym's badge ("need"), shops sell them too.
  stone_rock:  { name: 'หินวิวัฒน์ศิลา', kind: 'stone', price: 1200, need: 'badge1',
                 desc: 'มอนสเตอร์หายากใช้วิวัฒนาการร่างแรก' },
  stone_water: { name: 'หินวิวัฒน์วารี', kind: 'stone', price: 2000, need: 'badge2',
                 desc: 'มอนสเตอร์หายากใช้วิวัฒนาการ (กระทงผี, ร่างที่ 2)' },
};
const SHOP_STOCK = ['capsule', 'capsule_gold', 'potion', 'potion_plus', 'stone_rock', 'stone_water'];
const GYM_STONES = 3;      // stones each gym leader gives
// Gold: a new game starts with GOLD_START; old saves without gold get the same amount.
// Beating a wild monster pays its level x GOLD_WILD; beating a trainer pays the sum of the
// team's levels x GOLD_TRAINER.
const GOLD_START = 300, GOLD_WILD = 6, GOLD_TRAINER = 12.5;      // halved from 12 / 25
const ENCOUNTER_CHANCE = 0.13;

// ---- Shiny monsters: a wild monster may, rarely, come in special colours (✦).
// "?shiny=1" in the address makes every wild monster shiny (for testing).
const SHINY_CHANCE = 1 / 300;

// ---- The monster book: rewards for the number of different monsters caught.
// [how many, [[item or 'gold', amount], ...], what it says]
const DEX_REWARDS = [
  [10, [['capsule', 10]], 'แคปซูล 10 ลูก'],
  [20, [['capsule_gold', 5], ['gold', 2000]], 'แคปซูลทอง 5 ลูก และเหรียญทอง 2000 ทอง'],
  [30, [['potion_plus', 10], ['stone_rock', 1], ['stone_water', 1]], 'ยาชั้นดี 10 ขวด หินวิวัฒน์ศิลาและวารีอย่างละก้อน'],
  [40, [['capsule_gold', 10], ['gold', 5000]], 'แคปซูลทอง 10 ลูก และเหรียญทอง 5000 ทอง'],
  [50, [['potion_plus', 15], ['capsule_gold', 10], ['gold', 8000]], 'ยาชั้นดี 15 ขวด แคปซูลทอง 10 ลูก และเหรียญทอง 8000 ทอง'],
  [60, [['capsule_gold', 20], ['gold', 15000]], 'แคปซูลทอง 20 ลูก และเหรียญทอง 15000 ทอง'],
];

// ---- The Challenge Tower (opens with the Fire Gym's badge): one trainer per floor, no top floor.
// Every 5th floor is a boss; checkpoints let a new run start at floor 1, 6, 11, ...
const TOWER = {
  level: (f) => Math.min(55, 34 + f),                     // the foes' level on floor f
  size: (f) => Math.min(6, f < 10 ? 3 : f < 20 ? 4 : f < 30 ? 5 : 6),
  gold: (f) => 100 + 20 * f,                              // on top of the usual prize money
  // boss rewards, the first time a floor is cleared: every 5th floor, and more every 10th
  boss5: [['capsule_gold', 2], ['potion_plus', 3]], boss5Text: 'แคปซูลทอง 2 ลูก และยาชั้นดี 3 ขวด',
  boss10: [['stone_rock', 1], ['stone_water', 1], ['gold', 2000]], boss10Text: 'หินวิวัฒน์ศิลาและวารีอย่างละก้อน และเหรียญทอง 2000 ทอง',
  titles: ['นักสู้หอคอย', 'จอมยุทธ์พเนจร', 'นักล่ามอนสเตอร์', 'ศิษย์สำนักหอคอย', 'นักผจญภัย'],
  sheets: ['chars/npc_gym_hiker', 'chars/npc_gym_kid', 'chars/npc_gym2_rower', 'chars/npc_gym2_swimmer',
           'chars/npc_gym3_picker', 'chars/npc_gym3_climber', 'chars/npc_gym4_cook', 'chars/npc_gym4_ranger'],
  bossSheets: ['chars/npc_gym_leader', 'chars/npc_gym2_leader', 'chars/npc_gym3_leader', 'chars/npc_gym4_leader'],
};

// ---- Daily missions: three each day (the same three for everyone on that day), reset at midnight.
const DAILY = {
  kinds: [
    { kind: 'catch', need: 3, text: 'จับมอนสเตอร์ 3 ตัว' },
    { kind: 'wild', need: 6, text: 'ชนะมอนสเตอร์ป่า 6 ครั้ง' },
    { kind: 'type', need: 3, text: 'ชนะมอนสเตอร์ธาตุ{T} 3 ตัว' },
    { kind: 'move', need: 8, text: 'ใช้ท่าธาตุ{T} 8 ครั้ง' },
    { kind: 'steps', need: 400, text: 'เดิน 400 ก้าว' },
  ],
  types: ['fire', 'water', 'leaf', 'electric', 'rock', 'ghost', 'normal'],
  rewards: [['gold', 400, 'เหรียญทอง 400 ทอง'], ['capsule', 4, 'แคปซูล 4 ลูก'], ['potion', 4, 'ยา 4 ขวด'],
            ['capsule_gold', 1, 'แคปซูลทอง 1 ลูก'], ['potion_plus', 1, 'ยาชั้นดี 1 ขวด']],
  bonus: [['capsule_gold', 3], ['potion_plus', 2], ['gold', 500]],
  bonusText: 'แคปซูลทอง 3 ลูก ยาชั้นดี 2 ขวด และเหรียญทอง 500 ทอง',
};

// ---- Seasonal event: the Loy Krathong festival (full moon of the 12th Thai month,
// 24 November 2026). It runs for about two weeks around the night itself; "?event=loykrathong"
// in the address turns it on at any time (for testing), "?event=off" turns it off.
const LOY_KRATHONG = {
  name: 'เทศกาลลอยกระทง', flag: 'lk26',
  start: new Date(2026, 10, 17), end: new Date(2026, 11, 1),     // 17 Nov - 30 Nov 2026 (local time)
  ghosts: 3,                     // ghost krathongs to beat or catch for the quest
  ghostChance: 0.2,              // share of wild encounters that are ghost krathongs during the event
  gifts: [['capsule', 5, 'แคปซูล 5 ลูก'], ['potion', 5, 'ยา 5 ขวด'], ['capsule_gold', 2, 'แคปซูลทอง 2 ลูก'],
          ['potion_plus', 2, 'ยาชั้นดี 2 ขวด'], ['gold', 500, 'เหรียญทอง 500 ทอง']],
  wishes: [['ขอให้โชคดีมีชัย', 'capsule_gold', 3, 'แคปซูลทอง 3 ลูก'],
           ['ขอให้แข็งแรงทั้งทีม', 'potion_plus', 3, 'ยาชั้นดี 3 ขวด'],
           ['ขอให้ร่ำรวยเงินทอง', 'gold', 1000, 'เหรียญทอง 1000 ทอง']],
};
// Is a seasonal event on? "?event=<name>" turns one on (and the others off), "?event=off" all off.
function eventOn(name, ev) {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('event') : null;
  if (q) return q === name;
  const now = new Date();
  return now >= ev.start && now < ev.end;
}
function loyKrathongOn() { return eventOn('loykrathong', LOY_KRATHONG); }

// ---- Seasonal event: Christmas, all of December 2026 ("?event=christmas" to test).
// Uncle Krit has lost five wrapped presents across the land; find them all for a reward.
const CHRISTMAS = {
  name: 'เทศกาลคริสต์มาส', flag: 'xm26',
  start: new Date(2026, 11, 1), end: new Date(2027, 0, 1),        // 1 - 31 Dec 2026 (local time)
  iceChance: 0.15,               // share of wild encounters that are snow fawns during the event
  // where the lost presents are: [map, column, row, where it is said to be]
  boxes: [['village', 2, 12, 'หมู่บ้านต้นกล้า'], ['route1', 4, 7, 'เส้นทางที่ 1'], ['route2', 26, 3, 'เส้นทางที่ 2'],
          ['town', 21, 7, 'ตลาดน้ำบางบัว'], ['ruins', 22, 13, 'ซากเมืองโบราณ']],
  gifts: [['capsule', 5, 'แคปซูล 5 ลูก'], ['potion', 5, 'ยา 5 ขวด'], ['capsule_gold', 2, 'แคปซูลทอง 2 ลูก'],
          ['potion_plus', 2, 'ยาชั้นดี 2 ขวด'], ['gold', 800, 'เหรียญทอง 800 ทอง']],
  santa: [12, 11], tree: [11, 11],                                  // in the village square
};
function christmasOn() { return eventOn('christmas', CHRISTMAS); }
const PARTY_MAX = 6;
