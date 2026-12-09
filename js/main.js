/**
 * 《偉人の猜拳戰略》Conflicting Legends — 3D 數位桌遊主程式入口
 */

import { BoardScene3D } from './scene3d.js';
import { GameEngine } from './gameEngine.js';
import { UIController } from './uiController.js';
import { soundFx } from './soundFx.js';

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('scene3d-container');
    let ui = null;

    // 1. 初始化 Three.js 3D 桌遊場景
    const scene3d = new BoardScene3D(container, {
        onCardClick: (card) => {
            if (ui) ui.inspectCharacterCard(card);
        },
        onTerritoryClick: (_pIdx, _tIdx, territory) => {
            if (ui) ui.inspectTerritoryCard(territory);
        },
        onTerritoryDeckClick: (territory) => {
            if (ui) ui.inspectTerritoryCard(territory);
        },
        onDiscardClick: () => {
            if (ui) ui.showDiscardPileModal();
        }
    });

    // 2. 初始化規則狀態機引擎
    const engine = new GameEngine({
        onStateChange: (state) => {
            if (ui) ui.updateState(state);
        },
        onLog: (entry) => {
            if (ui) ui.appendLog(entry);
        },
        onPromptHuman: (playerIndex, prompt, state) => {
            return ui.openHumanPrompt(playerIndex, prompt, state);
        },
        onWarUpdate: (warInfo) => {
            return ui.showWarClash(warInfo);
        },
        onTerritoryFlip: (uid, toProsperous) => {
            scene3d.animateTerritoryFlip(uid, toProsperous);
        },
        onSound: (name) => {
            soundFx.play(name);
        },
        onGameOver: (winner, reason) => {
            if (ui) ui.showGameOver(winner, reason);
        },
        onAIAction: (payload) => {
            if (ui) ui.showAIActionBanner(payload);
        }
    });

    // 3. 初始化介面控制器
    ui = new UIController(engine, scene3d);
});
