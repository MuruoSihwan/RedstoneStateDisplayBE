import { MODE } from "./mode.js";

export { MODE };

export const RENDERER = MODE.renderer;
export const IS_TEXT = RENDERER === "text";

// ── 基础度量 ────────────────────────────────────────────────────────
export const PX_PER_BLOCK = 37.5;
export const CELL_PX = 16;
export const GLYPH_SCALE = 2.34375;
export const GLYPH_PX = 0.0625;
export const LABEL_HEIGHT = 0.126;
export const EYE_HEIGHT = 1.62;
export const MAX_BLOCK_Y_ABOVE_FEET = EYE_HEIGHT - LABEL_HEIGHT;
export const LABEL_ROTATION = { x: 90, y: 180, z: 0 };
export const LABEL_COLOR = { red: 1, green: 1, blue: 1, alpha: 1 };
export const TRANSPARENT = { red: 0, green: 0, blue: 0, alpha: 0 };

// ── E8 字形页码位 ──────────────────────────────────────────────────
export const GLYPH_PAGE = "glyph_E8.png";
export const WIRE_GLYPH_BASE = 0xe800;
export const GLYPH_BASE = 0xe810;
export const SENSOR_GLYPH_BASE = { normal: 0xe840, inverted: 0xe850 };
export const PLATE_GLYPH_BASE = { weighted: 0xe860, normalOff: 0xe870, normalOn: 0xe871 };
export const LEVER_GLYPH_BASE = 0xe872;
export const HOPPER_GLYPH_BASE = 0xe876;
export const TRIPWIRE_GLYPH_BASE = 0xe880;
export const TRIPWIRE_HOOK_GLYPH_BASE = 0xe88c;
export const SCAFFOLDING_GLYPH_BASE = 0xe88d;

// ── 方向 ────────────────────────────────────────────────────────────
export const DIRECTION_ORDER = ["north", "south", "east", "west"];
export const DIR_ROTATION_DEG = { north: 180, south: 0, east: 270, west: 90 };
export const GROUP_SIZE = 12;

// ── 原版字体布局 ────────────────────────────────────────────────────
export const TEXT_SCALE = 1.5066964285714286;
export const TEXT_BLOCK_PER_PX = 0.04017857142857143;
export const TEXT_INK_CENTER_FROM_ANCHOR_PX = { x: -0.5, y: 3.5 };
export const TEXT_INK_PX = { w: 5, h: 7 };
export const TEXT_TARGET_PX = { x: 3.0, y: 3.5 };
export const TEXT_REGION_PX = { w: 4, h: 5 };
export const TEXT_BLUE_PX = { x0: 1, y0: 1, x1: 4, y1: 5 };
export const TEXT_SHIFT_GRID = { x: 0, y: 0 };
export const TEXT_REF_UP = "output";
export const TEXT_ROTATE_WITH_DIRECTION = true;
export const TEXT_COLOR_LIT = { red: 1, green: 0, blue: 0, alpha: 1 };
export const TEXT_COLOR_OFF = { red: 88 / 255, green: 0, blue: 0, alpha: 1 };
export const TEXT_SYMBOL_DELAY = ["1", "2", "3", "4"];
export const TEXT_SYMBOL_COMPARE = "^";
export const TEXT_SYMBOL_SUBTRACT = "-";
export const TEXT_SYMBOL_SHIFT_INK = { "1": 0, "2": 0, "3": 0, "4": 0, "^": 0.25, "-": 0 };

// ── 红石线 ──────────────────────────────────────────────────────────
export const WIRE_TYPES = ["minecraft:redstone_wire"];
export const WIRE_GLYPH_SCALE = 0.78125;
export const WIRE_GLYPH_OFFSET = { x: 0.4795, y: 0.017, z: 0.458 };
export const WIRE_TEXT_MODES = {
	small: {
		scale: 0.35795454545454547,
		offset: { x: 0.5047727272727273, y: 0.017, z: 0.4665909090909091 },
		padZero: true,
		background: "none",
	},
	large: {
		scale: 0.7159090909090909,
		offset: { x: 0.5095454545454545, y: 0.017, z: 0.43318181818181817 },
		padZero: true,
		background: "none",
	},
	background: {
		scale: 0.6696428571428571,
		offset: { x: 0.5, y: 0.017, z: 0.4285714285714286 },
		padZero: true,
		background: "byPower",
	},
};
export const WIRE_TEXT_DEFAULT_MODE = "background";
export const POWER_BG = [
	[77, 0, 0], [112, 0, 0], [122, 0, 0], [133, 0, 0],
	[143, 0, 0], [153, 0, 0], [163, 0, 0], [173, 0, 0],
	[184, 0, 0], [194, 0, 0], [204, 0, 0], [214, 0, 0],
	[224, 0, 0], [235, 7, 0], [245, 28, 0], [255, 51, 0],
];

// ── 中继器 / 比较器 ─────────────────────────────────────────────────
export const REPEATER_TYPES = [
	"minecraft:unpowered_repeater",
	"minecraft:powered_repeater",
];
export const COMPARATOR_TYPES = [
	"minecraft:unpowered_comparator",
	"minecraft:powered_comparator",
];

// ── 阳光传感器 ──────────────────────────────────────────────────────
export const SENSOR_TYPES = [
	"minecraft:daylight_detector",
	"minecraft:daylight_detector_inverted",
];
export const SENSOR_GLYPH_SCALE = 0.78125;
export const SENSOR_GLYPH_OFFSET = { x: 0.4795, y: 0.376, z: 0.458 };
export const SENSOR_TEXT_SCALE = 0.6443181818181819;
export const SENSOR_TEXT_OFFSET = { x: 0.5085909090909091, y: 0.376, z: 0.43986363636363635 };
export const SENSOR_TEXT_COLORS = [
	{ red: 88 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 112 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 122 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 133 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 143 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 153 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 163 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 173 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 184 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 194 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 204 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 214 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 224 / 255, green: 0, blue: 0, alpha: 1 },
	{ red: 235 / 255, green: 7 / 255, blue: 0, alpha: 1 },
	{ red: 245 / 255, green: 28 / 255, blue: 0, alpha: 1 },
	{ red: 1, green: 51 / 255, blue: 0, alpha: 1 },
];

// ── 压力板 ──────────────────────────────────────────────────────────
export const PLATE_NORMAL_TYPES = [
	"minecraft:wooden_pressure_plate",
	"minecraft:spruce_pressure_plate",
	"minecraft:birch_pressure_plate",
	"minecraft:jungle_pressure_plate",
	"minecraft:acacia_pressure_plate",
	"minecraft:dark_oak_pressure_plate",
	"minecraft:mangrove_pressure_plate",
	"minecraft:cherry_pressure_plate",
	"minecraft:pale_oak_pressure_plate",
	"minecraft:poplar_pressure_plate",
	"minecraft:bamboo_pressure_plate",
	"minecraft:crimson_pressure_plate",
	"minecraft:warped_pressure_plate",
	"minecraft:stone_pressure_plate",
	"minecraft:polished_blackstone_pressure_plate",
];
export const PLATE_WEIGHTED_TYPES = [
	"minecraft:light_weighted_pressure_plate",
	"minecraft:heavy_weighted_pressure_plate",
];
export const PLATE_TYPES = [...PLATE_NORMAL_TYPES, ...PLATE_WEIGHTED_TYPES];
export const OPTIONAL_TYPES = ["minecraft:poplar_pressure_plate"];
export const PLATE_LABEL_Y_UP = 0.0635;
export const PLATE_LABEL_Y_DOWN = 0.03225;
export const PLATE_WEIGHTED_SCALE = 1.5625;
export const PLATE_NORMAL_SCALE = 2.34375;
export const PLATE_WEIGHTED_ANCHOR = { x: 0.4583333333333333, z: 0.3333333333333333 };
export const PLATE_NORMAL_ANCHOR = { x: 0.4375, z: 0.25 };
export const PLATE_TEXT_SCALE = 0.8890422077922079;
export const PLATE_TEXT_ANCHOR = { x: 0.5118538961038961, z: 0.41702272727272727 };
export const PLATE_TEXT_OFF = "OFF";
export const PLATE_TEXT_ON = "ON";

// ── 拉杆 ────────────────────────────────────────────────────────────
export const LEVER_TYPES = ["minecraft:lever"];
export const LEVER_SCALE = 2.34375;
export const LEVER_PX_TO_BLOCK = 0.0625;
export const LEVER_FACE_DISTANCE = 0.1885;
export const LEVER_GLYPH_OFFSET = { sideOff: 0, sideOn: 1, flatOff: 2, flatOn: 3 };
export const LEVER_ORIENTATIONS = {
	north: {
		kind: "side", rotation: { x: 0, y: 0, z: 0 },
		normal: { x: 0, y: 0, z: -1 }, right: { x: -1, y: 0, z: 0 }, up: { x: 0, y: 1, z: 0 },
	},
	south: {
		kind: "side", rotation: { x: 0, y: 180, z: 0 },
		normal: { x: 0, y: 0, z: 1 }, right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 1, z: 0 },
	},
	east: {
		kind: "side", rotation: { x: 0, y: 270, z: 0 },
		normal: { x: 1, y: 0, z: 0 }, right: { x: 0, y: 0, z: -1 }, up: { x: 0, y: 1, z: 0 },
	},
	west: {
		kind: "side", rotation: { x: 0, y: 90, z: 0 },
		normal: { x: -1, y: 0, z: 0 }, right: { x: 0, y: 0, z: 1 }, up: { x: 0, y: 1, z: 0 },
	},
	up_east_west: {
		kind: "flat", rotation: { x: 90, y: 180, z: 0 },
		normal: { x: 0, y: 1, z: 0 }, right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 0, z: -1 },
	},
	up_north_south: {
		kind: "flat", rotation: { x: 90, y: 90, z: 0 },
		normal: { x: 0, y: 1, z: 0 }, right: { x: 0, y: 0, z: 1 }, up: { x: 1, y: 0, z: 0 },
	},
	down_east_west: {
		kind: "flat", rotation: { x: 270, y: 180, z: 0 },
		normal: { x: 0, y: -1, z: 0 }, right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 0, z: 1 },
	},
	down_north_south: {
		kind: "flat", rotation: { x: 270, y: 90, z: 0 },
		normal: { x: 0, y: -1, z: 0 }, right: { x: 0, y: 0, z: 1 }, up: { x: -1, y: 0, z: 0 },
	},
};
export const LEVER_FALLBACK_DIRECTION = "down_east_west";
export const LEVER_DIRECTION_BY_NUM = [
	"down_east_west", "east", "west", "south", "north", "up_north_south", "up_east_west", "down_north_south",
];
export const LEVER_TEXT_SYMBOL = "\u258c";
export const LEVER_TEXT_SCALE = 1.1752232142857144;
export const LEVER_TEXT_BLOCK_PER_PX = 0.031339285714285715;
export const LEVER_TEXT_INK_CENTER_FROM_ANCHOR_PX = { x: 0, y: 4 };
export const LEVER_TEXT_ORIENTATIONS = {
	north: { rotation: { x: 0, y: 0, z: 0 }, right: { x: -1, y: 0, z: 0 }, up: { x: 0, y: 1, z: 0 } },
	south: { rotation: { x: 0, y: 180, z: 0 }, right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 1, z: 0 } },
	east: { rotation: { x: 0, y: 270, z: 0 }, right: { x: 0, y: 0, z: -1 }, up: { x: 0, y: 1, z: 0 } },
	west: { rotation: { x: 0, y: 90, z: 0 }, right: { x: 0, y: 0, z: 1 }, up: { x: 0, y: 1, z: 0 } },
	up_east_west: { rotation: { x: 90, y: 90, z: 0 }, right: { x: 0, y: 0, z: 1 }, up: { x: 1, y: 0, z: 0 } },
	up_north_south: { rotation: { x: 90, y: 180, z: 0 }, right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 0, z: -1 } },
	down_east_west: { rotation: { x: 270, y: 90, z: 0 }, right: { x: 0, y: 0, z: 1 }, up: { x: -1, y: 0, z: 0 } },
	down_north_south: { rotation: { x: 270, y: 180, z: 0 }, right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 0, z: 1 } },
};

// ── 漏斗 ────────────────────────────────────────────────────────────
export const HOPPER_TYPES = ["minecraft:hopper"];
export const HOPPER_DIRECTION_ORDER = ["down", "north", "south", "west", "east"];
export const HOPPER_FACING_BY_NUM = { 0: "down", 2: "north", 3: "south", 4: "west", 5: "east" };
export const HOPPER_FALLBACK_DIRECTION = "down";
export const HOPPER_SCALE = 2.34375;
export const HOPPER_PX_TO_BLOCK = 0.0625;
export const HOPPER_LABEL_Y = 0.6885;
export const HOPPER_ANCHOR = { x: 0.4375, z: 0.25 };
export const HOPPER_TEXT_SCALE = 2.5885044642857142;
export const HOPPER_TEXT_BLOCK_PER_PX = 0.06902678571428571;
export const HOPPER_TEXT_LOCKED_COLOR = { red: 168 / 255, green: 0, blue: 0, alpha: 1 };
export const HOPPER_TEXT_UNLOCKED_COLOR = { red: 168 / 255, green: 168 / 255, blue: 0, alpha: 1 };
export const HOPPER_TEXT_DOWN = "v\n> <\n^";
export const HOPPER_TEXT_DOWN_LINE_GAP_HEIGHT = -4;
export const HOPPER_TEXT_BASE_LINE_HEIGHT_PX = 10;
export const HOPPER_TEXT_DOWN_LINE_COUNT = 3;
export const HOPPER_TEXT_DOWN_LABEL_Y = 0.4385;
const HOPPER_TEXT_BASE_ORIENTATION = {
	rotation: LABEL_ROTATION, right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 0, z: -1 },
};
const HOPPER_TEXT_ROT90_ORIENTATION = {
	rotation: { x: 90, y: 90, z: 0 }, right: { x: 0, y: 0, z: 1 }, up: { x: 1, y: 0, z: 0 },
};
export const HOPPER_TEXT_SIDE = {
	east: { text: ">>", ...HOPPER_TEXT_BASE_ORIENTATION },
	west: { text: "<<", ...HOPPER_TEXT_BASE_ORIENTATION },
	north: { text: "<<", ...HOPPER_TEXT_ROT90_ORIENTATION },
	south: { text: ">>", ...HOPPER_TEXT_ROT90_ORIENTATION },
};

// ── 绊线 / 绊线钩 ───────────────────────────────────────────────────
export const TRIPWIRE_TYPES = ["minecraft:trip_wire"];
export const TRIPWIRE_HOOK_TYPES = ["minecraft:tripwire_hook"];
export const TRIPWIRE_SHAPE_ORDER = [
	"north_west", "north_east", "south_west", "south_east",
	"north_east_west", "south_east_west", "north_south_west", "north_south_east",
	"north_south", "east_west", "north_south_east_west", "empty",
];
export const TRIPWIRE_CONNECTION_BITS = { north: 1, east: 2, south: 4, west: 8 };
export const TRIPWIRE_HOOK_FACING_NEEDED = { north: "south", east: "west", south: "north", west: "east" };
export const TRIPWIRE_HOOK_DIRECTION_BY_NUM = { 0: "south", 1: "west", 2: "north", 3: "east" };
export const TRIPWIRE_SHAPE_BY_MASK = {
	0: "north_south", 1: "north_south", 2: "east_west", 3: "north_east",
	4: "north_south", 5: "north_south", 6: "south_east", 7: "north_south_east",
	8: "east_west", 9: "north_west", 10: "east_west", 11: "north_east_west",
	12: "south_west", 13: "north_south_west", 14: "south_east_west", 15: "north_south_east_west",
};
export const TRIPWIRE_SCALE = 1.171875;
export const TRIPWIRE_PX_TO_BLOCK = 0.03125;
export const TRIPWIRE_ANCHOR = { x: 0.484375, y: 0.21975, z: 0.390625 };
export const TRIPWIRE_DOUBLE_SIDED = true;

export const TRIPWIRE_HOOK_FALLBACK_DIRECTION = "south";
export const TRIPWIRE_HOOK_SUPPORT_DIRECTION = { south: "north", north: "south", east: "west", west: "east" };
export const HORIZONTAL_STEP = {
	north: { x: 0, z: -1 }, south: { x: 0, z: 1 }, east: { x: 1, z: 0 }, west: { x: -1, z: 0 },
};
export const TRIPWIRE_HOOK_SCALE = 1.171875;
export const TRIPWIRE_HOOK_PX_TO_BLOCK = 0.03125;
export const TRIPWIRE_HOOK_LABEL_Y = 0.251;
export const TRIPWIRE_HOOK_ATTACHED_OFFSET = 0.057;
export const TRIPWIRE_HOOK_TEXT_SYMBOL = "o";
export const TRIPWIRE_HOOK_TEXT_SCALE = 0.791015625;
export const TRIPWIRE_HOOK_TEXT_BLOCK_PER_PX = 0.02109375;
export const TRIPWIRE_HOOK_TEXT_UP_SHIFT = 1 / 48;
export const TRIPWIRE_HOOK_TEXT_COLOR = { red: 225 / 255, green: 15 / 255, blue: 0, alpha: 1 };

// ── 脚手架 ──────────────────────────────────────────────────────────
export const SCAFFOLDING_TYPES = ["minecraft:scaffolding"];
export const SCAFFOLDING_STABILITIES = [5, 6];
export const SCAFFOLDING_SCALE = 2.34375;
export const SCAFFOLDING_PX_TO_BLOCK = 0.0625;
export const SCAFFOLDING_LABEL_Y = 0.999;
export const SCAFFOLDING_TEXT_LABEL_Y = 1.001;
export const SCAFFOLDING_TEXT_SCALE = 1.1857700892857144;
export const SCAFFOLDING_TEXT_BLOCK_PER_PX = 0.03162053571428572;
export const SCAFFOLDING_TEXT_WEST_SHIFT = 25 / 64;
export const SCAFFOLDING_TEXT_NORTH_SHIFT = 23 / 64;
export const SCAFFOLDING_TEXT_COLORS = {
	5: { red: 1, green: 128 / 255, blue: 0, alpha: 1 },
	6: { red: 200 / 255, green: 0, blue: 0, alpha: 1 },
};
export const SCAFFOLDING_GLYPH_DOUBLE_SIDED = true;

// ── 显示范围 ────────────────────────────────────────────────────────
export const RANGE_LEVELS = { near: 11, medium: 15, far: 19 };
export const DEFAULT_DISPLAY_RANGE = "medium";
export const VERTICAL_RANGE_FACTOR = 1.2;
export const WIRE_RANGE_FACTOR = { default: 1, small: 0.6, large: 0.9, background: 0.8 };

export function getRangeDistances(level, wireMode = null) {
	const base = RANGE_LEVELS[level] ?? RANGE_LEVELS[DEFAULT_DISPLAY_RANGE];
	const factor = wireMode && WIRE_RANGE_FACTOR[wireMode] !== undefined ? WIRE_RANGE_FACTOR[wireMode] : 1;
	return {
		horizontal: Math.round(base * factor),
		vertical: Math.round(base * VERTICAL_RANGE_FACTOR * factor),
	};
}

// ── 扫描节拍与预算 ──────────────────────────────────────────────────
export const BASE_INTERVAL_TICKS = 2;
export const ACTIVE_HOLD_TICKS = 20;
export const ALIGN_COOLDOWN_TICKS = 600;
export const FULL_RESCAN_TICKS = 10;
export const STALE_TICKS = 40;
export const RESCAN_MOVE_DIST2 = 4;
export const MAX_LABELS = 850;
export const CREATE_RETRY_TICKS = 40;

export const SETTINGS_KEYS = {
	displayRange: "rssd:display_range",
	components: "rssd:components",
	aroundPlayers: "rssd:around_players",
};
