import { system, world } from "@minecraft/server";
import { MODE } from "./mode.js";
import { getDisplayRange } from "./settings.js";

const ENABLE_WELCOME = true;
const WELCOME_DELAY_TICKS = 50;
const GREETING = "红石状态显示已加载，作者@慕椤肆桓_Sihwan，欢迎使用。";

function welcomeText() {
	const level = getDisplayRange();
	return `§7[§cRSSD§7] §f${GREETING}§7模式：§f${MODE.name}§7 · 显示范围：§f${level}§7 · 更多：§f/rssd:help`;
}

world.afterEvents.playerSpawn.subscribe((event) => {
	if (!ENABLE_WELCOME || !event.initialSpawn) return;
	const player = event.player;
	system.runTimeout(() => {
		try {
			player.sendMessage(welcomeText());
		} catch {
			// 玩家已离开或对象失效时忽略
		}
	}, WELCOME_DELAY_TICKS);
});
