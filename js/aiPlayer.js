/**
 * 《偉人の猜拳戰略》Conflicting Legends — 智慧電腦玩家 AI 決策引擎
 * 負責評估勝利條件、行動優先級、技能目標選擇、猜拳心理戰與結算資源選擇
 */

import { CARD_COLORS, SKILL_TYPES } from './cardData.js';

const RPS_OPTIONS = ['scissors', 'rock', 'paper'];

function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * 計算玩家目前的淨星星數與大洲收集數
 */
export function evaluatePlayerScore(player) {
    let yellow = 0;
    let black = 0;
    const continents = new Set();
    for (const t of player.territories) {
        continents.add(t.continent);
        if (t.isProsperous) yellow += t.yellowStars;
        else black += t.blackStars;
    }
    return {
        yellow,
        black,
        netStars: yellow - black,
        continentCount: continents.size,
        continents
    };
}

/**
 * 電腦玩家在「行動階段」選擇要執行的主動作
 */
export function decideMainAction(state, playerIndex) {
    const player = state.players[playerIndex];
    const myScore = evaluatePlayerScore(player);

    // 1. 優先檢查：能否靠「建設」直接獲勝或大量加分？
    const buildable = [];
    player.territories.forEach((t, idx) => {
        if (!t.isProsperous) {
            if (player.tokens.culture >= t.buildCost) {
                buildable.push({ idx, territory: t, payType: 'culture', gain: t.yellowStars + t.blackStars });
            }
            if (player.tokens.tech >= t.buildCost) {
                buildable.push({ idx, territory: t, payType: 'tech', gain: t.yellowStars + t.blackStars });
            }
        }
    });
    buildable.sort((a, b) => b.gain - a.gain);
    if (buildable.length > 0) {
        const best = buildable[0];
        // 若建設後直接獲勝，或者分數收益高，立即建設！
        if (myScore.netStars + best.gain >= 10 || best.gain >= 4 || Math.random() < 0.72) {
            return {
                action: 'build',
                territoryIndex: best.idx,
                payType: best.payType
            };
        }
    }

    // 2. 檢查：能否「擴張」領土（尤其是缺的大洲或高黃星領土）？
    if (state.territoryDeck.length > 0) {
        const topTerr = state.territoryDeck[0];
        if (player.tokens.military >= topTerr.militaryCost) {
            const isNewContinent = !myScore.continents.has(topTerr.continent);
            if (isNewContinent || myScore.continentCount >= 4 || player.tokens.military >= topTerr.militaryCost + 1) {
                return { action: 'expand' };
            }
        }
    }

    // 3. 檢查：手牌是否有好用的偉人可打？
    if (player.hand.length > 0) {
        // 為每張手牌評分
        const scoredCards = player.hand.map((card, handIdx) => {
            let score = 20;
            // 戰爭卡：若有對手有領土，評估是否開戰
            if (card.type === SKILL_TYPES.WAR) {
                const hasOpponentTerr = state.players.some((p, i) => i !== playerIndex && p.territories.length > 0);
                score = hasOpponentTerr ? 42 : -10;
            }
            // 柏拉圖：若有文化>=2且有白面領土，極高價值
            if (card.id === 'plato' && player.tokens.culture >= 2 && player.territories.some(t => !t.isProsperous)) {
                score = 68;
            }
            // 愛因斯坦：若有科技>=2且牌堆有領土，極高價值
            if (card.id === 'einstein' && player.tokens.tech >= 2 && state.territoryDeck.length > 0) {
                score = 65;
            }
            // 天牌（老子/釋迦牟尼/耶穌）平常保留，除非想拿文化點數
            if (card.type === SKILL_TYPES.HEAVEN) {
                score = 16;
            }
            // 人民卡：前期先鋪場很棒
            if (card.id === 'people') {
                score = 34;
            }
            // 莎士比亞/拿破崙：若面前有人民則加分
            if ((card.id === 'shakespeare' || card.id === 'napoleon') && player.playedCards.some(c => c.id === 'people')) {
                score = 52;
            }
            // 萊特兄『弟』：若對手有牌才值得打
            if (card.id === 'wright_bro_younger') {
                const oppHasCard = state.players.some((p, i) => i !== playerIndex && p.playedCards.length > 0);
                score = oppHasCard ? 46 : 5;
            }
            return { handIdx, card, score: score + Math.random() * 8 };
        });

        scoredCards.sort((a, b) => b.score - a.score);
        // 如果手牌還多，或前幾張分數夠高就出牌；若只剩1張且是天牌，可能選擇 PASS 保留
        const bestCard = scoredCards[0];
        if (bestCard.score > 14 && (player.hand.length > 1 || bestCard.score > 25)) {
            return {
                action: 'play',
                handIndex: bestCard.handIdx
            };
        }
    }

    // 4. 沒有更好的行動時選擇 PASS
    return { action: 'pass' };
}

/**
 * 電腦玩家回應各種互動請求（Prompt）
 */
export function answerPromptAI(state, playerIndex, prompt) {
    const player = state.players[playerIndex];

    switch (prompt.kind) {
        case 'confirm':
            // 決定是否發動「你可以...」的可選技能
            return prompt.defaultYes !== undefined ? prompt.defaultYes : true;

        case 'choice': {
            // 一般選項列表（含人民結算三選一、顏色選擇、查理曼三戰兩勝等）
            if (prompt.context === 'people_settlement') {
                // 優先補齊接近建設或擴張的資源
                const needBuild = player.territories.find(t => !t.isProsperous);
                if (needBuild) {
                    if (player.tokens.culture >= player.tokens.tech) return 'culture';
                    return 'tech';
                }
                return 'military';
            }
            if (prompt.context === 'charlemagne_bo3') {
                return 'yes'; // 猜輸當然要改三戰兩勝！
            }
            if (prompt.context === 'choose_color') {
                return randomChoice([CARD_COLORS.RED, CARD_COLORS.BLUE, CARD_COLORS.GREEN]);
            }
            // 預設選第一個有效選項
            return prompt.options[0]?.value;
        }

        case 'rps': {
            // 單手猜拳（若使用秦始皇，提高出石頭機率；若對手是君士坦丁，減少出剪刀）
            if (prompt.attackerCardId === 'qin_shi_huang' && prompt.isAttacker && Math.random() < 0.55) {
                return 'rock';
            }
            if (prompt.attackerCardId === 'constantine' && !prompt.isAttacker && Math.random() < 0.7) {
                return randomChoice(['rock', 'paper']);
            }
            if (prompt.caesarPrediction && prompt.isAttacker && Math.random() < 0.6) {
                return prompt.caesarPrediction;
            }
            return randomChoice(RPS_OPTIONS);
        }

        case 'rps_double': {
            // 成吉思汗左右手同時出拳
            const left = randomChoice(RPS_OPTIONS);
            const right = randomChoice(RPS_OPTIONS.filter(x => x !== left));
            return { left, right };
        }

        case 'choose_territory': {
            // 選擇要攻擊的對手領土（優先搶分數高的對手、或搶自己缺的大洲、或搶黃星高的領土）
            const myScore = evaluatePlayerScore(player);
            let bestOpt = prompt.options[0];
            let bestVal = -999;
            for (const opt of prompt.options) {
                const terr = opt.territory;
                const ownerScore = evaluatePlayerScore(state.players[opt.playerIndex]);
                let v = ownerScore.netStars * 2 + terr.yellowStars;
                if (!terr.isProsperous && !myScore.continents.has(terr.continent)) v += 8;
                if (terr.isProsperous) v += 4;
                if (v > bestVal) {
                    bestVal = v;
                    bestOpt = opt;
                }
            }
            return bestOpt.value;
        }

        case 'choose_card': {
            // 從候選卡片清單中選一張（優先選天牌來棄掉觸發效果，若是要偷別人的牌則選高價值牌）
            if (prompt.purpose === 'discard_own') {
                const heaven = prompt.options.find(o => o.card.type === SKILL_TYPES.HEAVEN);
                if (heaven) return heaven.value;
                return prompt.options[0]?.value;
            }
            return prompt.options[0]?.value;
        }

        case 'choose_multi_cards': {
            // 老子棄掉任意數量人物換文化：棄掉手上的天牌或普通牌最多2張
            const picked = prompt.options.slice(0, Math.min(2, prompt.options.length)).map(o => o.value);
            return picked;
        }

        default:
            return prompt.options ? prompt.options[0]?.value : null;
    }
}
