/**
 * 《偉人の猜拳戰略》Conflicting Legends — 完整規則狀態機引擎
 * 支援 2~4 人（全真人熱座 / 部分真人與電腦 AI 混合），完整實作全部 29 種人物卡與戰爭猜拳規則
 */

import {
    CARD_COLORS,
    SKILL_TYPES,
    createCharacterDeck,
    createTerritoryDeck
} from './cardData.js';
import {
    decideMainAction,
    answerPromptAI,
    evaluatePlayerScore
} from './aiPlayer.js';

const MAX_HAND_SIZE = 6;
const SUPPLY_MAX = 16;

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/**
 * 判斷單手猜拳勝負：1 = A贏, -1 = B贏, 0 = 平手
 */
export function compareRPS(a, b) {
    if (a === b) return 0;
    if (
        (a === 'scissors' && b === 'paper') ||
        (a === 'rock' && b === 'scissors') ||
        (a === 'paper' && b === 'rock')
    ) {
        return 1;
    }
    return -1;
}

export const RPS_LABELS = {
    scissors: '剪刀',
    rock: '石頭',
    paper: '布'
};

export class GameEngine {
    constructor(hooks = {}) {
        // hooks: { onStateChange, onLog, onPromptHuman, onWarUpdate, onTerritoryFlip, onSound, onGameOver, onAIAction }
        this.hooks = hooks;
        this.state = null;
        this.isBusy = false;
        this.aborted = false;
        this.aiSpeed = 'normal'; // 'slow' | 'normal' | 'fast'
    }

    setAISpeed(speed) {
        if (['slow', 'normal', 'fast'].includes(speed)) {
            this.aiSpeed = speed;
        }
    }

    getAIDelays() {
        if (this.aiSpeed === 'slow') {
            return { think: 2200, prompt: 1400, afterAction: 1700, warClash: 2200 };
        }
        if (this.aiSpeed === 'fast') {
            return { think: 520, prompt: 340, afterAction: 380, warClash: 950 };
        }
        return { think: 1250, prompt: 820, afterAction: 1050, warClash: 1450 };
    }

    _notifyAIAction(payload) {
        if (this.hooks.onAIAction) {
            this.hooks.onAIAction({
                ...payload,
                duration: this.getAIDelays().afterAction + 650
            });
        }
    }

    /**
     * 初始化並開始一場新遊戲
     * playerConfigs: [{ name, isAI }] (2~4 人)
     */
    async startGame(playerConfigs) {
        this.aborted = false;
        const charDeck = shuffle(createCharacterDeck());
        const terrDeck = shuffle(createTerritoryDeck());

        const players = playerConfigs.map((cfg, idx) => ({
            index: idx,
            name: cfg.name,
            isAI: !!cfg.isAI,
            hand: [],
            playedCards: [],
            territories: [],
            tokens: { military: 1, culture: 1, tech: 1 },
            passed: false
        }));

        // 起始發牌：每人 2 張白面領土 + 6 張人物手牌
        for (const p of players) {
            for (let i = 0; i < 2; i++) {
                if (terrDeck.length) p.territories.push(terrDeck.shift());
            }
            for (let i = 0; i < 6; i++) {
                if (charDeck.length) p.hand.push(charDeck.shift());
            }
        }

        const supply = {
            military: SUPPLY_MAX - players.length,
            culture: SUPPLY_MAX - players.length,
            tech: SUPPLY_MAX - players.length
        };

        this.state = {
            round: 1,
            phase: 'action', // 'action' | 'settlement' | 'gameover'
            players,
            characterDeck: charDeck,
            territoryDeck: terrDeck,
            discardPile: [],
            supply,
            currentPlayerIndex: 0,
            lastPassedPlayerIndex: 0,
            winner: null,
            winReason: '',
            logs: []
        };

        this._log(`遊戲開始！共 ${players.length} 位統治者參戰，每人獲得 2 張領土與 6 張起始手牌。`, 'system');
        this._emitState();
        this._checkTurnFlow();
    }

    stopGame() {
        this.aborted = true;
    }

    _log(message, type = 'info') {
        if (!this.state) return;
        const entry = {
            time: new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            message,
            type
        };
        this.state.logs.unshift(entry);
        if (this.state.logs.length > 80) this.state.logs.pop();
        if (this.hooks.onLog) this.hooks.onLog(entry);
    }

    _emitState() {
        if (this.hooks.onStateChange && this.state) {
            this.hooks.onStateChange(this.state);
        }
    }

    _playSound(name) {
        if (this.hooks.onSound) this.hooks.onSound(name);
    }

    _delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    /**
     * 獲得發展標記（受供應區數量保護）
     */
    _gainToken(playerIndex, tokenType, amount = 1) {
        const p = this.state.players[playerIndex];
        const actual = Math.min(amount, Math.max(0, this.state.supply[tokenType]));
        if (actual > 0) {
            p.tokens[tokenType] += actual;
            this.state.supply[tokenType] -= actual;
        }
        return actual;
    }

    /**
     * 支付發展標記回供應區
     */
    _payToken(playerIndex, tokenType, amount = 1) {
        const p = this.state.players[playerIndex];
        if (p.tokens[tokenType] < amount) return false;
        p.tokens[tokenType] -= amount;
        this.state.supply[tokenType] += amount;
        return true;
    }

    /**
     * 抽人物牌（受手牌上限 6 張限制；若牌庫空則把棄牌堆洗回）
     */
    _drawCards(playerIndex, count = 1) {
        const p = this.state.players[playerIndex];
        let drawn = 0;
        for (let i = 0; i < count; i++) {
            if (p.hand.length >= MAX_HAND_SIZE) break;
            if (this.state.characterDeck.length === 0) {
                if (this.state.discardPile.length === 0) break;
                this.state.characterDeck = shuffle(this.state.discardPile);
                this.state.discardPile = [];
                this._log('人物牌庫已空，將棄牌堆重新洗回牌庫。', 'system');
            }
            p.hand.push(this.state.characterDeck.shift());
            drawn++;
        }
        return drawn;
    }

    /**
     * 即時檢查所有玩家的勝利條件
     */
    _checkVictory() {
        if (!this.state || this.state.phase === 'gameover') return true;
        for (const p of this.state.players) {
            const score = evaluatePlayerScore(p);
            if (score.continentCount >= 6) {
                this._declareWinner(p, '以無上武力與智謀集齊「六大洲」領土，稱霸世界！');
                return true;
            }
            if (score.netStars >= 10) {
                this._declareWinner(p, `建設繁榮帝國，榮耀淨星星達到 ${score.netStars} 顆（黃星 ${score.yellow} − 黑星 ${score.black}）！`);
                return true;
            }
        }
        return false;
    }

    _declareWinner(player, reason) {
        this.state.phase = 'gameover';
        this.state.winner = player;
        this.state.winReason = reason;
        this._log(`🏆 ${player.name} 獲得最終勝利！${reason}`, 'victory');
        this._playSound('victory');
        this._emitState();
        if (this.hooks.onGameOver) this.hooks.onGameOver(player, reason);
    }

    /**
     * 向指定玩家發出互動選擇請求（AI 自動回覆，真人透過 UI 面板回覆）
     */
    async askPlayer(playerIndex, prompt) {
        if (this.aborted) return null;
        const player = this.state.players[playerIndex];
        if (player.isAI) {
            await this._delay(this.getAIDelays().prompt);
            return answerPromptAI(this.state, playerIndex, prompt);
        }
        if (this.hooks.onPromptHuman) {
            return await this.hooks.onPromptHuman(playerIndex, prompt, this.state);
        }
        return null;
    }

    /**
     * 回合流轉檢查（若輪到 AI，自動執行 AI 行動）
     */
    async _checkTurnFlow() {
        if (this.aborted || !this.state || this.state.phase !== 'action') return;
        if (this._checkVictory()) return;

        // 檢查是否全員皆已 PASS
        if (this.state.players.every((p) => p.passed)) {
            await this._runSettlementPhase();
            return;
        }

        // 若當前玩家已 PASS，自動跳到下一位未 PASS 玩家
        let guard = 0;
        while (this.state.players[this.state.currentPlayerIndex].passed && guard < 10) {
            this.state.currentPlayerIndex = (this.state.currentPlayerIndex + 1) % this.state.players.length;
            guard++;
        }

        this._emitState();

        const current = this.state.players[this.state.currentPlayerIndex];
        if (current.isAI) {
            this.isBusy = true;
            await this._delay(this.getAIDelays().think);
            if (this.aborted) return;
            const decision = decideMainAction(this.state, current.index);
            this.isBusy = false;
            await this.performAction(current.index, decision);
        }
    }

    /**
     * 推進至下一位玩家回合
     */
    async _advanceTurn() {
        if (this.aborted || !this.state || this.state.phase !== 'action') return;
        if (this._checkVictory()) return;

        if (this.state.players.every((p) => p.passed)) {
            await this._runSettlementPhase();
            return;
        }

        const n = this.state.players.length;
        for (let step = 1; step <= n; step++) {
            const nextIdx = (this.state.currentPlayerIndex + step) % n;
            if (!this.state.players[nextIdx].passed) {
                this.state.currentPlayerIndex = nextIdx;
                break;
            }
        }
        await this._checkTurnFlow();
    }

    /**
     * 執行行動階段四大動作之一：play | expand | build | pass
     */
    async performAction(playerIndex, actionObj) {
        if (this.aborted || this.isBusy || !this.state || this.state.phase !== 'action') return false;
        if (playerIndex !== this.state.currentPlayerIndex) return false;
        const player = this.state.players[playerIndex];
        if (player.passed) return false;

        this.isBusy = true;
        try {
            if (actionObj.action === 'pass') {
                player.passed = true;
                this.state.lastPassedPlayerIndex = playerIndex;
                this._log(`${player.name} 選擇 PASS，本輪結束行動。`, 'pass');
                if (player.isAI) {
                    this._notifyAIAction({
                        title: `${player.name} 選擇 PASS`,
                        desc: '保留手牌與資源，等待本輪結算階段獲得發展標記。'
                    });
                }
                this._playSound('pass');
                this._emitState();
                if (player.isAI) await this._delay(this.getAIDelays().afterAction);
            } else if (actionObj.action === 'expand') {
                if (this.state.territoryDeck.length === 0) {
                    this._log('領土牌堆已空，無法擴張！', 'warn');
                    this.isBusy = false;
                    return false;
                }
                const topTerr = this.state.territoryDeck[0];
                if (!this._payToken(playerIndex, 'military', topTerr.militaryCost)) {
                    this._log('武力標記不足，無法擴張該領土！', 'warn');
                    this.isBusy = false;
                    return false;
                }
                this.state.territoryDeck.shift();
                player.territories.push(topTerr);
                this._log(`${player.name} 支付 ${topTerr.militaryCost} 點武力，擴張了【${topTerr.continentInfo.name}】！`, 'action');
                if (player.isAI) {
                    this._notifyAIAction({
                        title: `${player.name} 擴張【${topTerr.continentInfo.name}】`,
                        desc: `支付 ${topTerr.militaryCost} 點武力，擴大領土版圖！`,
                        territory: topTerr
                    });
                }
                this._playSound('card');
                this._emitState();
                if (player.isAI) await this._delay(this.getAIDelays().afterAction);
            } else if (actionObj.action === 'build') {
                const terr = player.territories[actionObj.territoryIndex];
                if (!terr || terr.isProsperous) {
                    this.isBusy = false;
                    return false;
                }
                const payType = actionObj.payType; // 'culture' | 'tech'
                if (payType !== 'culture' && payType !== 'tech') {
                    this.isBusy = false;
                    return false;
                }
                if (!this._payToken(playerIndex, payType, terr.buildCost)) {
                    this._log('資源標記不足，無法建設該領土！', 'warn');
                    this.isBusy = false;
                    return false;
                }
                terr.isProsperous = true;
                const drawn = this._drawCards(playerIndex, 1);
                const payName = payType === 'culture' ? '文化' : '科技';
                this._log(`${player.name} 支付 ${terr.buildCost} 點${payName}，建設【${terr.continentInfo.name}】翻至繁榮面（+${terr.yellowStars}黃星）${drawn ? '並抽 1 張牌' : '（手牌已滿）'}！`, 'build');
                if (player.isAI) {
                    this._notifyAIAction({
                        title: `${player.name} 建設【${terr.continentInfo.name}】`,
                        desc: `支付 ${terr.buildCost} 點${payName}翻至繁榮面（+${terr.yellowStars}黃星）${drawn ? '並抽 1 張牌' : ''}！`,
                        territory: terr
                    });
                }
                this._playSound('flip');
                if (this.hooks.onTerritoryFlip) this.hooks.onTerritoryFlip(terr.uid, true);
                this._emitState();
                await this._delay(player.isAI ? this.getAIDelays().afterAction : 450);
            } else if (actionObj.action === 'play') {
                const card = player.hand[actionObj.handIndex];
                if (!card) {
                    this.isBusy = false;
                    return false;
                }
                player.hand.splice(actionObj.handIndex, 1);
                this._playSound('card');

                if (player.isAI) {
                    const cleanDesc = card.description
                        .replace(/\{culture\}/g, '文化')
                        .replace(/\{tech\}/g, '科技')
                        .replace(/\{military\}/g, '武力')
                        .replace(/\n/g, ' ');
                    this._notifyAIAction({
                        title: `${player.name} 打出【${card.name}】`,
                        desc: cleanDesc,
                        card
                    });
                }

                // 特例：萊特兄『弟』是打在一位對手面前！
                if (card.id === 'wright_bro_younger') {
                    await this._resolveWrightYounger(playerIndex, card);
                } else {
                    player.playedCards.push(card);
                    this._log(`${player.name} 打出了【${card.name}】！`, 'play');
                    this._emitState();
                    if (player.isAI) await this._delay(this.getAIDelays().afterAction * 0.7);
                    await this._resolveCardEffect(playerIndex, card);
                }
                this._emitState();
            }
        } finally {
            this.isBusy = false;
        }

        await this._advanceTurn();
        return true;
    }

    /**
     * 因「其他牌的效果」棄掉某位玩家手上或面前的一張牌 → 會檢查並觸發【天】效果！
     */
    async _discardCardByEffect(ownerIndex, sourceZone, cardIndex) {
        const owner = this.state.players[ownerIndex];
        const list = sourceZone === 'hand' ? owner.hand : owner.playedCards;
        if (cardIndex < 0 || cardIndex >= list.length) return null;

        const [card] = list.splice(cardIndex, 1);
        this.state.discardPile.push(card);
        this._log(`${owner.name} 的【${card.name}】從${sourceZone === 'hand' ? '手上' : '面前'}被棄掉！`, 'discard');
        this._emitState();

        // 檢查是否為【天】牌（老子 / 釋迦牟尼 / 耶穌）
        if (card.type === SKILL_TYPES.HEAVEN) {
            await this._triggerHeavenEffect(ownerIndex, card);
        }
        return card;
    }

    /**
     * 觸發【天】牌棄牌特效
     */
    async _triggerHeavenEffect(ownerIndex, card) {
        const owner = this.state.players[ownerIndex];
        this._log(`✨ 觸發天命！【${card.name}】效果發動！`, 'heaven');
        this._playSound('heaven');

        if (card.id === 'laozi') {
            this._gainToken(ownerIndex, 'culture', 1);
            this._log(`${owner.name} 因【老子】獲得 1 點文化。`, 'heaven');
            // 可從手上或面前棄掉任意數量人物，獲得等量文化
            const candidates = [
                ...owner.hand.map((c, idx) => ({ value: `hand:${idx}`, label: `手牌：${c.name}`, card: c })),
                ...owner.playedCards.map((c, idx) => ({ value: `field:${idx}`, label: `面前：${c.name}`, card: c }))
            ];
            if (candidates.length > 0) {
                const selected = await this.askPlayer(ownerIndex, {
                    kind: 'choose_multi_cards',
                    title: '【老子】天命效果',
                    subtitle: '選擇要額外棄掉的人物（可選 0 張或多張），每棄 1 張獲得 1 點文化：',
                    options: candidates
                });
                if (Array.isArray(selected) && selected.length > 0) {
                    // 由後往前移除以免索引錯位
                    const handIdxs = selected.filter(v => v.startsWith('hand:')).map(v => parseInt(v.split(':')[1], 10)).sort((a, b) => b - a);
                    const fieldIdxs = selected.filter(v => v.startsWith('field:')).map(v => parseInt(v.split(':')[1], 10)).sort((a, b) => b - a);
                    let total = 0;
                    for (const hi of handIdxs) {
                        const c = await this._discardCardByEffect(ownerIndex, 'hand', hi);
                        if (c) total++;
                    }
                    for (const fi of fieldIdxs) {
                        const c = await this._discardCardByEffect(ownerIndex, 'field', fi);
                        if (c) total++;
                    }
                    if (total > 0) {
                        this._gainToken(ownerIndex, 'culture', total);
                        this._log(`${owner.name} 額外棄掉 ${total} 張人物，獲得 ${total} 點文化！`, 'heaven');
                    }
                }
            }
        } else if (card.id === 'buddha') {
            // 將棄牌堆洗回牌堆，然後抽一張牌
            if (this.state.discardPile.length > 0) {
                this.state.characterDeck = shuffle([...this.state.characterDeck, ...this.state.discardPile]);
                this.state.discardPile = [];
            }
            const drawn = this._drawCards(ownerIndex, 1);
            this._log(`${owner.name} 因【釋迦牟尼】將棄牌堆洗回牌庫${drawn ? '並抽 1 張牌' : '（手牌已滿）'}！`, 'heaven');
        } else if (card.id === 'jesus') {
            // 從一位對手面前選一張人物拿到手上
            const options = [];
            this.state.players.forEach((p, pIdx) => {
                if (pIdx !== ownerIndex) {
                    p.playedCards.forEach((c, cIdx) => {
                        options.push({
                            value: `${pIdx}:${cIdx}`,
                            label: `${p.name} 面前的【${c.name}】`,
                            card: c
                        });
                    });
                }
            });
            if (options.length > 0 && owner.hand.length < MAX_HAND_SIZE) {
                const picked = await this.askPlayer(ownerIndex, {
                    kind: 'choose_card',
                    title: '【耶穌】天命效果',
                    subtitle: '從一位對手的面前選擇一張人物拿到你的手上：',
                    options
                });
                if (picked) {
                    const [tP, tC] = picked.split(':').map(Number);
                    const stolen = this.state.players[tP].playedCards.splice(tC, 1)[0];
                    if (stolen) {
                        owner.hand.push(stolen);
                        this._log(`${owner.name} 因【耶穌】從 ${this.state.players[tP].name} 面前將【${stolen.name}】拿到手上！`, 'heaven');
                    }
                }
            } else {
                this._log(`${owner.name} 的【耶穌】沒有可拿取的對象或手牌已滿。`, 'info');
            }
        }
        this._emitState();
    }

    /**
     * 特例：萊特兄『弟』打在對手面前並從他面前選另一張拿到手上
     */
    async _resolveWrightYounger(playerIndex, card) {
        const player = this.state.players[playerIndex];
        const opponents = this.state.players.filter((_, idx) => idx !== playerIndex);
        let targetIdx = opponents[0].index;

        if (opponents.length > 1) {
            targetIdx = await this.askPlayer(playerIndex, {
                kind: 'choice',
                title: '【萊特兄『弟』】選擇對手',
                subtitle: '選擇要將【萊特兄『弟』】打在哪一位對手面前：',
                options: opponents.map((o) => ({
                    value: o.index,
                    label: `${o.name}（面前 ${o.playedCards.length} 張人物）`
                }))
            });
        }

        const target = this.state.players[targetIdx];
        target.playedCards.push(card);
        this._log(`${player.name} 將【萊特兄『弟』】打在 ${target.name} 面前！`, 'play');
        this._emitState();

        const otherCards = target.playedCards
            .map((c, idx) => ({ c, idx }))
            .filter(({ c }) => c.uid !== card.uid);

        if (otherCards.length > 0 && player.hand.length < MAX_HAND_SIZE) {
            const pickedIdx = await this.askPlayer(playerIndex, {
                kind: 'choose_card',
                title: '【萊特兄『弟』】技能效果',
                subtitle: `從 ${target.name} 面前選擇另一張人物拿到你的手上：`,
                options: otherCards.map(({ c, idx }) => ({ value: idx, label: c.name, card: c }))
            });
            if (pickedIdx !== null && pickedIdx !== undefined && target.playedCards[pickedIdx]) {
                const taken = target.playedCards.splice(pickedIdx, 1)[0];
                player.hand.push(taken);
                this._log(`${player.name} 從 ${target.name} 面前將【${taken.name}】拿到手上！`, 'action');
            }
        }
    }

    /**
     * 解析並執行所有人物卡技能（技 / 戰）
     */
    async _resolveCardEffect(playerIndex, card) {
        if (card.type === SKILL_TYPES.NONE || card.type === SKILL_TYPES.HEAVEN) return;
        if (card.type === SKILL_TYPES.WAR) {
            await this._resolveWar(playerIndex, card);
            return;
        }

        const player = this.state.players[playerIndex];

        switch (card.id) {
            case 'plato': {
                // 你可以支付 2 文化，將面前一張領土翻面
                if (player.tokens.culture >= 2 && player.territories.length > 0) {
                    const use = await this.askPlayer(playerIndex, {
                        kind: 'confirm',
                        title: '【柏拉圖】技能效果',
                        subtitle: '是否支付 2 點文化，將你面前的一張領土翻面？',
                        defaultYes: player.territories.some(t => !t.isProsperous)
                    });
                    if (use) {
                        const chosen = await this.askPlayer(playerIndex, {
                            kind: 'choose_territory',
                            title: '【柏拉圖】選擇領土翻面',
                            subtitle: '選擇要翻面的領土：',
                            options: player.territories.map((t, idx) => ({
                                value: idx,
                                playerIndex,
                                territory: t,
                                label: `${t.continentInfo.name}（${t.isProsperous ? '繁榮面→荒涼面' : '荒涼面→繁榮面'}）`
                            }))
                        });
                        if (chosen !== null && chosen !== undefined && player.territories[chosen]) {
                            this._payToken(playerIndex, 'culture', 2);
                            const terr = player.territories[chosen];
                            terr.isProsperous = !terr.isProsperous;
                            this._log(`${player.name} 發動【柏拉圖】支付 2 文化，將【${terr.continentInfo.name}】翻面！`, 'build');
                            this._playSound('flip');
                            if (this.hooks.onTerritoryFlip) this.hooks.onTerritoryFlip(terr.uid, terr.isProsperous);
                        }
                    }
                }
                break;
            }

            case 'shakespeare': {
                this.state.players.forEach((p, idx) => {
                    const cnt = p.playedCards.filter(c => c.id === 'people').length;
                    if (cnt > 0) {
                        this._gainToken(idx, 'culture', cnt);
                        this._log(`【莎士比亞】${p.name} 面前有 ${cnt} 張人民，獲得 ${cnt} 點文化！`, 'action');
                    }
                });
                break;
            }

            case 'napoleon': {
                this.state.players.forEach((p, idx) => {
                    const cnt = p.playedCards.filter(c => c.id === 'people').length;
                    if (cnt > 0) {
                        this._gainToken(idx, 'military', cnt);
                        this._log(`【拿破崙】${p.name} 面前有 ${cnt} 張人民，獲得 ${cnt} 點武力！`, 'action');
                    }
                });
                break;
            }

            case 'picasso': {
                const redCards = player.hand.map((c, idx) => ({ c, idx })).filter(x => x.c.color === CARD_COLORS.RED);
                if (redCards.length > 0) {
                    const use = await this.askPlayer(playerIndex, {
                        kind: 'confirm',
                        title: '【畢卡索】技能效果',
                        subtitle: '是否從手上棄掉 1 張紅色人物，獲得 2 點文化？'
                    });
                    if (use) {
                        const pickedIdx = await this.askPlayer(playerIndex, {
                            kind: 'choose_card',
                            purpose: 'discard_own',
                            title: '【畢卡索】選擇要棄掉的紅色人物',
                            subtitle: '選擇 1 張紅色手牌棄掉：',
                            options: redCards.map(x => ({ value: x.idx, label: x.c.name, card: x.c }))
                        });
                        if (pickedIdx !== null && pickedIdx !== undefined) {
                            await this._discardCardByEffect(playerIndex, 'hand', pickedIdx);
                            this._gainToken(playerIndex, 'culture', 2);
                            this._log(`${player.name} 發動【畢卡索】獲得 2 點文化！`, 'action');
                        }
                    }
                }
                break;
            }

            case 'moses':
            case 'columbus': {
                const targetContinent = card.id === 'moses' ? 'asia' : 'north_america';
                const continentLabel = card.id === 'moses' ? '亞洲' : '北美洲';
                const deck = this.state.territoryDeck;
                if (deck.length >= 2) {
                    // 公開領土牌堆頂第二與第三張牌（索引 1 與 2）
                    const revealed = [];
                    if (deck.length >= 3) {
                        const third = deck.splice(2, 1)[0];
                        const second = deck.splice(1, 1)[0];
                        revealed.push(second, third);
                    } else {
                        revealed.push(deck.splice(1, 1)[0]);
                    }
                    const names = revealed.map(t => t.continentInfo.name).join('、');
                    this._log(`【${card.name}】公開領土牌堆頂第 2、3 張：${names}。`, 'action');

                    const matchIdx = revealed.findIndex(t => t.continent === targetContinent);
                    if (matchIdx !== -1) {
                        const won = revealed.splice(matchIdx, 1)[0];
                        player.territories.push(won);
                        this._log(`🎉 發現【${continentLabel}】！${player.name} 將它移到自己面前！`, 'build');
                        this._playSound('flip');
                    }
                    // 其餘放回牌堆最下面
                    deck.push(...revealed);
                } else {
                    this._log(`領土牌堆數量不足，【${card.name}】未能公開領土。`, 'info');
                }
                break;
            }

            case 'confucius': {
                if (this._payToken(playerIndex, 'culture', 1)) {
                    this._gainToken(playerIndex, 'military', 1);
                    this._log(`【孔子】${player.name} 將 1 點文化換成 1 點武力。`, 'action');
                }
                if (player.hand.length > 0 && this.state.discardPile.length > 0) {
                    const use = await this.askPlayer(playerIndex, {
                        kind: 'confirm',
                        title: '【孔子】棄牌交換',
                        subtitle: '是否從手上棄掉 1 張人物，並從棄牌堆選擇另一張同色人物拿到手上？',
                        defaultYes: false
                    });
                    if (use) {
                        const hIdx = await this.askPlayer(playerIndex, {
                            kind: 'choose_card',
                            purpose: 'discard_own',
                            title: '【孔子】選擇要棄掉的手牌',
                            subtitle: '選擇 1 張手牌棄掉：',
                            options: player.hand.map((c, idx) => ({ value: idx, label: c.name, card: c }))
                        });
                        if (hIdx !== null && hIdx !== undefined && player.hand[hIdx]) {
                            const discarded = await this._discardCardByEffect(playerIndex, 'hand', hIdx);
                            const sameColor = this.state.discardPile
                                .map((c, idx) => ({ c, idx }))
                                .filter(x => x.c.color === discarded.color && x.c.uid !== discarded.uid);
                            if (sameColor.length > 0 && player.hand.length < MAX_HAND_SIZE) {
                                const dIdx = await this.askPlayer(playerIndex, {
                                    kind: 'choose_card',
                                    title: '【孔子】從棄牌堆拿取同色人物',
                                    subtitle: '選擇另一張同色人物拿到手上：',
                                    options: sameColor.map(x => ({ value: x.idx, label: x.c.name, card: x.c }))
                                });
                                if (dIdx !== null && dIdx !== undefined && this.state.discardPile[dIdx]) {
                                    const taken = this.state.discardPile.splice(dIdx, 1)[0];
                                    player.hand.push(taken);
                                    this._log(`${player.name} 從棄牌堆將【${taken.name}】拿到手上！`, 'action');
                                }
                            }
                        }
                    }
                }
                break;
            }

            case 'beethoven': {
                if (this.state.discardPile.some(c => c.color === CARD_COLORS.RED)) {
                    this._gainToken(playerIndex, 'culture', 1);
                    this._log(`【貝多芬】棄牌堆中有紅色人物，${player.name} 獲得 1 點文化！`, 'action');
                } else {
                    this._log(`【貝多芬】棄牌堆中目前沒有紅色人物。`, 'info');
                }
                break;
            }

            case 'socrates': {
                if (player.hand.length > 0 && this.state.discardPile.length > 0) {
                    const use = await this.askPlayer(playerIndex, {
                        kind: 'confirm',
                        title: '【蘇格拉底】技能效果',
                        subtitle: '是否從手上棄掉 1 張人物（含人民），從棄牌堆選擇另一張人物拿到手上？',
                        defaultYes: false
                    });
                    if (use) {
                        const hIdx = await this.askPlayer(playerIndex, {
                            kind: 'choose_card',
                            purpose: 'discard_own',
                            title: '【蘇格拉底】選擇棄牌',
                            subtitle: '選擇要棄掉的手牌：',
                            options: player.hand.map((c, idx) => ({ value: idx, label: c.name, card: c }))
                        });
                        if (hIdx !== null && hIdx !== undefined && player.hand[hIdx]) {
                            const discarded = await this._discardCardByEffect(playerIndex, 'hand', hIdx);
                            const pool = this.state.discardPile
                                .map((c, idx) => ({ c, idx }))
                                .filter(x => x.c.uid !== discarded.uid);
                            if (pool.length > 0 && player.hand.length < MAX_HAND_SIZE) {
                                const dIdx = await this.askPlayer(playerIndex, {
                                    kind: 'choose_card',
                                    title: '【蘇格拉底】從棄牌堆選擇人物',
                                    subtitle: '選擇另一張人物拿到手上：',
                                    options: pool.map(x => ({ value: x.idx, label: x.c.name, card: x.c }))
                                });
                                if (dIdx !== null && dIdx !== undefined && this.state.discardPile[dIdx]) {
                                    const taken = this.state.discardPile.splice(dIdx, 1)[0];
                                    player.hand.push(taken);
                                    this._log(`${player.name} 發動【蘇格拉底】拿回【${taken.name}】！`, 'action');
                                }
                            }
                        }
                    }
                }
                break;
            }

            case 'einstein': {
                if (player.tokens.tech >= 2 && this.state.territoryDeck.length > 0) {
                    const topTerr = this.state.territoryDeck[0];
                    const use = await this.askPlayer(playerIndex, {
                        kind: 'confirm',
                        title: '【愛因斯坦】技能效果',
                        subtitle: `是否支付 2 點科技，直接將領土牌堆頂牌【${topTerr.continentInfo.name}】移到你面前？`,
                        defaultYes: true
                    });
                    if (use) {
                        this._payToken(playerIndex, 'tech', 2);
                        const t = this.state.territoryDeck.shift();
                        player.territories.push(t);
                        this._log(`${player.name} 發動【愛因斯坦】支付 2 科技，獲得領土【${t.continentInfo.name}】！`, 'build');
                    }
                }
                break;
            }

            case 'newton': {
                const otherBlues = player.playedCards
                    .map((c, idx) => ({ c, idx }))
                    .filter(x => x.c.color === CARD_COLORS.BLUE && x.c.uid !== card.uid);
                if (otherBlues.length > 0) {
                    const use = await this.askPlayer(playerIndex, {
                        kind: 'confirm',
                        title: '【牛頓】技能效果',
                        subtitle: '是否從你面前棄掉另一張藍色人物，獲得 2 點科技？',
                        defaultYes: true
                    });
                    if (use) {
                        const pickedIdx = await this.askPlayer(playerIndex, {
                            kind: 'choose_card',
                            purpose: 'discard_own',
                            title: '【牛頓】選擇要棄掉的藍色人物',
                            subtitle: '選擇面前另一張藍色人物棄掉：',
                            options: otherBlues.map(x => ({ value: x.idx, label: x.c.name, card: x.c }))
                        });
                        if (pickedIdx !== null && pickedIdx !== undefined) {
                            await this._discardCardByEffect(playerIndex, 'field', pickedIdx);
                            this._gainToken(playerIndex, 'tech', 2);
                            this._log(`${player.name} 發動【牛頓】獲得 2 點科技！`, 'action');
                        }
                    }
                }
                break;
            }

            case 'aristotle': {
                if (this._payToken(playerIndex, 'culture', 1)) {
                    this._gainToken(playerIndex, 'tech', 1);
                    this._log(`【亞里斯多德】${player.name} 將 1 點文化換成 1 點科技。`, 'action');
                }
                // 場上如果有【柏拉圖】，獲得 1 科技並棄掉【柏拉圖】
                for (let pIdx = 0; pIdx < this.state.players.length; pIdx++) {
                    const p = this.state.players[pIdx];
                    const platoIdx = p.playedCards.findIndex(c => c.id === 'plato');
                    if (platoIdx !== -1) {
                        this._gainToken(playerIndex, 'tech', 1);
                        this._log(`【亞里斯多德】吾愛吾師，吾更愛真理！獲得 1 點科技並棄掉 ${p.name} 面前的【柏拉圖】！`, 'action');
                        await this._discardCardByEffect(pIdx, 'field', platoIdx);
                        break;
                    }
                }
                break;
            }

            case 'cailun': {
                // 所有玩家從右手邊（前一位索引）玩家面前選一張蔡倫以外的人物拿到自己手上
                const n = this.state.players.length;
                const picks = [];
                for (let i = 0; i < n; i++) {
                    const rightIdx = (i - 1 + n) % n;
                    const rightP = this.state.players[rightIdx];
                    const eligible = rightP.playedCards
                        .map((c, idx) => ({ c, idx }))
                        .filter(x => x.c.id !== 'cailun');
                    if (eligible.length > 0 && this.state.players[i].hand.length < MAX_HAND_SIZE) {
                        const chosen = await this.askPlayer(i, {
                            kind: 'choose_card',
                            title: '【蔡倫】造紙流傳',
                            subtitle: `從右手邊 ${rightP.name} 面前選 1 張【蔡倫】以外的人物拿到自己手上：`,
                            options: eligible.map(x => ({ value: x.c.uid, label: x.c.name, card: x.c }))
                        });
                        if (chosen) picks.push({ receiver: i, from: rightIdx, uid: chosen });
                    }
                }
                for (const pk of picks) {
                    const fromP = this.state.players[pk.from];
                    const idx = fromP.playedCards.findIndex(c => c.uid === pk.uid);
                    if (idx !== -1) {
                        const taken = fromP.playedCards.splice(idx, 1)[0];
                        this.state.players[pk.receiver].hand.push(taken);
                        this._log(`【蔡倫】${this.state.players[pk.receiver].name} 從 ${fromP.name} 面前拿走了【${taken.name}】！`, 'action');
                    }
                }
                break;
            }

            case 'wright_bro_elder': {
                if (this._payToken(playerIndex, 'tech', 1)) {
                    this._gainToken(playerIndex, 'military', 1);
                    this._log(`【萊特『兄』弟】${player.name} 將 1 點科技換成 1 點武力。`, 'action');
                }
                for (let pIdx = 0; pIdx < this.state.players.length; pIdx++) {
                    if (pIdx === playerIndex) continue;
                    const p = this.state.players[pIdx];
                    const yIdx = p.playedCards.findIndex(c => c.id === 'wright_bro_younger');
                    if (yIdx !== -1) {
                        const brother = p.playedCards.splice(yIdx, 1)[0];
                        player.playedCards.push(brother);
                        this._log(`【萊特『兄』弟】兄弟重逢！將 ${p.name} 面前的【萊特兄『弟』】移到 ${player.name} 面前！`, 'action');
                        break;
                    }
                }
                break;
            }

            case 'copernicus': {
                // 所有玩家同時傳一張手牌給右手邊的玩家
                const n = this.state.players.length;
                const transfers = [];
                for (let i = 0; i < n; i++) {
                    const p = this.state.players[i];
                    if (p.hand.length > 0) {
                        const rightIdx = (i - 1 + n) % n;
                        const hIdx = await this.askPlayer(i, {
                            kind: 'choose_card',
                            purpose: 'discard_own',
                            title: '【哥白尼】天體運行',
                            subtitle: `選擇 1 張手牌傳給右手邊的 ${this.state.players[rightIdx].name}：`,
                            options: p.hand.map((c, idx) => ({ value: idx, label: c.name, card: c }))
                        });
                        if (hIdx !== null && hIdx !== undefined && p.hand[hIdx]) {
                            transfers.push({ from: i, to: rightIdx, uid: p.hand[hIdx].uid });
                        }
                    }
                }
                const movingCards = transfers.map(tr => {
                    const fromP = this.state.players[tr.from];
                    const idx = fromP.hand.findIndex(c => c.uid === tr.uid);
                    const c = idx !== -1 ? fromP.hand.splice(idx, 1)[0] : null;
                    return { to: tr.to, card: c };
                });
                for (const m of movingCards) {
                    if (m.card) this.state.players[m.to].hand.push(m.card);
                }
                this._log('【哥白尼】所有玩家同時將 1 張手牌傳給了右手邊的玩家！', 'action');
                break;
            }

            case 'galileo': {
                const opponents = this.state.players.filter((p, idx) => idx !== playerIndex && p.hand.length > 0);
                if (opponents.length === 0) break;

                const chosenColor = await this.askPlayer(playerIndex, {
                    kind: 'choice',
                    context: 'choose_color',
                    title: '【伽利略】望遠鏡觀測',
                    subtitle: '指定一個顏色，隨機查看一位對手的 2 張手牌並奪取同色牌：',
                    options: [
                        { value: CARD_COLORS.RED, label: '紅色（武力）' },
                        { value: CARD_COLORS.BLUE, label: '藍色（科技）' },
                        { value: CARD_COLORS.GREEN, label: '綠色（文化）' }
                    ]
                });
                let oppIdx = opponents[0].index;
                if (opponents.length > 1) {
                    oppIdx = await this.askPlayer(playerIndex, {
                        kind: 'choice',
                        title: '【伽利略】選擇觀測對象',
                        subtitle: '選擇要查看手牌的對手：',
                        options: opponents.map(o => ({ value: o.index, label: `${o.name}（手牌 ${o.hand.length} 張）` }))
                    });
                }
                const opp = this.state.players[oppIdx];
                const shuffledIdxs = shuffle(opp.hand.map((_, i) => i)).slice(0, 2);
                const peeked = shuffledIdxs.map(i => opp.hand[i]);
                const colorLabel = chosenColor === 'red' ? '紅色' : (chosenColor === 'blue' ? '藍色' : '綠色');
                this._log(`【伽利略】${player.name} 指定${colorLabel}，觀測 ${opp.name} 的 ${peeked.length} 張手牌！`, 'action');

                let stolenCount = 0;
                for (const pc of peeked) {
                    if (pc.color === chosenColor && player.hand.length < MAX_HAND_SIZE) {
                        const realIdx = opp.hand.findIndex(c => c.uid === pc.uid);
                        if (realIdx !== -1) {
                            opp.hand.splice(realIdx, 1);
                            player.hand.push(pc);
                            stolenCount++;
                        }
                    }
                }
                this._log(`【伽利略】觀測結果：奪得 ${stolenCount} 張${colorLabel}人物牌！`, 'action');
                break;
            }

            case 'darwin': {
                // 所有玩家同時猜拳一次，輸給發動者的玩家必須從面前棄掉一張人物
                this._log(`【達爾文】物競天擇！全體玩家同時猜拳一次，輸給 ${player.name} 者須棄掉面前 1 張人物！`, 'war');
                const throws = {};
                for (let i = 0; i < this.state.players.length; i++) {
                    throws[i] = await this.askPlayer(i, {
                        kind: 'rps',
                        title: '【達爾文】物競天擇全員猜拳',
                        subtitle: `${this.state.players[i].name} 請出拳！`,
                        isAttacker: i === playerIndex
                    });
                }
                const myThrow = throws[playerIndex];
                const summary = this.state.players.map((p, i) => `${p.name}:${RPS_LABELS[throws[i]]}`).join('｜');
                this._log(`全員出拳結果：${summary}`, 'war');

                for (let i = 0; i < this.state.players.length; i++) {
                    if (i === playerIndex) continue;
                    const cmp = compareRPS(myThrow, throws[i]);
                    if (cmp === 1 && this.state.players[i].playedCards.length > 0) {
                        const loser = this.state.players[i];
                        const dIdx = await this.askPlayer(i, {
                            kind: 'choose_card',
                            purpose: 'discard_own',
                            title: '【達爾文】淘汰適者生存',
                            subtitle: `${loser.name} 猜拳落敗！請選擇面前 1 張人物棄掉：`,
                            options: loser.playedCards.map((c, idx) => ({ value: idx, label: c.name, card: c }))
                        });
                        if (dIdx !== null && dIdx !== undefined) {
                            await this._discardCardByEffect(i, 'field', dIdx);
                        }
                    }
                }
                break;
            }

            case 'augustus': {
                // 棄掉場上一張人物，然後場上如果有【凱撒】，獲得 1 武力並棄掉【凱撒】
                const allField = [];
                this.state.players.forEach((p, pIdx) => {
                    p.playedCards.forEach((c, cIdx) => {
                        if (c.uid !== card.uid) {
                            allField.push({ value: `${pIdx}:${cIdx}`, label: `${p.name} 面前的【${c.name}】`, card: c });
                        }
                    });
                });
                if (allField.length > 0) {
                    const picked = await this.askPlayer(playerIndex, {
                        kind: 'choose_card',
                        title: '【奧古斯都】技能效果',
                        subtitle: '選擇場上 1 張人物棄掉：',
                        options: allField
                    });
                    if (picked) {
                        const [tp, tc] = picked.split(':').map(Number);
                        await this._discardCardByEffect(tp, 'field', tc);
                    }
                }
                // 檢查場上是否還有凱撒
                for (let pIdx = 0; pIdx < this.state.players.length; pIdx++) {
                    const p = this.state.players[pIdx];
                    const cIdx = p.playedCards.findIndex(c => c.id === 'caesar');
                    if (cIdx !== -1) {
                        this._gainToken(playerIndex, 'military', 1);
                        this._log(`【奧古斯都】繼承羅馬！獲得 1 點武力並棄掉 ${p.name} 面前的【凱撒】！`, 'action');
                        await this._discardCardByEffect(pIdx, 'field', cIdx);
                        break;
                    }
                }
                break;
            }
        }
    }

    /**
     * 完整戰爭猜拳決鬥系統（支援全部 7 位戰爭偉人特殊能力）
     */
    async _resolveWar(attackerIndex, warCard) {
        const attacker = this.state.players[attackerIndex];
        const territoryOptions = [];
        this.state.players.forEach((p, pIdx) => {
            if (pIdx !== attackerIndex) {
                p.territories.forEach((t, tIdx) => {
                    territoryOptions.push({
                        value: `${pIdx}:${tIdx}`,
                        playerIndex: pIdx,
                        territory: t,
                        label: `${p.name} 的【${t.continentInfo.name}】（${t.isProsperous ? `繁榮面 ${t.yellowStars}黃星` : `荒涼面 ${t.blackStars}黑星`}）`
                    });
                });
            }
        });

        if (territoryOptions.length === 0) {
            this._log(`場上對手沒有可攻打的領土，【${warCard.name}】直接留在面前。`, 'info');
            return;
        }

        const chosenTarget = await this.askPlayer(attackerIndex, {
            kind: 'choose_territory',
            title: `⚔️【${warCard.name}】發起戰爭`,
            subtitle: '指定一位對手的一張領土作為攻打目標：',
            options: territoryOptions
        });
        if (!chosenTarget) return;

        const [defenderIndex, targetTerrIdx] = chosenTarget.split(':').map(Number);
        const defender = this.state.players[defenderIndex];
        const targetTerr = defender.territories[targetTerrIdx];

        this._log(`⚔️ ${attacker.name} 以【${warCard.name}】向 ${defender.name} 的【${targetTerr.continentInfo.name}】發起戰爭！`, 'war');
        this._playSound('war');

        let isBo3 = false; // 查理曼可改 3 戰 2 勝
        let attWins = 0;
        let defWins = 0;
        let battleRound = 1;

        while (!this.aborted) {
            let caesarPrediction = null;

            // 凱撒（或依規則任何猜拳皆可預告，這裡對凱撒強制詢問預告）
            if (warCard.id === 'caesar') {
                caesarPrediction = await this.askPlayer(attackerIndex, {
                    kind: 'choice',
                    title: '【凱撒】戰前預告',
                    subtitle: '預告你這次要出的拳（若實際出拳與預告相同，獲得 1 點武力）：',
                    options: [
                        { value: 'scissors', label: '預告：剪刀' },
                        { value: 'rock', label: '預告：石頭' },
                        { value: 'paper', label: '預告：布' }
                    ]
                });
                this._log(`【凱撒】${attacker.name} 公開預告將出「${RPS_LABELS[caesarPrediction]}」！`, 'war');
            }

            let attThrow = null;
            let defThrow = null;
            let roundResult = 0; // 1 = 攻勝, -1 = 守勝, 0 = 平手

            if (warCard.id === 'genghis_khan') {
                // 成吉思汗：雙方一齊出左右手，右手對左手、左手對右手，攻方選一邊判定勝負！
                const attHands = await this.askPlayer(attackerIndex, {
                    kind: 'rps_double',
                    title: `【成吉思汗】第 ${battleRound} 回合雙手出拳`,
                    subtitle: `${attacker.name} 請選擇左手與右手要出的拳：`
                });
                const defHands = await this.askPlayer(defenderIndex, {
                    kind: 'rps_double',
                    title: `【成吉思汗】第 ${battleRound} 回合雙手迎戰`,
                    subtitle: `${defender.name} 請選擇左手與右手要出的拳：`
                });
                const leftMatch = compareRPS(attHands.left, defHands.right);  // 攻左 vs 守右
                const rightMatch = compareRPS(attHands.right, defHands.left); // 攻右 vs 守左

                const sidePick = await this.askPlayer(attackerIndex, {
                    kind: 'choice',
                    title: '【成吉思汗】選擇判定邊',
                    subtitle: `你的左手(${RPS_LABELS[attHands.left]}) vs 對方右手(${RPS_LABELS[defHands.right]}) ｜ 你的右手(${RPS_LABELS[attHands.right]}) vs 對方左手(${RPS_LABELS[defHands.left]})`,
                    options: [
                        { value: 'left', label: `選左手對決（${leftMatch === 1 ? '你贏' : leftMatch === -1 ? '對方贏' : '平手'}）` },
                        { value: 'right', label: `選右手對決（${rightMatch === 1 ? '你贏' : rightMatch === -1 ? '對方贏' : '平手'}）` }
                    ]
                });
                if (sidePick === 'left') {
                    attThrow = attHands.left;
                    defThrow = defHands.right;
                    roundResult = leftMatch;
                } else {
                    attThrow = attHands.right;
                    defThrow = defHands.left;
                    roundResult = rightMatch;
                }
            } else {
                // 一般單手猜拳
                attThrow = await this.askPlayer(attackerIndex, {
                    kind: 'rps',
                    title: `⚔️【${warCard.name}】第 ${battleRound} 回合猜拳`,
                    subtitle: `${attacker.name}（攻方）請出拳${caesarPrediction ? `（已預告：${RPS_LABELS[caesarPrediction]}）` : ''}：`,
                    attackerCardId: warCard.id,
                    isAttacker: true,
                    caesarPrediction
                });
                defThrow = await this.askPlayer(defenderIndex, {
                    kind: 'rps',
                    title: `🛡️ 防守【${targetTerr.continentInfo.name}】第 ${battleRound} 回合`,
                    subtitle: `${defender.name}（守方）請出拳迎戰 ${attacker.name} 的【${warCard.name}】${caesarPrediction ? `（對手預告：${RPS_LABELS[caesarPrediction]}）` : ''}：`,
                    attackerCardId: warCard.id,
                    isAttacker: false,
                    caesarPrediction
                });
                roundResult = compareRPS(attThrow, defThrow);
            }

            // 通知 UI 展示本回合出拳結果
            if (this.hooks.onWarUpdate) {
                await this.hooks.onWarUpdate({
                    attacker,
                    defender,
                    warCard,
                    targetTerr,
                    attThrow,
                    defThrow,
                    roundResult,
                    attWins,
                    defWins,
                    isBo3,
                    battleRound,
                    duration: this.getAIDelays().warClash
                });
            }

            this._log(`猜拳第 ${battleRound} 回合：${attacker.name}(${RPS_LABELS[attThrow]}) vs ${defender.name}(${RPS_LABELS[defThrow]})`, 'war');

            // 觸發戰爭中偉人即時特效
            if (warCard.id === 'caesar' && caesarPrediction && attThrow === caesarPrediction) {
                this._gainToken(attackerIndex, 'military', 1);
                this._log(`【凱撒】言出必行！實際出拳與預告相同，${attacker.name} 獲得 1 點武力！`, 'war');
            }

            if (warCard.id === 'qin_shi_huang' && attThrow === 'rock') {
                const gbCards = defender.playedCards
                    .map((c, idx) => ({ c, idx }))
                    .filter(x => x.c.color === CARD_COLORS.GREEN || x.c.color === CARD_COLORS.BLUE);
                if (gbCards.length > 0) {
                    const pick = await this.askPlayer(attackerIndex, {
                        kind: 'choose_card',
                        title: '【秦始皇】焚書坑儒',
                        subtitle: `你出了石頭！選擇棄掉 ${defender.name} 面前 1 張綠色或藍色人物：`,
                        options: gbCards.map(x => ({ value: x.idx, label: x.c.name, card: x.c }))
                    });
                    if (pick !== null && pick !== undefined) {
                        await this._discardCardByEffect(defenderIndex, 'field', pick);
                    }
                }
            }

            if (warCard.id === 'constantine' && defThrow === 'scissors' && defender.playedCards.length > 0) {
                const pick = await this.askPlayer(attackerIndex, {
                    kind: 'choose_card',
                    title: '【君士坦丁】收編人才',
                    subtitle: `對手出了剪刀！從 ${defender.name} 面前選擇 1 張人物移到你面前：`,
                    options: defender.playedCards.map((c, idx) => ({ value: idx, label: c.name, card: c }))
                });
                if (pick !== null && pick !== undefined && defender.playedCards[pick]) {
                    const moved = defender.playedCards.splice(pick, 1)[0];
                    attacker.playedCards.push(moved);
                    this._log(`【君士坦丁】將 ${defender.name} 面前的【${moved.name}】移到 ${attacker.name} 面前！`, 'war');
                }
            }

            // 亞歷山大：對方面前有歐、亞、非洲時，平手算你贏！
            if (warCard.id === 'alexander' && roundResult === 0) {
                const hasOldWorld = defender.territories.some(t => ['europe', 'asia', 'africa'].includes(t.continent));
                if (hasOldWorld) {
                    roundResult = 1;
                    this._log(`【亞歷山大】東征霸氣！對手擁有歐/亞/非洲領土，平手判定 ${attacker.name} 獲勝！`, 'war');
                }
            }

            // 阿育王：平手時棄掉對方面前一張人物
            if (warCard.id === 'ashoka' && roundResult === 0 && defender.playedCards.length > 0) {
                const pick = await this.askPlayer(attackerIndex, {
                    kind: 'choose_card',
                    title: '【阿育王】平手震懾',
                    subtitle: `猜拳平手！選擇棄掉 ${defender.name} 面前 1 張人物：`,
                    options: defender.playedCards.map((c, idx) => ({ value: idx, label: c.name, card: c }))
                });
                if (pick !== null && pick !== undefined) {
                    await this._discardCardByEffect(defenderIndex, 'field', pick);
                }
            }

            // 結算本回合勝負
            if (roundResult === 0) {
                this._log('雙方平手！繼續猜拳！', 'war');
                battleRound++;
                continue;
            }

            if (roundResult === 1) attWins++;
            else defWins++;

            // 查理曼特權：第一次猜輸時可要求改成「3戰2勝」！
            if (warCard.id === 'charlemagne' && !isBo3 && defWins === 1) {
                const askBo3 = await this.askPlayer(attackerIndex, {
                    kind: 'choice',
                    context: 'charlemagne_bo3',
                    title: '【查理曼】帝王逆轉',
                    subtitle: '你輸掉了這一局！是否要求將本次戰爭改為「3戰2勝」？',
                    options: [
                        { value: 'yes', label: '改成 3 戰 2 勝！繼續再戰！' },
                        { value: 'no', label: '認輸結束戰爭' }
                    ]
                });
                if (askBo3 === 'yes') {
                    isBo3 = true;
                    this._log(`【查理曼】${attacker.name} 要求改成「3戰2勝」！（目前 0:1）`, 'war');
                    battleRound++;
                    continue;
                }
            }

            const neededWins = isBo3 ? 2 : 1;
            if (attWins >= neededWins) {
                // 攻擊方獲勝！
                if (targetTerr.isProsperous) {
                    targetTerr.isProsperous = false;
                    this._log(`🔥 戰爭勝利！${defender.name} 的繁榮領土【${targetTerr.continentInfo.name}】遭到戰火摧殘，翻回白色荒涼面！`, 'war');
                    this._playSound('flip');
                    if (this.hooks.onTerritoryFlip) this.hooks.onTerritoryFlip(targetTerr.uid, false);
                } else {
                    const realIdx = defender.territories.findIndex(t => t.uid === targetTerr.uid);
                    if (realIdx !== -1) {
                        const conquered = defender.territories.splice(realIdx, 1)[0];
                        attacker.territories.push(conquered);
                    }
                    this._log(`🚩 戰爭大捷！${attacker.name} 成功奪取了 ${defender.name} 的【${targetTerr.continentInfo.name}】！`, 'victory');
                    this._playSound('victory');
                }
                break;
            } else if (defWins >= neededWins) {
                this._log(`🛡️ ${defender.name} 成功守住了【${targetTerr.continentInfo.name}】！`, 'war');
                break;
            }

            battleRound++;
        }
    }

    /**
     * 結算階段：
     * 1. 面前紅/綠/藍人物發放標記，人民三選一
     * 2. 將場上和棄牌堆所有人物洗回牌庫（不觸發天），每人抽 3 張（上限 6 張）
     * 3. 最後一位 PASS 玩家的左手邊（下一位順時針）成為下一輪起始玩家
     */
    async _runSettlementPhase() {
        this.state.phase = 'settlement';
        this._log(`═══ 第 ${this.state.round} 輪全員 PASS，進入結算階段！ ═══`, 'system');
        this._emitState();
        await this._delay(600);

        for (let i = 0; i < this.state.players.length; i++) {
            const p = this.state.players[i];
            let mGain = 0, cGain = 0, tGain = 0;
            let peopleCount = 0;

            for (const c of p.playedCards) {
                if (c.color === CARD_COLORS.RED) mGain++;
                else if (c.color === CARD_COLORS.GREEN) cGain++;
                else if (c.color === CARD_COLORS.BLUE) tGain++;
                else if (c.id === 'people') peopleCount++;
            }

            for (let k = 0; k < peopleCount; k++) {
                const chosen = await this.askPlayer(i, {
                    kind: 'choice',
                    context: 'people_settlement',
                    title: `【人民】結算資源選擇 (${k + 1}/${peopleCount})`,
                    subtitle: `${p.name} 面前有【人民】，請從三種發展點數中選擇 1 點：`,
                    options: [
                        { value: 'military', label: '獲得 +1 武力' },
                        { value: 'culture', label: '獲得 +1 文化' },
                        { value: 'tech', label: '獲得 +1 科技' }
                    ]
                });
                if (chosen === 'military') mGain++;
                else if (chosen === 'culture') cGain++;
                else if (chosen === 'tech') tGain++;
            }

            const am = this._gainToken(i, 'military', mGain);
            const ac = this._gainToken(i, 'culture', cGain);
            const at = this._gainToken(i, 'tech', tGain);
            if (am + ac + at > 0) {
                this._log(`${p.name} 結算獲得：武力+${am}、文化+${ac}、科技+${at}`, 'build');
            }
        }

        // 將場上與棄牌堆人物全部洗回牌庫（此時不算從場上棄牌）
        const recycle = [...this.state.discardPile];
        this.state.discardPile = [];
        for (const p of this.state.players) {
            recycle.push(...p.playedCards);
            p.playedCards = [];
            p.passed = false;
        }
        this.state.characterDeck = shuffle([...this.state.characterDeck, ...recycle]);

        // 每人抽 3 張牌（手牌上限 6 張）
        for (let i = 0; i < this.state.players.length; i++) {
            const drawn = this._drawCards(i, 3);
            this._log(`${this.state.players[i].name} 補充了 ${drawn} 張手牌（目前 ${this.state.players[i].hand.length}/6 張）。`, 'info');
        }

        // 下一輪起始玩家 = 最後一位 PASS 的左手邊（順時針下一位）
        this.state.round += 1;
        this.state.currentPlayerIndex = (this.state.lastPassedPlayerIndex + 1) % this.state.players.length;
        this.state.phase = 'action';

        this._log(`═══ 第 ${this.state.round} 輪開始！由 ${this.state.players[this.state.currentPlayerIndex].name} 先手！ ═══`, 'system');
        this._playSound('round');
        this._emitState();
        await this._checkTurnFlow();
    }
}
