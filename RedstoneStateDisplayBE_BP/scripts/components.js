import {
	DIRECTION_ORDER,
	DIR_ROTATION_DEG,
	GROUP_SIZE,
	CELL_PX,
	GLYPH_BASE,
	GLYPH_SCALE,
	LABEL_HEIGHT,
	LABEL_ROTATION,
	LABEL_COLOR,
	TRANSPARENT,
	TEXT_SCALE,
	TEXT_BLOCK_PER_PX,
	TEXT_INK_CENTER_FROM_ANCHOR_PX,
	TEXT_TARGET_PX,
	TEXT_REF_UP,
	TEXT_ROTATE_WITH_DIRECTION,
	TEXT_SHIFT_GRID,
	TEXT_COLOR_LIT,
	TEXT_COLOR_OFF,
	TEXT_SYMBOL_DELAY,
	TEXT_SYMBOL_COMPARE,
	TEXT_SYMBOL_SUBTRACT,
	TEXT_SYMBOL_SHIFT_INK,
	TEXT_INK_PX,
	WIRE_TYPES,
	WIRE_GLYPH_BASE,
	WIRE_GLYPH_SCALE,
	WIRE_GLYPH_OFFSET,
	WIRE_TEXT_MODES,
	WIRE_TEXT_DEFAULT_MODE,
	POWER_BG,
	IS_TEXT,
	REPEATER_TYPES,
	COMPARATOR_TYPES,
	SENSOR_TYPES,
	SENSOR_GLYPH_BASE,
	SENSOR_GLYPH_SCALE,
	SENSOR_GLYPH_OFFSET,
	SENSOR_TEXT_SCALE,
	SENSOR_TEXT_OFFSET,
	SENSOR_TEXT_COLORS,
	PLATE_TYPES,
	PLATE_GLYPH_BASE,
	PLATE_LABEL_Y_UP,
	PLATE_LABEL_Y_DOWN,
	PLATE_WEIGHTED_SCALE,
	PLATE_NORMAL_SCALE,
	PLATE_WEIGHTED_ANCHOR,
	PLATE_NORMAL_ANCHOR,
	PLATE_TEXT_SCALE,
	PLATE_TEXT_ANCHOR,
	PLATE_TEXT_OFF,
	PLATE_TEXT_ON,
	LEVER_TYPES,
	LEVER_SCALE,
	LEVER_PX_TO_BLOCK,
	LEVER_FACE_DISTANCE,
	LEVER_GLYPH_BASE,
	LEVER_GLYPH_OFFSET,
	LEVER_ORIENTATIONS,
	LEVER_TEXT_SYMBOL,
	LEVER_TEXT_SCALE,
	LEVER_TEXT_BLOCK_PER_PX,
	LEVER_TEXT_INK_CENTER_FROM_ANCHOR_PX,
	LEVER_TEXT_ORIENTATIONS,
	HOPPER_TYPES,
	HOPPER_GLYPH_BASE,
	HOPPER_DIRECTION_ORDER,
	HOPPER_SCALE,
	HOPPER_PX_TO_BLOCK,
	HOPPER_LABEL_Y,
	HOPPER_ANCHOR,
	HOPPER_TEXT_SCALE,
	HOPPER_TEXT_BLOCK_PER_PX,
	HOPPER_TEXT_LOCKED_COLOR,
	HOPPER_TEXT_UNLOCKED_COLOR,
	HOPPER_TEXT_SIDE,
	HOPPER_TEXT_DOWN,
	HOPPER_TEXT_DOWN_LINE_GAP_HEIGHT,
	HOPPER_TEXT_BASE_LINE_HEIGHT_PX,
	HOPPER_TEXT_DOWN_LINE_COUNT,
	HOPPER_TEXT_DOWN_LABEL_Y,
	TRIPWIRE_TYPES,
	TRIPWIRE_HOOK_TYPES,
	TRIPWIRE_GLYPH_BASE,
	TRIPWIRE_SHAPE_ORDER,
	TRIPWIRE_SHAPE_BY_MASK,
	TRIPWIRE_SCALE,
	TRIPWIRE_ANCHOR,
	TRIPWIRE_DOUBLE_SIDED,
	TRIPWIRE_HOOK_FALLBACK_DIRECTION,
	TRIPWIRE_HOOK_SUPPORT_DIRECTION,
	HORIZONTAL_STEP,
	TRIPWIRE_HOOK_GLYPH_BASE,
	TRIPWIRE_HOOK_SCALE,
	TRIPWIRE_HOOK_PX_TO_BLOCK,
	TRIPWIRE_HOOK_LABEL_Y,
	TRIPWIRE_HOOK_ATTACHED_OFFSET,
	TRIPWIRE_HOOK_TEXT_SYMBOL,
	TRIPWIRE_HOOK_TEXT_SCALE,
	TRIPWIRE_HOOK_TEXT_BLOCK_PER_PX,
	TRIPWIRE_HOOK_TEXT_UP_SHIFT,
	TRIPWIRE_HOOK_TEXT_COLOR,
	SCAFFOLDING_TYPES,
	SCAFFOLDING_STABILITIES,
	SCAFFOLDING_GLYPH_BASE,
	SCAFFOLDING_SCALE,
	SCAFFOLDING_PX_TO_BLOCK,
	SCAFFOLDING_LABEL_Y,
	SCAFFOLDING_TEXT_LABEL_Y,
	SCAFFOLDING_TEXT_SCALE,
	SCAFFOLDING_TEXT_BLOCK_PER_PX,
	SCAFFOLDING_TEXT_WEST_SHIFT,
	SCAFFOLDING_TEXT_NORTH_SHIFT,
	SCAFFOLDING_TEXT_COLORS,
	SCAFFOLDING_GLYPH_DOUBLE_SIDED,
} from "./config.js";
import {
	readState,
	readNumber,
	readBool,
	readDirection,
	readPower,
	leverDirectionOf,
	hopperDirectionOf,
	tripwireHookDirectionOf,
	readTripwireConnectionMask,
} from "./state.js";

const GLYPH_LABEL_OFFSET = { x: 0.4375, y: LABEL_HEIGHT, z: 0.25 };

function rotCell(x, y, deg) {
	switch (((deg % 360) + 360) % 360) {
		case 90: return { x: CELL_PX - y, y: x };
		case 180: return { x: CELL_PX - x, y: CELL_PX - y };
		case 270: return { x: y, y: CELL_PX - x };
		default: return { x, y };
	}
}

function rotY(x, z, deg) {
	const r = (deg * Math.PI) / 180;
	const cos = Math.cos(r);
	const sin = Math.sin(r);
	return { x: x * cos + z * sin, z: -x * sin + z * cos };
}

function textLabelOffset(direction, symbol) {
	let tx = TEXT_TARGET_PX.x;
	let ty = TEXT_TARGET_PX.y;
	if (TEXT_REF_UP === "input") {
		tx = CELL_PX - tx;
		ty = CELL_PX - ty;
	}
	const inkHeightCellPx = TEXT_INK_PX.h * TEXT_BLOCK_PER_PX * CELL_PX;
	ty += (TEXT_SYMBOL_SHIFT_INK[symbol] ?? 0) * inkHeightCellPx;
	const deg = DIR_ROTATION_DEG[direction] ?? 0;
	const p = rotCell(tx, ty, deg);
	const delta = TEXT_ROTATE_WITH_DIRECTION ? (360 - deg) % 360 : 0;
	const ink = rotY(TEXT_INK_CENTER_FROM_ANCHOR_PX.x, TEXT_INK_CENTER_FROM_ANCHOR_PX.y, delta);
	return {
		x: p.x / CELL_PX - ink.x * TEXT_BLOCK_PER_PX + TEXT_SHIFT_GRID.x / 96,
		y: LABEL_HEIGHT,
		z: p.y / CELL_PX - ink.z * TEXT_BLOCK_PER_PX + TEXT_SHIFT_GRID.y / 96,
	};
}

function labelOffset(direction, symbol) {
	return IS_TEXT ? textLabelOffset(direction, symbol) : GLYPH_LABEL_OFFSET;
}

function labelRotation(direction) {
	if (!IS_TEXT || !TEXT_ROTATE_WITH_DIRECTION) return LABEL_ROTATION;
	const deg = DIR_ROTATION_DEG[direction] ?? 0;
	return { x: 90, y: (LABEL_ROTATION.y + ((360 - deg) % 360)) % 360, z: 0 };
}

function textColor(lit) {
	return lit ? TEXT_COLOR_LIT : TEXT_COLOR_OFF;
}

function clampPower(value) {
	const n = Number.isFinite(value) ? Number(value) : 0;
	return Math.min(15, Math.max(0, Math.round(n)));
}

function sensorModeOf(typeId) {
	if (typeId === "minecraft:daylight_detector") return "normal";
	if (typeId === "minecraft:daylight_detector_inverted") return "inverted";
	return null;
}

function plateKindOf(typeId) {
	if (PLATE_TYPES.includes(typeId)) {
		return typeId.includes("weighted") ? "weighted" : "normal";
	}
	return null;
}

function sensorText(power) {
	const p = clampPower(power);
	if (p === 0) return "0";
	return p < 10 ? `0${p}` : String(p);
}

function backgroundColor(power) {
	const [red, green, blue] = POWER_BG[power] ?? POWER_BG[0];
	return { red: red / 255, green: green / 255, blue: blue / 255, alpha: 1 };
}

function wireAppearance(block, ctx, mode) {
	const power = clampPower(readPower(block));
	if (IS_TEXT) {
		const style = WIRE_TEXT_MODES[mode] ?? WIRE_TEXT_MODES[WIRE_TEXT_DEFAULT_MODE];
		return {
			text: style.padZero && power > 0 && power < 10 ? `0${power}` : String(power),
			color: LABEL_COLOR,
			offset: style.offset,
			rotation: LABEL_ROTATION,
			scale: style.scale,
			backgroundColorOverride: style.background === "byPower" ? backgroundColor(power) : TRANSPARENT,
			recreateText: false,
		};
	}
	return {
		text: String.fromCharCode(WIRE_GLYPH_BASE + power),
		color: LABEL_COLOR,
		offset: WIRE_GLYPH_OFFSET,
		rotation: LABEL_ROTATION,
		scale: WIRE_GLYPH_SCALE,
		backgroundColorOverride: TRANSPARENT,
		recreateText: false,
	};
}

function readRepeaterSlot(block) {
	const raw = readNumber(block, "repeater_delay");
	const steps = Math.min(3, Math.max(0, Math.round(raw ?? 0)));
	return steps * 2 + (block.typeId === "minecraft:powered_repeater" ? 1 : 0);
}

function readComparatorSlot(block) {
	const subtract = readBool(block, "output_subtract_bit") === true;
	const lit = readBool(block, "output_lit_bit");
	const powered = lit === undefined ? block.typeId === "minecraft:powered_comparator" : lit;
	return 8 + (subtract ? 2 : 0) + (powered ? 1 : 0);
}

function directionSlotAppearance(block, isComparator) {
	const direction = readDirection(block);
	if (IS_TEXT) {
		let text;
		let lit;
		if (isComparator) {
			const subtract = readBool(block, "output_subtract_bit") === true;
			const litState = readBool(block, "output_lit_bit");
			lit = litState === undefined ? block.typeId === "minecraft:powered_comparator" : litState;
			text = subtract ? TEXT_SYMBOL_SUBTRACT : TEXT_SYMBOL_COMPARE;
		} else {
			const delay = Math.min(3, Math.max(0, Math.round(readNumber(block, "repeater_delay") ?? 0)));
			lit = block.typeId === "minecraft:powered_repeater";
			text = TEXT_SYMBOL_DELAY[delay];
		}
		return {
			text,
			color: textColor(lit),
			offset: labelOffset(direction, text),
			rotation: labelRotation(direction),
			scale: TEXT_SCALE,
		};
	}
	const groupIndex = DIRECTION_ORDER.indexOf(direction);
	const slot = isComparator ? readComparatorSlot(block) : readRepeaterSlot(block);
	return {
		text: String.fromCharCode(GLYPH_BASE + groupIndex * GROUP_SIZE + slot),
		color: LABEL_COLOR,
		offset: labelOffset(direction),
		rotation: labelRotation(direction),
		scale: GLYPH_SCALE,
	};
}

function repeaterAppearance(block) {
	return directionSlotAppearance(block, false);
}

function comparatorAppearance(block) {
	return directionSlotAppearance(block, true);
}

function sensorAppearance(block) {
	const mode = sensorModeOf(block.typeId);
	const power = clampPower(readNumber(block, "redstone_signal") ?? 0);
	if (IS_TEXT) {
		return {
			text: sensorText(power),
			color: SENSOR_TEXT_COLORS[power],
			offset: SENSOR_TEXT_OFFSET,
			rotation: LABEL_ROTATION,
			scale: SENSOR_TEXT_SCALE,
		};
	}
	return {
		text: String.fromCharCode(SENSOR_GLYPH_BASE[mode] + power),
		color: LABEL_COLOR,
		offset: SENSOR_GLYPH_OFFSET,
		rotation: LABEL_ROTATION,
		scale: SENSOR_GLYPH_SCALE,
	};
}

function plateAppearance(block) {
	const kind = plateKindOf(block.typeId);
	const raw = readNumber(block, "redstone_signal") ?? 0;
	const pressed = raw > 0;
	const y = pressed ? PLATE_LABEL_Y_DOWN : PLATE_LABEL_Y_UP;
	if (IS_TEXT) {
		const offset = { x: PLATE_TEXT_ANCHOR.x, y, z: PLATE_TEXT_ANCHOR.z };
		if (!pressed) {
			return {
				text: PLATE_TEXT_OFF,
				color: TEXT_COLOR_OFF,
				offset,
				rotation: LABEL_ROTATION,
				scale: PLATE_TEXT_SCALE,
			};
		}
		if (kind === "weighted") {
			const p = clampPower(raw);
			return {
				text: sensorText(p),
				color: SENSOR_TEXT_COLORS[p],
				offset,
				rotation: LABEL_ROTATION,
				scale: PLATE_TEXT_SCALE,
			};
		}
		return {
			text: PLATE_TEXT_ON,
			color: TEXT_COLOR_LIT,
			offset,
			rotation: LABEL_ROTATION,
			scale: PLATE_TEXT_SCALE,
		};
	}
	if (kind === "weighted") {
		const p = clampPower(raw);
		return {
			text: String.fromCharCode(PLATE_GLYPH_BASE.weighted + p),
			color: LABEL_COLOR,
			offset: { x: PLATE_WEIGHTED_ANCHOR.x, y, z: PLATE_WEIGHTED_ANCHOR.z },
			rotation: LABEL_ROTATION,
			scale: PLATE_WEIGHTED_SCALE,
		};
	}
	return {
		text: String.fromCharCode(pressed ? PLATE_GLYPH_BASE.normalOn : PLATE_GLYPH_BASE.normalOff),
		color: LABEL_COLOR,
		offset: { x: PLATE_NORMAL_ANCHOR.x, y, z: PLATE_NORMAL_ANCHOR.z },
		rotation: LABEL_ROTATION,
		scale: PLATE_NORMAL_SCALE,
	};
}

function leverPanelCenter(o) {
	const d = LEVER_FACE_DISTANCE;
	const c = { x: 0.5, y: 0.5, z: 0.5 };
	if (o.normal.x > 0) c.x = d;
	else if (o.normal.x < 0) c.x = 1 - d;
	if (o.normal.y > 0) c.y = d;
	else if (o.normal.y < 0) c.y = 1 - d;
	if (o.normal.z > 0) c.z = d;
	else if (o.normal.z < 0) c.z = 1 - d;
	return c;
}

function leverAppearance(block, ctx, mode) {
	const on = readBool(block, "open_bit") === true;
	if ((mode === "only_power" || mode === "compatible_only_power") && !on) return null;
	const direction = leverDirectionOf(readState(block, "lever_direction"));
	const o = LEVER_ORIENTATIONS[direction];
	const c = leverPanelCenter(o);
	if (IS_TEXT) {
		const t = LEVER_TEXT_ORIENTATIONS[direction];
		const px = LEVER_TEXT_BLOCK_PER_PX;
		const ink = LEVER_TEXT_INK_CENTER_FROM_ANCHOR_PX;
		return {
			text: LEVER_TEXT_SYMBOL,
			color: on ? TEXT_COLOR_LIT : TEXT_COLOR_OFF,
			offset: {
				x: c.x - ink.x * px * t.right.x + ink.y * px * t.up.x,
				y: c.y - ink.x * px * t.right.y + ink.y * px * t.up.y,
				z: c.z - ink.x * px * t.right.z + ink.y * px * t.up.z,
			},
			rotation: t.rotation,
			scale: LEVER_TEXT_SCALE,
		};
	}
	const glyphOffset = o.kind === "side"
		? (on ? LEVER_GLYPH_OFFSET.sideOn : LEVER_GLYPH_OFFSET.sideOff)
		: (on ? LEVER_GLYPH_OFFSET.flatOn : LEVER_GLYPH_OFFSET.flatOff);
	const px = LEVER_PX_TO_BLOCK;
	return {
		text: String.fromCharCode(LEVER_GLYPH_BASE + glyphOffset),
		color: LABEL_COLOR,
		offset: {
			x: c.x - px * o.right.x + 4 * px * o.up.x,
			y: c.y - px * o.right.y + 4 * px * o.up.y,
			z: c.z - px * o.right.z + 4 * px * o.up.z,
		},
		rotation: o.rotation,
		scale: LEVER_SCALE,
	};
}

function hopperTextAnchor(style, y, lineCount, lineGapHeight) {
	const px = HOPPER_TEXT_BLOCK_PER_PX;
	const ink = TEXT_INK_CENTER_FROM_ANCHOR_PX;
	const linePitch = HOPPER_TEXT_BASE_LINE_HEIGHT_PX + lineGapHeight;
	const inkCenterY = ink.y + ((lineCount - 1) * linePitch) / 2;
	return {
		x: 0.5 - ink.x * px * style.right.x + inkCenterY * px * style.up.x,
		y,
		z: 0.5 - ink.x * px * style.right.z + inkCenterY * px * style.up.z,
	};
}

function hopperAppearance(block) {
	const direction = hopperDirectionOf(readNumber(block, "facing_direction"));
	const isLocked = readBool(block, "toggle_bit") === true;
	if (IS_TEXT) {
		const color = isLocked ? HOPPER_TEXT_LOCKED_COLOR : HOPPER_TEXT_UNLOCKED_COLOR;
		if (direction === "down") {
			return {
				text: HOPPER_TEXT_DOWN,
				color,
				offset: hopperTextAnchor(
					{ rotation: LABEL_ROTATION, right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 0, z: -1 } },
					HOPPER_TEXT_DOWN_LABEL_Y,
					HOPPER_TEXT_DOWN_LINE_COUNT,
					HOPPER_TEXT_DOWN_LINE_GAP_HEIGHT,
				),
				rotation: LABEL_ROTATION,
				scale: HOPPER_TEXT_SCALE,
				lineGapHeight: HOPPER_TEXT_DOWN_LINE_GAP_HEIGHT,
			};
		}
		const style = HOPPER_TEXT_SIDE[direction];
		return {
			text: style.text,
			color,
			offset: hopperTextAnchor(style, HOPPER_LABEL_Y, 1, 0),
			rotation: style.rotation,
			scale: HOPPER_TEXT_SCALE,
			lineGapHeight: 0,
		};
	}
	const dirIndex = HOPPER_DIRECTION_ORDER.indexOf(direction);
	return {
		text: String.fromCharCode(
			HOPPER_GLYPH_BASE + (isLocked ? HOPPER_DIRECTION_ORDER.length : 0) + dirIndex,
		),
		color: LABEL_COLOR,
		offset: { x: HOPPER_ANCHOR.x, y: HOPPER_LABEL_Y, z: HOPPER_ANCHOR.z },
		rotation: LABEL_ROTATION,
		scale: HOPPER_SCALE,
		lineGapHeight: 0,
	};
}

function tripwireShapeOf(mask) {
	return TRIPWIRE_SHAPE_BY_MASK[mask & 15] ?? "north_south";
}

function tripwireAppearance(block, ctx) {
	if (IS_TEXT) return null;
	if (readBool(block, "powered_bit") !== true) return null;
	const mask = ctx?.loc && ctx?.dimension
		? readTripwireConnectionMask(ctx.loc, ctx.dimension)
		: 0;
	const shape = tripwireShapeOf(mask);
	const index = TRIPWIRE_SHAPE_ORDER.indexOf(shape);
	return {
		text: String.fromCharCode(TRIPWIRE_GLYPH_BASE + index),
		color: LABEL_COLOR,
		offset: TRIPWIRE_ANCHOR,
		rotation: LABEL_ROTATION,
		scale: TRIPWIRE_SCALE,
		lineGapHeight: 0,
		backfaceVisible: TRIPWIRE_DOUBLE_SIDED,
		textBackfaceVisible: TRIPWIRE_DOUBLE_SIDED,
	};
}

function tripwireHookAppearance(block) {
	if (readBool(block, "powered_bit") !== true) return null;
	const facing = tripwireHookDirectionOf(readState(block, "direction")) ?? TRIPWIRE_HOOK_FALLBACK_DIRECTION;
	const support = HORIZONTAL_STEP[TRIPWIRE_HOOK_SUPPORT_DIRECTION[facing]];
	const d = TRIPWIRE_HOOK_ATTACHED_OFFSET;
	if (IS_TEXT) {
		const px = TRIPWIRE_HOOK_TEXT_BLOCK_PER_PX;
		return {
			text: TRIPWIRE_HOOK_TEXT_SYMBOL,
			color: TRIPWIRE_HOOK_TEXT_COLOR,
			offset: {
				x: 0.5 + 0.5 * px + support.x * d,
				y: TRIPWIRE_HOOK_LABEL_Y,
				z: 0.5 - 3.5 * px - TRIPWIRE_HOOK_TEXT_UP_SHIFT + support.z * d,
			},
			rotation: LABEL_ROTATION,
			scale: TRIPWIRE_HOOK_TEXT_SCALE,
			lineGapHeight: 0,
		};
	}
	const px = TRIPWIRE_HOOK_PX_TO_BLOCK;
	return {
		text: String.fromCharCode(TRIPWIRE_HOOK_GLYPH_BASE),
		color: LABEL_COLOR,
		offset: {
			x: 0.5 - 1 * px + support.x * d,
			y: TRIPWIRE_HOOK_LABEL_Y,
			z: 0.5 - 4 * px + support.z * d,
		},
		rotation: LABEL_ROTATION,
		scale: TRIPWIRE_HOOK_SCALE,
		lineGapHeight: 0,
	};
}

function scaffoldingAppearance(block, ctx, mode) {
	const n = Number(readNumber(block, "stability"));
	if (!Number.isFinite(n)) return null;
	const stability = Math.round(n);
	if (!SCAFFOLDING_STABILITIES.includes(stability)) return null;
	if ((mode === "edge" || mode === "compatible_edge") && stability !== 6) return null;
	if (IS_TEXT) {
		const px = SCAFFOLDING_TEXT_BLOCK_PER_PX;
		return {
			text: String(stability),
			color: SCAFFOLDING_TEXT_COLORS[stability],
			offset: {
				x: 0.5 + 0.5 * px - SCAFFOLDING_TEXT_WEST_SHIFT,
				y: SCAFFOLDING_TEXT_LABEL_Y,
				z: 0.5 - 3.5 * px - SCAFFOLDING_TEXT_NORTH_SHIFT,
			},
			rotation: LABEL_ROTATION,
			scale: SCAFFOLDING_TEXT_SCALE,
			lineGapHeight: 0,
		};
	}
	const px = SCAFFOLDING_PX_TO_BLOCK;
	return {
		text: String.fromCharCode(SCAFFOLDING_GLYPH_BASE + (stability - 5)),
		color: LABEL_COLOR,
		offset: { x: 0.5 - 1 * px, y: SCAFFOLDING_LABEL_Y, z: 0.5 - 4 * px },
		rotation: LABEL_ROTATION,
		scale: SCAFFOLDING_SCALE,
		lineGapHeight: 0,
		backfaceVisible: SCAFFOLDING_GLYPH_DOUBLE_SIDED,
		textBackfaceVisible: SCAFFOLDING_GLYPH_DOUBLE_SIDED,
	};
}

export const COMPONENTS = [
	{
		id: "redstone_wire",
		types: WIRE_TYPES,
		modes: { glyph: ["default"], text: ["small", "large", "background"] },
		appearance: wireAppearance,
	},
	{
		id: "repeater",
		types: REPEATER_TYPES,
		modes: { glyph: ["default"], text: ["compatible"] },
		appearance: repeaterAppearance,
	},
	{
		id: "comparator",
		types: COMPARATOR_TYPES,
		modes: { glyph: ["default"], text: ["compatible"] },
		appearance: comparatorAppearance,
	},
	{
		id: "daylight_detector",
		types: SENSOR_TYPES,
		modes: { glyph: ["default"], text: ["compatible"] },
		appearance: sensorAppearance,
	},
	{
		id: "pressure_plate",
		types: PLATE_TYPES,
		modes: { glyph: ["default"], text: ["compatible"] },
		appearance: plateAppearance,
	},
	{
		id: "lever",
		types: LEVER_TYPES,
		modes: { glyph: ["default", "only_power"], text: ["compatible", "compatible_only_power"] },
		appearance: leverAppearance,
	},
	{
		id: "hopper",
		types: HOPPER_TYPES,
		modes: { glyph: ["default"], text: ["compatible"] },
		appearance: hopperAppearance,
	},
	{
		id: "tripwire_hook",
		types: TRIPWIRE_HOOK_TYPES,
		modes: { glyph: ["default"], text: ["compatible"] },
		appearance: tripwireHookAppearance,
	},
	{
		id: "scaffolding",
		types: SCAFFOLDING_TYPES,
		modes: { glyph: ["default", "edge"], text: ["compatible", "compatible_edge"] },
		appearance: scaffoldingAppearance,
	},
	{
		id: "tripwire",
		types: TRIPWIRE_TYPES,
		modes: { glyph: ["default"], text: [] },
		appearance: tripwireAppearance,
		commandable: false,
	},
];

export const COMPONENT_BY_ID = new Map(COMPONENTS.map((c) => [c.id, c]));
export const COMMAND_COMPONENTS = COMPONENTS.filter((c) => c.commandable !== false);

const TYPE_TO_COMPONENT = new Map();
for (const component of COMPONENTS) {
	for (const typeId of component.types) TYPE_TO_COMPONENT.set(typeId, component);
}

export function componentForType(typeId) {
	return TYPE_TO_COMPONENT.get(typeId) ?? null;
}

export function getAllowedModes(componentId) {
	const component = COMPONENT_BY_ID.get(componentId);
	if (!component) return [];
	return component.modes[IS_TEXT ? "text" : "glyph"] ?? [];
}

export function getDefaultMode(componentId) {
	if (componentId === "redstone_wire" && IS_TEXT) return WIRE_TEXT_DEFAULT_MODE;
	if (componentId === "tripwire") return IS_TEXT ? "disable" : "default";
	return IS_TEXT ? "compatible" : "default";
}

export function isModeAllowed(componentId, mode) {
	return getAllowedModes(componentId).includes(mode);
}

export function isHighViewComponent(componentId) {
	if (componentId === "lever") return true;
	if (componentId === "tripwire") return !IS_TEXT;
	if (componentId === "scaffolding") return !IS_TEXT;
	return false;
}
