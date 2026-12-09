/**
 * 《偉人の猜拳戰略》Conflicting Legends — 介面互動控制器
 * 負責大廳設定、HUD 更新、全真人熱座防偷看、戰爭猜拳互動、牌卡圖鑑、卡片檢視與吉祥物自由拖曳
 */

import {
    CHARACTER_DEFINITIONS,
    createTerritoryDeck
} from './cardData.js';
import {
    getCharacterCardDataUrl,
    getCharacterBackDataUrl,
    getTerritoryCardDataUrl
} from './cardRenderer.js';
import { evaluatePlayerScore } from './aiPlayer.js';
import { RPS_LABELS } from './gameEngine.js';
import { soundFx } from './soundFx.js';

const RPS_FA_ICON = {
    scissors: 'fa-hand-scissors',
    rock: 'fa-hand-back-fist',
    paper: 'fa-hand'
};

export class UIController {
    constructor(engine, scene3d) {
        this.engine = engine;
        this.scene3d = scene3d;
        this.lastViewingHumanIndex = null;
        this.lobbyPlayers = [
            { name: '玩家 1', isAI: false },
            { name: '電腦・快樂鯉魚', isAI: true },
            { name: '電腦・秋老虎', isAI: true },
            { name: '電腦・公民神', isAI: true }
        ];
        this.playerCount = 4;
        this.aiSpeed = 'normal';
        this.theme = localStorage.getItem('cl_theme') || 'dark';
        this.aiBannerTimer = null;

        this._cacheElements();
        this._bindHeaderAndModals();
        this._bindLobby();
        this._bindActionButtons();
        this._initMascotDraggable();
        this.applyTheme(this.theme);
        this.applyAISpeed(this.aiSpeed);
    }

    _cacheElements() {
        this.el = {
            gameHud: document.getElementById('game-hud'),
            playersPanel: document.getElementById('players-panel'),
            roundNum: document.getElementById('round-num'),
            charDeckCount: document.getElementById('char-deck-count'),
            discardCount: document.getElementById('discard-count'),
            terrDeckCount: document.getElementById('terr-deck-count'),
            logList: document.getElementById('game-log-list'),
            turnText: document.getElementById('turn-text'),
            handOwnerName: document.getElementById('hand-owner-name'),
            handCount: document.getElementById('hand-count'),
            handCards: document.getElementById('hand-cards'),
            btnExpand: document.getElementById('btn-action-expand'),
            btnBuild: document.getElementById('btn-action-build'),
            btnPass: document.getElementById('btn-action-pass'),

            lobbyModal: document.getElementById('lobby-modal'),
            lobbyPlayerList: document.getElementById('lobby-player-list'),
            promptModal: document.getElementById('prompt-modal'),
            promptTitle: document.getElementById('prompt-title'),
            promptSubtitle: document.getElementById('prompt-subtitle'),
            promptBody: document.getElementById('prompt-body'),
            privacyModal: document.getElementById('privacy-modal'),
            privacyTitle: document.getElementById('privacy-title'),
            privacyDesc: document.getElementById('privacy-desc'),
            btnPrivacyReady: document.getElementById('btn-privacy-ready'),

            warOverlay: document.getElementById('war-clash-overlay'),
            warTitle: document.getElementById('war-clash-title'),
            warAttName: document.getElementById('war-att-name'),
            warAttHand: document.getElementById('war-att-hand'),
            warAttLabel: document.getElementById('war-att-label'),
            warDefName: document.getElementById('war-def-name'),
            warDefHand: document.getElementById('war-def-hand'),
            warDefLabel: document.getElementById('war-def-label'),
            warResult: document.getElementById('war-clash-result'),

            inspectModal: document.getElementById('card-inspect-modal'),
            inspectImg: document.getElementById('inspect-img'),
            inspectName: document.getElementById('inspect-name'),
            inspectMeta: document.getElementById('inspect-meta'),
            inspectDesc: document.getElementById('inspect-desc'),
            inspectActions: document.getElementById('inspect-actions'),

            galleryModal: document.getElementById('gallery-modal'),
            galleryGrid: document.getElementById('gallery-grid'),
            rulesModal: document.getElementById('rules-modal'),
            victoryModal: document.getElementById('victory-modal'),
            victoryWinner: document.getElementById('victory-winner-name'),
            victoryReason: document.getElementById('victory-reason'),
            victoryBoard: document.getElementById('victory-scoreboard'),

            btnTheme: document.getElementById('btn-theme'),
            themeLabel: document.getElementById('theme-label'),
            btnAISpeed: document.getElementById('btn-ai-speed'),
            aiSpeedLabel: document.getElementById('ai-speed-label'),
            aiBanner: document.getElementById('ai-action-banner'),
            aiBannerImg: document.getElementById('ai-banner-img'),
            aiBannerTitle: document.getElementById('ai-banner-title'),
            aiBannerDesc: document.getElementById('ai-banner-desc')
        };
    }

    _bindHeaderAndModals() {
        document.getElementById('btn-cam-default').addEventListener('click', () => {
            this.scene3d.setCameraPreset('default');
        });
        document.getElementById('btn-cam-top').addEventListener('click', () => {
            this.scene3d.setCameraPreset('top');
        });
        this.el.btnTheme.addEventListener('click', () => {
            this.applyTheme(this.theme === 'dark' ? 'light' : 'dark');
        });
        this.el.btnAISpeed.addEventListener('click', () => {
            const order = ['slow', 'normal', 'fast'];
            const next = order[(order.indexOf(this.aiSpeed) + 1) % order.length];
            this.applyAISpeed(next);
        });
        document.getElementById('btn-gallery').addEventListener('click', () => this.openGallery('all'));
        document.getElementById('btn-open-gallery-lobby').addEventListener('click', () => this.openGallery('all'));
        document.getElementById('btn-close-gallery').addEventListener('click', () => this.el.galleryModal.classList.add('hidden'));

        document.getElementById('btn-rules').addEventListener('click', () => this.el.rulesModal.classList.remove('hidden'));
        document.getElementById('btn-close-rules').addEventListener('click', () => this.el.rulesModal.classList.add('hidden'));
        document.getElementById('btn-close-inspect').addEventListener('click', () => this.el.inspectModal.classList.add('hidden'));

        const btnSound = document.getElementById('btn-sound');
        btnSound.addEventListener('click', () => {
            soundFx.enabled = !soundFx.enabled;
            btnSound.innerHTML = soundFx.enabled
                ? '<i class="fa-solid fa-volume-high"></i>'
                : '<i class="fa-solid fa-volume-xmark"></i>';
        });

        document.getElementById('btn-lobby').addEventListener('click', () => {
            this.engine.stopGame();
            this.el.victoryModal.classList.add('hidden');
            this.el.promptModal.classList.add('hidden');
            this.el.lobbyModal.classList.remove('hidden');
        });

        document.getElementById('btn-victory-restart').addEventListener('click', () => {
            this.el.victoryModal.classList.add('hidden');
            this.el.lobbyModal.classList.remove('hidden');
        });

        document.getElementById('btn-toggle-log').addEventListener('click', (e) => {
            this.el.logList.classList.toggle('collapsed');
            const icon = e.currentTarget.querySelector('i');
            icon.className = this.el.logList.classList.contains('collapsed')
                ? 'fa-solid fa-chevron-down'
                : 'fa-solid fa-chevron-up';
        });

        document.getElementById('pill-discard').addEventListener('click', () => this.showDiscardPileModal());

        // 圖鑑分頁
        document.querySelectorAll('.gal-tab').forEach((tab) => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.gal-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.openGallery(tab.dataset.filter);
            });
        });
    }

    _bindLobby() {
        const DEFAULT_BOT_NAMES = ['電腦・快樂鯉魚', '電腦・秋老虎', '電腦・公民神', '電腦・神秘客'];

        const syncControlsHighlight = () => {
            document.querySelectorAll('.count-pill').forEach((x) => {
                x.classList.toggle('active', parseInt(x.dataset.count, 10) === this.playerCount);
            });
        };

        const renderPlayers = () => {
            this.el.lobbyPlayerList.innerHTML = '';
            for (let i = 0; i < this.playerCount; i++) {
                const p = this.lobbyPlayers[i];
                const row = document.createElement('div');
                row.className = 'lobby-player-row';
                row.innerHTML = `
                    <i class="fa-solid ${p.isAI ? 'fa-robot' : 'fa-user'}" style="color:${p.isAI ? '#38bdf8' : '#4ade80'}"></i>
                    <input type="text" value="${p.name}" maxlength="12" aria-label="玩家 ${i + 1} 名稱" />
                    <button class="role-toggle-btn ${p.isAI ? 'ai' : 'human'}" type="button">
                        <i class="fa-solid ${p.isAI ? 'fa-robot' : 'fa-user'}"></i> ${p.isAI ? '電腦玩家' : '真人玩家'}
                    </button>
                `;
                const input = row.querySelector('input');
                input.addEventListener('input', (e) => { p.name = e.target.value || `玩家 ${i + 1}`; });
                const btn = row.querySelector('.role-toggle-btn');
                btn.addEventListener('click', () => {
                    p.isAI = !p.isAI;
                    if (p.isAI && /^玩家\s*\d+$|^真人玩家/.test(p.name)) {
                        const used = new Set(this.lobbyPlayers.map(x => x.name));
                        p.name = DEFAULT_BOT_NAMES.find(n => !used.has(n)) || `電腦玩家 ${i + 1}`;
                    } else if (!p.isAI && p.name.startsWith('電腦')) {
                        p.name = `玩家 ${i + 1}`;
                    }
                    renderPlayers();
                });
                this.el.lobbyPlayerList.appendChild(row);
            }
            syncControlsHighlight();
        };

        document.querySelectorAll('.count-pill').forEach((pill) => {
            pill.addEventListener('click', () => {
                this.playerCount = parseInt(pill.dataset.count, 10);
                renderPlayers();
            });
        });

        document.querySelectorAll('.speed-pill').forEach((pill) => {
            pill.addEventListener('click', () => {
                this.applyAISpeed(pill.dataset.speed);
            });
        });

        document.getElementById('btn-start-game').addEventListener('click', () => {
            const configs = this.lobbyPlayers.slice(0, this.playerCount).map(p => ({ ...p }));
            this.lastViewingHumanIndex = null;
            this.el.lobbyModal.classList.add('hidden');
            this.el.gameHud.classList.remove('hidden');
            this.el.logList.innerHTML = '';
            this.engine.startGame(configs);
        });

        renderPlayers();
    }

    _bindActionButtons() {
        this.el.btnExpand.addEventListener('click', () => {
            const st = this.engine.state;
            if (!st) return;
            this.engine.performAction(st.currentPlayerIndex, { action: 'expand' });
        });

        this.el.btnBuild.addEventListener('click', async () => {
            const st = this.engine.state;
            if (!st) return;
            const p = st.players[st.currentPlayerIndex];
            const options = [];
            p.territories.forEach((t, idx) => {
                if (!t.isProsperous) {
                    if (p.tokens.culture >= t.buildCost) {
                        options.push({
                            value: `${idx}:culture`,
                            territory: t,
                            label: `【${t.continentInfo.name}】支付 ${t.buildCost} 文化（翻面 +${t.yellowStars}黃星）`
                        });
                    }
                    if (p.tokens.tech >= t.buildCost) {
                        options.push({
                            value: `${idx}:tech`,
                            territory: t,
                            label: `【${t.continentInfo.name}】支付 ${t.buildCost} 科技（翻面 +${t.yellowStars}黃星）`
                        });
                    }
                }
            });
            if (options.length === 0) return;

            const chosen = await this.openHumanPrompt(st.currentPlayerIndex, {
                kind: 'choose_territory',
                title: '建設領土（翻至繁榮面並抽 1 張牌）',
                subtitle: '選擇要建設的白色面領土與支付資源（不可混用文化與科技）：',
                options,
                allowCancel: true
            }, st);
            if (chosen) {
                const [tIdx, payType] = chosen.split(':');
                this.engine.performAction(st.currentPlayerIndex, {
                    action: 'build',
                    territoryIndex: parseInt(tIdx, 10),
                    payType
                });
            }
        });

        this.el.btnPass.addEventListener('click', () => {
            const st = this.engine.state;
            if (!st) return;
            this.engine.performAction(st.currentPlayerIndex, { action: 'pass' });
        });
    }

    /**
     * 更新全部 HUD 與 3D 場景
     */
    async updateState(state) {
        this.scene3d.syncState(state);

        this.el.roundNum.textContent = state.round;
        this.el.charDeckCount.textContent = state.characterDeck.length;
        this.el.discardCount.textContent = state.discardPile.length;
        this.el.terrDeckCount.textContent = state.territoryDeck.length;

        // 1. 渲染左側玩家計分板
        this.el.playersPanel.innerHTML = '';
        state.players.forEach((p, idx) => {
            const sc = evaluatePlayerScore(p);
            const isCur = idx === state.currentPlayerIndex && state.phase === 'action';
            const card = document.createElement('div');
            card.className = `player-card ${isCur ? 'active' : ''} ${p.passed ? 'passed' : ''}`;
            card.innerHTML = `
                <div class="player-row-top">
                    <div class="player-name-wrap">
                        <i class="fa-solid ${p.isAI ? 'fa-robot' : 'fa-user'}" style="color:${p.isAI ? '#38bdf8' : '#4ade80'}"></i>
                        <span>${p.name}</span>
                    </div>
                    ${p.passed
                        ? '<span class="player-tag pass-tag"><i class="fa-solid fa-forward-step"></i> PASS</span>'
                        : (isCur ? '<span class="player-tag"><i class="fa-solid fa-bolt"></i> 行動中</span>' : `<span class="player-tag" style="opacity:0.7">手牌 ${p.hand.length}</span>`)}
                </div>
                <div class="player-stats">
                    <div class="token-group">
                        <span class="tk-badge tk-mil" title="武力標記"><i class="fa-solid fa-khanda"></i> ${p.tokens.military}</span>
                        <span class="tk-badge tk-cul" title="文化標記"><i class="fa-solid fa-flag"></i> ${p.tokens.culture}</span>
                        <span class="tk-badge tk-tec" title="科技標記"><i class="fa-solid fa-gear"></i> ${p.tokens.tech}</span>
                    </div>
                    <div class="score-group">
                        <span title="繁榮淨星星（達10勝）"><i class="fa-solid fa-star"></i> ${sc.netStars}/10</span>
                        <span title="收集大洲數（達6勝）"><i class="fa-solid fa-earth-asia"></i> ${sc.continentCount}/6</span>
                    </div>
                </div>
            `;
            card.addEventListener('click', () => {
                this.scene3d.setCameraPreset('player', idx, state.players.length);
            });
            this.el.playersPanel.appendChild(card);
        });

        // 2. 決定要顯示哪位玩家的手牌（單真人永遠顯示該真人；多真人顯示當前行動真人）
        const humanPlayers = state.players.filter(p => !p.isAI);
        const curPlayer = state.players[state.currentPlayerIndex];

        let viewPlayer = curPlayer;
        if (curPlayer.isAI && humanPlayers.length === 1) {
            viewPlayer = humanPlayers[0];
        }

        // 若為多真人熱座，切換到新真人回合時自動彈出防偷看交接畫面
        if (
            state.phase === 'action' &&
            humanPlayers.length > 1 &&
            !curPlayer.isAI &&
            this.lastViewingHumanIndex !== curPlayer.index
        ) {
            this.lastViewingHumanIndex = curPlayer.index;
            await this._showPrivacyGate(curPlayer.name, '輪到你的行動回合！請確認其他玩家沒有偷看螢幕。');
        }

        // 3. 更新行動列與按鈕可用狀態
        const canAct = state.phase === 'action' && !curPlayer.isAI && !curPlayer.passed && !this.engine.isBusy;
        this.el.turnText.textContent = state.phase === 'settlement'
            ? '結算階段進行中...'
            : (curPlayer.isAI ? `等待 ${curPlayer.name} 思考行動...` : `輪到 ${curPlayer.name} 行動（請出牌、擴張、建設或 PASS）`);

        const topTerr = state.territoryDeck[0];
        const canExpand = canAct && topTerr && curPlayer.tokens.military >= topTerr.militaryCost;
        this.el.btnExpand.disabled = !canExpand;
        this.el.btnExpand.innerHTML = topTerr
            ? `<i class="fa-solid fa-flag"></i> <span>擴張【${topTerr.continentInfo.name}】(${topTerr.militaryCost}武)</span>`
            : `<i class="fa-solid fa-flag"></i> <span>無可擴張領土</span>`;

        const canBuild = canAct && curPlayer.territories.some(t =>
            !t.isProsperous && (curPlayer.tokens.culture >= t.buildCost || curPlayer.tokens.tech >= t.buildCost)
        );
        this.el.btnBuild.disabled = !canBuild;
        this.el.btnPass.disabled = !canAct;

        // 4. 渲染手牌區
        this.el.handOwnerName.textContent = `${viewPlayer.name} 的手牌`;
        this.el.handCount.textContent = viewPlayer.hand.length;
        this.el.handCards.innerHTML = '';

        if (viewPlayer.isAI) {
            this.el.handCards.innerHTML = '<div style="color:#94a3b8;padding:30px;font-size:0.9rem;"><i class="fa-solid fa-robot"></i> 電腦玩家思考中...</div>';
        } else if (viewPlayer.hand.length === 0) {
            this.el.handCards.innerHTML = '<div style="color:#94a3b8;padding:30px;font-size:0.9rem;"><i class="fa-solid fa-inbox"></i> 目前沒有手牌</div>';
        } else {
            viewPlayer.hand.forEach((card, hIdx) => {
                const item = document.createElement('div');
                item.className = 'hand-card-item';
                const img = document.createElement('img');
                img.src = getCharacterCardDataUrl(card);
                img.alt = card.name;
                item.appendChild(img);
                item.addEventListener('click', () => {
                    const playable = canAct && viewPlayer.index === curPlayer.index;
                    this.inspectCharacterCard(card, playable ? () => {
                        this.el.inspectModal.classList.add('hidden');
                        this.engine.performAction(curPlayer.index, { action: 'play', handIndex: hIdx });
                    } : null);
                });
                this.el.handCards.appendChild(item);
            });
        }
    }

    appendLog(entry) {
        const li = document.createElement('li');
        li.className = `log-item log-${entry.type}`;
        li.innerHTML = `<span style="opacity:0.55;margin-right:4px;">[${entry.time}]</span>${entry.message}`;
        this.el.logList.prepend(li);
    }

    /**
     * 多真人熱座防偷看交接畫面
     */
    _showPrivacyGate(playerName, desc) {
        return new Promise((resolve) => {
            this.el.privacyTitle.textContent = `請交給【${playerName}】`;
            this.el.privacyDesc.textContent = desc;
            this.el.privacyModal.classList.remove('hidden');
            const handler = () => {
                this.el.btnPrivacyReady.removeEventListener('click', handler);
                this.el.privacyModal.classList.add('hidden');
                resolve();
            };
            this.el.btnPrivacyReady.addEventListener('click', handler);
        });
    }

    /**
     * 真人互動請求彈窗（支援猜拳、雙手猜拳、選卡、選領土、多選、確認）
     */
    async openHumanPrompt(playerIndex, prompt, state) {
        const humanCount = state.players.filter(p => !p.isAI).length;
        const player = state.players[playerIndex];

        if (humanCount > 1 && this.lastViewingHumanIndex !== playerIndex) {
            this.lastViewingHumanIndex = playerIndex;
            await this._showPrivacyGate(player.name, `需要【${player.name}】進行秘密操作：${prompt.title}`);
        }

        return new Promise((resolve) => {
            this.el.promptTitle.innerHTML = `<i class="fa-solid fa-bolt"></i> ${prompt.title}`;
            this.el.promptSubtitle.textContent = prompt.subtitle || '';
            this.el.promptBody.innerHTML = '';
            this.el.promptModal.classList.remove('hidden');

            const done = (val) => {
                this.el.promptModal.classList.add('hidden');
                resolve(val);
            };

            if (prompt.kind === 'confirm') {
                const grid = document.createElement('div');
                grid.className = 'prompt-options-grid';
                const btnYes = document.createElement('button');
                btnYes.className = 'primary-btn';
                btnYes.style.justifyContent = 'center';
                btnYes.innerHTML = '<i class="fa-solid fa-check"></i> 發動效果';
                btnYes.onclick = () => done(true);

                const btnNo = document.createElement('button');
                btnNo.className = 'secondary-btn';
                btnNo.style.justifyContent = 'center';
                btnNo.innerHTML = '<i class="fa-solid fa-xmark"></i> 不發動';
                btnNo.onclick = () => done(false);

                grid.append(btnYes, btnNo);
                this.el.promptBody.appendChild(grid);
            } else if (prompt.kind === 'rps') {
                const grid = document.createElement('div');
                grid.className = 'prompt-options-grid';
                ['scissors', 'rock', 'paper'].forEach((hand) => {
                    const btn = document.createElement('button');
                    btn.className = 'prompt-opt-btn rps-btn';
                    btn.innerHTML = `<i class="fa-solid ${RPS_FA_ICON[hand]}"></i><span>${RPS_LABELS[hand]}</span>`;
                    btn.onclick = () => done(hand);
                    grid.appendChild(btn);
                });
                this.el.promptBody.appendChild(grid);
            } else if (prompt.kind === 'rps_double') {
                // 成吉思汗左右手選擇
                let left = 'rock';
                let right = 'scissors';
                const makeRow = (label, current, onSelect) => {
                    const wrap = document.createElement('div');
                    wrap.style.marginBottom = '10px';
                    wrap.innerHTML = `<div style="font-weight:700;margin-bottom:6px;color:#fde047;">${label}</div>`;
                    const g = document.createElement('div');
                    g.className = 'prompt-options-grid';
                    ['scissors', 'rock', 'paper'].forEach((h) => {
                        const b = document.createElement('button');
                        b.className = `prompt-opt-btn ${h === current ? 'selected' : ''}`;
                        b.innerHTML = `<i class="fa-solid ${RPS_FA_ICON[h]}" style="font-size:1.5rem;color:#facc15;"></i><span>${RPS_LABELS[h]}</span>`;
                        b.onclick = () => {
                            g.querySelectorAll('.prompt-opt-btn').forEach(x => x.classList.remove('selected'));
                            b.classList.add('selected');
                            onSelect(h);
                        };
                        g.appendChild(b);
                    });
                    wrap.appendChild(g);
                    return wrap;
                };
                this.el.promptBody.appendChild(makeRow('左手出拳：', left, (v) => { left = v; }));
                this.el.promptBody.appendChild(makeRow('右手出拳：', right, (v) => { right = v; }));
                const confirmBtn = document.createElement('button');
                confirmBtn.className = 'primary-btn';
                confirmBtn.style.justifyContent = 'center';
                confirmBtn.innerHTML = '<i class="fa-solid fa-check"></i> 確定雙手出拳';
                confirmBtn.onclick = () => done({ left, right });
                this.el.promptBody.appendChild(confirmBtn);
            } else if (prompt.kind === 'choose_multi_cards') {
                const selectedSet = new Set();
                const grid = document.createElement('div');
                grid.className = 'prompt-options-grid';
                prompt.options.forEach((opt) => {
                    const btn = document.createElement('button');
                    btn.className = 'prompt-opt-btn';
                    btn.innerHTML = `<img src="${getCharacterCardDataUrl(opt.card)}" alt="${opt.card.name}" /><span>${opt.label}</span>`;
                    btn.onclick = () => {
                        if (selectedSet.has(opt.value)) {
                            selectedSet.delete(opt.value);
                            btn.classList.remove('selected');
                        } else {
                            selectedSet.add(opt.value);
                            btn.classList.add('selected');
                        }
                    };
                    grid.appendChild(btn);
                });
                const confirmBtn = document.createElement('button');
                confirmBtn.className = 'primary-btn';
                confirmBtn.style.justifyContent = 'center';
                confirmBtn.innerHTML = '<i class="fa-solid fa-check"></i> 確認棄掉已選卡片';
                confirmBtn.onclick = () => done([...selectedSet]);
                this.el.promptBody.append(grid, confirmBtn);
            } else {
                // choice / choose_card / choose_territory
                const grid = document.createElement('div');
                grid.className = 'prompt-options-grid';
                prompt.options.forEach((opt) => {
                    const btn = document.createElement('button');
                    btn.className = 'prompt-opt-btn';
                    if (opt.card) {
                        btn.innerHTML = `<img src="${getCharacterCardDataUrl(opt.card)}" alt="${opt.card.name}" /><span>${opt.label}</span>`;
                    } else if (opt.territory) {
                        const side = opt.territory.isProsperous ? 'yellow' : 'white';
                        btn.innerHTML = `<img src="${getTerritoryCardDataUrl(opt.territory, side)}" alt="${opt.territory.continentInfo.name}" /><span>${opt.label}</span>`;
                    } else {
                        btn.innerHTML = `<span>${opt.label}</span>`;
                    }
                    btn.onclick = () => done(opt.value);
                    grid.appendChild(btn);
                });
                this.el.promptBody.appendChild(grid);

                if (prompt.allowCancel) {
                    const cancelBtn = document.createElement('button');
                    cancelBtn.className = 'secondary-btn';
                    cancelBtn.style.justifyContent = 'center';
                    cancelBtn.innerHTML = '<i class="fa-solid fa-xmark"></i> 取消';
                    cancelBtn.onclick = () => done(null);
                    this.el.promptBody.appendChild(cancelBtn);
                }
            }
        });
    }

    /**
     * 戰爭猜拳對決結果演出（顯示 1.4 秒）
     */
    showWarClash(info) {
        return new Promise((resolve) => {
            this.el.warTitle.textContent = `【${info.warCard.name}】第 ${info.battleRound} 回合對決${info.isBo3 ? '（3戰2勝）' : ''}`;
            this.el.warAttName.textContent = info.attacker.name;
            this.el.warDefName.textContent = info.defender.name;
            this.el.warAttHand.innerHTML = `<i class="fa-solid ${RPS_FA_ICON[info.attThrow]}"></i>`;
            this.el.warDefHand.innerHTML = `<i class="fa-solid ${RPS_FA_ICON[info.defThrow]}"></i>`;
            this.el.warAttLabel.textContent = RPS_LABELS[info.attThrow];
            this.el.warDefLabel.textContent = RPS_LABELS[info.defThrow];

            if (info.roundResult === 1) {
                this.el.warResult.textContent = `${info.attacker.name} 本回合勝出！`;
            } else if (info.roundResult === -1) {
                this.el.warResult.textContent = `${info.defender.name} 本回合勝出！`;
            } else {
                this.el.warResult.textContent = '雙方平手！繼續猜拳！';
            }

            this.el.warOverlay.classList.remove('hidden');
            setTimeout(() => {
                this.el.warOverlay.classList.add('hidden');
                resolve();
            }, info.duration || 1450);
        });
    }

    /**
     * 套用明亮／深色模式（同步更新頁面樣式與 3D 場景燈光背景）
     */
    applyTheme(theme) {
        this.theme = theme === 'light' ? 'light' : 'dark';
        document.body.classList.toggle('theme-light', this.theme === 'light');
        localStorage.setItem('cl_theme', this.theme);
        if (this.scene3d) this.scene3d.setTheme(this.theme);
        if (this.el.btnTheme) {
            const icon = this.el.btnTheme.querySelector('i');
            if (icon) icon.className = this.theme === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
            this.el.btnTheme.title = this.theme === 'light' ? '目前：明亮模式（點擊切換深色模式）' : '目前：深色模式（點擊切換明亮模式）';
        }
    }

    /**
     * 套用電腦玩家動作快慢設定（同步頂部按鈕、大廳按鈕與規則引擎）
     */
    applyAISpeed(speed) {
        this.aiSpeed = ['slow', 'normal', 'fast'].includes(speed) ? speed : 'normal';
        this.engine.setAISpeed(this.aiSpeed);
        const labelMap = { slow: '慢速（細看策略）', normal: '標準', fast: '快速' };
        const iconMap = { slow: 'fa-solid fa-shoe-prints', normal: 'fa-solid fa-gauge', fast: 'fa-solid fa-bolt' };
        if (this.el.btnAISpeed) {
            const icon = this.el.btnAISpeed.querySelector('i');
            if (icon) icon.className = iconMap[this.aiSpeed];
            this.el.btnAISpeed.title = `電腦玩家動作速度：${labelMap[this.aiSpeed]}（點擊切換慢速／標準／快速）`;
        }
        document.querySelectorAll('.speed-pill').forEach((p) => {
            p.classList.toggle('active', p.dataset.speed === this.aiSpeed);
        });
    }

    /**
     * 顯示電腦玩家策略動作即時浮動播報橫幅
     */
    showAIActionBanner({ title, desc, card, territory, duration = 1800 }) {
        if (!this.el.aiBanner) return;
        this.el.aiBannerTitle.textContent = title;
        this.el.aiBannerDesc.textContent = desc || '';
        if (card) {
            this.el.aiBannerImg.src = getCharacterCardDataUrl(card);
            this.el.aiBannerImg.classList.remove('hidden');
        } else if (territory) {
            this.el.aiBannerImg.src = getTerritoryCardDataUrl(territory, territory.isProsperous ? 'yellow' : 'white');
            this.el.aiBannerImg.classList.remove('hidden');
        } else {
            this.el.aiBannerImg.classList.add('hidden');
        }
        this.el.aiBanner.classList.remove('hidden');
        if (this.aiBannerTimer) clearTimeout(this.aiBannerTimer);
        this.aiBannerTimer = setTimeout(() => {
            this.el.aiBanner.classList.add('hidden');
        }, duration);
    }

    /**
     * 放大檢視人物卡（並選擇性提供「打出此牌」按鈕）
     */
    inspectCharacterCard(card, onPlayCallback = null) {
        this.el.inspectImg.src = getCharacterCardDataUrl(card);
        this.el.inspectName.textContent = card.name;
        const colorName = card.color === 'red' ? '紅色・武力' : (card.color === 'blue' ? '藍色・科技' : (card.color === 'green' ? '綠色・文化' : '無色・人民'));
        this.el.inspectMeta.innerHTML = `
            <span class="player-tag">${colorName}</span>
            ${card.years ? `<span class="player-tag"><i class="fa-solid fa-clock-rotate-left"></i> ${card.years}</span>` : ''}
        `;
        this.el.inspectDesc.textContent = card.description
            .replace(/\{culture\}/g, '【文化】')
            .replace(/\{tech\}/g, '【科技】')
            .replace(/\{military\}/g, '【武力】');

        this.el.inspectActions.innerHTML = '';
        if (onPlayCallback) {
            const playBtn = document.createElement('button');
            playBtn.className = 'primary-btn';
            playBtn.innerHTML = '<i class="fa-solid fa-bolt"></i> 打出此人物卡';
            playBtn.onclick = onPlayCallback;
            this.el.inspectActions.appendChild(playBtn);
        }
        const closeBtn = document.createElement('button');
        closeBtn.className = 'secondary-btn';
        closeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i> 關閉';
        closeBtn.onclick = () => this.el.inspectModal.classList.add('hidden');
        this.el.inspectActions.appendChild(closeBtn);

        this.el.inspectModal.classList.remove('hidden');
    }

    /**
     * 放大檢視領土卡（可一鍵預覽正反面）
     */
    inspectTerritoryCard(territory) {
        let showingYellow = !!territory.isProsperous;
        const renderImg = () => {
            this.el.inspectImg.src = getTerritoryCardDataUrl(territory, showingYellow ? 'yellow' : 'white');
            this.el.inspectName.textContent = `${territory.continentInfo.name} (${territory.continentInfo.en})`;
            this.el.inspectMeta.innerHTML = `
                <span class="player-tag"><i class="fa-solid fa-khanda"></i> 擴張武力：${territory.militaryCost}</span>
                <span class="player-tag"><i class="fa-solid fa-city"></i> 建設需求：${territory.buildCost}</span>
                <span class="player-tag"><i class="fa-solid fa-star"></i> 黃星 +${territory.yellowStars} / 黑星 -${territory.blackStars}</span>
            `;
            this.el.inspectDesc.textContent = showingYellow
                ? '目前顯示：黃色繁榮面（為你的帝國提供黃色榮耀星星）'
                : '目前顯示：白色荒涼面（帶有黑色戰亂扣分星星，建設翻面後可抽 1 張牌並獲得黃星）';
        };
        renderImg();

        this.el.inspectActions.innerHTML = '';
        const flipBtn = document.createElement('button');
        flipBtn.className = 'primary-btn';
        flipBtn.innerHTML = '<i class="fa-solid fa-repeat"></i> 翻面預覽（白面／黃面）';
        flipBtn.onclick = () => {
            showingYellow = !showingYellow;
            renderImg();
        };
        this.el.inspectActions.appendChild(flipBtn);
        this.el.inspectModal.classList.remove('hidden');
    }

    showDiscardPileModal() {
        const st = this.engine.state;
        if (!st) return;
        this.el.promptTitle.innerHTML = `<i class="fa-solid fa-box-archive"></i> 棄牌堆（共 ${st.discardPile.length} 張）`;
        this.el.promptSubtitle.textContent = st.discardPile.length === 0 ? '目前棄牌堆是空的。' : '點擊任意卡片可放大檢視：';
        this.el.promptBody.innerHTML = '';

        const grid = document.createElement('div');
        grid.className = 'prompt-options-grid';
        st.discardPile.forEach((c) => {
            const btn = document.createElement('button');
            btn.className = 'prompt-opt-btn';
            btn.innerHTML = `<img src="${getCharacterCardDataUrl(c)}" alt="${c.name}" /><span>${c.name}</span>`;
            btn.onclick = () => this.inspectCharacterCard(c);
            grid.appendChild(btn);
        });
        const closeBtn = document.createElement('button');
        closeBtn.className = 'secondary-btn';
        closeBtn.style.justifyContent = 'center';
        closeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i> 關閉';
        closeBtn.onclick = () => this.el.promptModal.classList.add('hidden');
        this.el.promptBody.append(grid, closeBtn);
        this.el.promptModal.classList.remove('hidden');
    }

    /**
     * 開啟牌卡圖鑑（展示全部程式手繪牌卡）
     */
    openGallery(filter = 'all') {
        this.el.galleryGrid.innerHTML = '';
        if (filter === 'territory') {
            const territories = createTerritoryDeck();
            territories.forEach((t) => {
                const item = document.createElement('div');
                item.className = 'gallery-item';
                item.innerHTML = `
                    <img src="${getTerritoryCardDataUrl(t, 'white')}" alt="${t.continentInfo.name}" />
                    <span>${t.continentInfo.name}（武${t.militaryCost} / 建${t.buildCost} / ${t.yellowStars}★）</span>
                `;
                item.onclick = () => this.inspectTerritoryCard(t);
                this.el.galleryGrid.appendChild(item);
            });
        } else {
            // 先放一張黑金卡背
            if (filter === 'all') {
                const backItem = document.createElement('div');
                backItem.className = 'gallery-item';
                backItem.innerHTML = `<img src="${getCharacterBackDataUrl()}" alt="卡背" /><span>官方黑金卡背</span>`;
                this.el.galleryGrid.appendChild(backItem);
            }
            const list = filter === 'all'
                ? CHARACTER_DEFINITIONS
                : CHARACTER_DEFINITIONS.filter(c => c.color === filter);

            list.forEach((card) => {
                const item = document.createElement('div');
                item.className = 'gallery-item';
                item.innerHTML = `
                    <img src="${getCharacterCardDataUrl(card)}" alt="${card.name}" />
                    <span>${card.name}（×${card.count}）</span>
                `;
                item.onclick = () => this.inspectCharacterCard(card);
                this.el.galleryGrid.appendChild(item);
            });
        }
        this.el.galleryModal.classList.remove('hidden');
    }

    /**
     * 勝利結算畫面
     */
    showGameOver(winner, reason) {
        this.el.victoryWinner.textContent = `${winner.name} 榮登歷史霸主！`;
        this.el.victoryReason.textContent = reason;
        this.el.victoryBoard.innerHTML = '';
        this.engine.state.players.forEach((p) => {
            const sc = evaluatePlayerScore(p);
            const row = document.createElement('div');
            row.className = 'player-card';
            row.innerHTML = `
                <div class="player-row-top">
                    <span><i class="fa-solid ${p.index === winner.index ? 'fa-crown' : 'fa-user'}" style="color:#facc15"></i> <strong>${p.name}</strong></span>
                    <span style="color:#fde047;"><i class="fa-solid fa-star"></i> 淨星 ${sc.netStars} ｜ <i class="fa-solid fa-earth-asia"></i> 大洲 ${sc.continentCount}/6</span>
                </div>
            `;
            this.el.victoryBoard.appendChild(row);
        });
        this.el.victoryModal.classList.remove('hidden');
    }

    /**
     * 吉祥物自由拖曳（支援滑鼠與觸控，可移動到視窗任何地方，並保留左下角初始位置）
     */
    _initMascotDraggable() {
        const mascot = document.getElementById('mascot-widget');
        const tooltip = document.getElementById('mascot-tooltip');
        if (!mascot) return;

        let isDragging = false;
        let offsetX = 0;
        let offsetY = 0;
        let moved = false;

        const quotes = [
            '剪刀、石頭、布！誰能稱霸六大洲？',
            '記得建設領土翻面拿黃色星星喔！',
            '拖我到畫面任何地方都可以！',
            '猜拳也是高深莫測的心理戰！',
            '小心對手用【戰】牌搶走你的領土！'
        ];

        mascot.addEventListener('pointerdown', (e) => {
            isDragging = true;
            moved = false;
            mascot.classList.add('dragging');
            mascot.setPointerCapture(e.pointerId);
            const rect = mascot.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
            // 轉為 left/top 定位以自由移動
            mascot.style.left = `${rect.left}px`;
            mascot.style.top = `${rect.top}px`;
            mascot.style.bottom = 'auto';
            mascot.style.right = 'auto';
        });

        mascot.addEventListener('pointermove', (e) => {
            if (!isDragging) return;
            moved = true;
            const maxX = window.innerWidth - mascot.offsetWidth;
            const maxY = window.innerHeight - mascot.offsetHeight;
            const x = Math.max(0, Math.min(maxX, e.clientX - offsetX));
            const y = Math.max(0, Math.min(maxY, e.clientY - offsetY));
            mascot.style.left = `${x}px`;
            mascot.style.top = `${y}px`;
        });

        const endDrag = (e) => {
            if (!isDragging) return;
            isDragging = false;
            mascot.classList.remove('dragging');
            try { mascot.releasePointerCapture(e.pointerId); } catch (_) {}
            if (!moved && tooltip) {
                tooltip.textContent = quotes[Math.floor(Math.random() * quotes.length)];
            }
        };

        mascot.addEventListener('pointerup', endDrag);
        mascot.addEventListener('pointercancel', endDrag);
    }
}
