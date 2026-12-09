/**
 * 《偉人の猜拳戰略》Conflicting Legends — Three.js 3D 數位桌遊場景引擎
 * 負責渲染 3D 古地圖戰略桌、3D 雙面領土卡、3D 人物卡、3D 撥片發展標記、光影與互動射線檢測
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
    getCharacterCardDataUrl,
    getCharacterBackDataUrl,
    getTerritoryCardDataUrl,
    renderDataUrlToCanvas
} from './cardRenderer.js';

export class BoardScene3D {
    constructor(containerEl, callbacks = {}) {
        this.container = containerEl;
        this.callbacks = callbacks; // { onCardClick, onTerritoryClick, onDeckClick, onDiscardClick }
        this.textureCache = new Map();
        this.interactiveMeshes = [];
        this.cardMeshesByUid = new Map();
        this.animations = [];
        this.hoveredMesh = null;
        this.seatRings = [];
        this.clock = new THREE.Clock();

        this._initScene();
        this._initLights();
        this._buildTable();
        this._initRaycaster();
        this._bindResize();
        this._animate();
    }

    _initScene() {
        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color('#0f131a');
        this.scene.fog = new THREE.FogExp2('#0f131a', 0.016);

        this.camera = new THREE.PerspectiveCamera(42, w / h, 0.5, 120);
        this.camera.position.set(0, 17.5, 18.5);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(w, h);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.12;

        this.container.innerHTML = '';
        this.container.appendChild(this.renderer.domElement);

        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.07;
        this.controls.maxPolarAngle = Math.PI / 2.25;
        this.controls.minPolarAngle = 0.2;
        this.controls.minDistance = 9;
        this.controls.maxDistance = 32;
        this.controls.target.set(0, 0, 0.8);

        // 動態內容群組
        this.dynamicGroup = new THREE.Group();
        this.scene.add(this.dynamicGroup);

        // 浮動金色塵埃粒子增加氛圍
        this._buildAmbientParticles();
    }

    _initLights() {
        this.hemiLight = new THREE.HemisphereLight('#fff5e0', '#1e293b', 0.95);
        this.scene.add(this.hemiLight);

        this.mainSpot = new THREE.DirectionalLight('#fff4d6', 1.45);
        this.mainSpot.position.set(6, 22, 10);
        this.mainSpot.castShadow = true;
        this.mainSpot.shadow.mapSize.set(2048, 2048);
        this.mainSpot.shadow.camera.near = 4;
        this.mainSpot.shadow.camera.far = 45;
        const d = 18;
        this.mainSpot.shadow.camera.left = -d;
        this.mainSpot.shadow.camera.right = d;
        this.mainSpot.shadow.camera.top = d;
        this.mainSpot.shadow.camera.bottom = -d;
        this.mainSpot.shadow.bias = -0.0005;
        this.scene.add(this.mainSpot);

        const rimBlue = new THREE.PointLight('#38bdf8', 0.6, 35);
        rimBlue.position.set(-14, 7, -10);
        this.scene.add(rimBlue);

        const rimGold = new THREE.PointLight('#f59e0b', 0.55, 35);
        rimGold.position.set(14, 7, -8);
        this.scene.add(rimGold);
    }

    /**
     * 切換 3D 場景明亮 / 深色主題氛圍
     */
    setTheme(theme) {
        if (theme === 'light') {
            this.scene.background = new THREE.Color('#e8e0cf');
            this.scene.fog = new THREE.FogExp2('#e8e0cf', 0.011);
            if (this.hemiLight) this.hemiLight.intensity = 1.35;
            if (this.mainSpot) this.mainSpot.intensity = 1.65;
            if (this.particles) this.particles.material.color.set('#b45309');
        } else {
            this.scene.background = new THREE.Color('#0f131a');
            this.scene.fog = new THREE.FogExp2('#0f131a', 0.016);
            if (this.hemiLight) this.hemiLight.intensity = 0.95;
            if (this.mainSpot) this.mainSpot.intensity = 1.45;
            if (this.particles) this.particles.material.color.set('#fde047');
        }
    }

    /**
     * 程式生成古地圖戰略桌面貼圖
     */
    _createTableTexture() {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 1024;
        const ctx = c.getContext('2d');

        // 深墨綠絨布 × 復古航海地圖放射漸層
        const grad = ctx.createRadialGradient(512, 512, 40, 512, 512, 520);
        grad.addColorStop(0, '#23423b');
        grad.addColorStop(0.55, '#19322c');
        grad.addColorStop(1, '#0e1f1c');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 1024);

        // 細緻織布雜訊質感
        ctx.fillStyle = 'rgba(255,248,220,0.025)';
        for (let i = 0; i < 4000; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 1024;
            ctx.fillRect(x, y, 2, 2);
        }

        // 燙金同心圓與羅盤線
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.28)';
        ctx.lineWidth = 3;
        [165, 310, 468, 482].forEach((r) => {
            ctx.beginPath();
            ctx.arc(512, 512, r, 0, Math.PI * 2);
            ctx.stroke();
        });

        // 16 方位航海羅盤射線
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.14)';
        ctx.lineWidth = 1.8;
        for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            ctx.beginPath();
            ctx.moveTo(512 + Math.cos(a) * 165, 512 + Math.sin(a) * 165);
            ctx.lineTo(512 + Math.cos(a) * 468, 512 + Math.sin(a) * 468);
            ctx.stroke();
        }

        // 中央羅盤八芒星
        ctx.save();
        ctx.translate(512, 512);
        ctx.fillStyle = 'rgba(234, 179, 8, 0.12)';
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
            const r = i % 2 === 0 ? 115 : 42;
            const a = (i * Math.PI) / 8;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        return tex;
    }

    _buildTable() {
        const tableTex = this._createTableTexture();

        // 桌面本體（大圓桌）
        const topGeo = new THREE.CylinderGeometry(12.2, 12.2, 0.5, 64);
        const topMat = new THREE.MeshStandardMaterial({
            map: tableTex,
            roughness: 0.78,
            metalness: 0.08
        });
        const tableTop = new THREE.Mesh(topGeo, topMat);
        tableTop.position.y = -0.25;
        tableTop.receiveShadow = true;
        this.scene.add(tableTop);

        // 胡桃木精緻外圈框
        const rimGeo = new THREE.TorusGeometry(12.35, 0.45, 20, 72);
        const rimMat = new THREE.MeshStandardMaterial({
            color: '#3f2718',
            roughness: 0.42,
            metalness: 0.15
        });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.02;
        rim.castShadow = true;
        rim.receiveShadow = true;
        this.scene.add(rim);

        // 鑲金細飾圈
        const goldRingGeo = new THREE.TorusGeometry(11.95, 0.06, 12, 72);
        const goldMat = new THREE.MeshStandardMaterial({
            color: '#eab308',
            roughness: 0.25,
            metalness: 0.85
        });
        const goldRing = new THREE.Mesh(goldRingGeo, goldMat);
        goldRing.rotation.x = Math.PI / 2;
        goldRing.position.y = 0.04;
        this.scene.add(goldRing);
    }

    _buildAmbientParticles() {
        const count = 110;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 34;
            positions[i * 3 + 1] = Math.random() * 14 + 1;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 34;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
            color: '#fde047',
            size: 0.12,
            transparent: true,
            opacity: 0.45
        });
        this.particles = new THREE.Points(geo, mat);
        this.scene.add(this.particles);
    }

    async _getTexture(cacheKey, dataUrl) {
        if (this.textureCache.has(cacheKey)) {
            return this.textureCache.get(cacheKey);
        }
        const canvas = await renderDataUrlToCanvas(cacheKey, dataUrl, 440, 620);
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        this.textureCache.set(cacheKey, tex);
        return tex;
    }

    /**
     * 建立一張 3D 實體卡片 Mesh（具備厚度、正面與背面貼圖）
     */
    async _create3DCardMesh(frontKey, frontUrl, backKey, backUrl, width = 1.65, height = 2.32) {
        const [frontTex, backTex] = await Promise.all([
            this._getTexture(frontKey, frontUrl),
            this._getTexture(backKey, backUrl)
        ]);

        const edgeMat = new THREE.MeshStandardMaterial({ color: '#e7e5e4', roughness: 0.6 });
        const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.35, metalness: 0.05 });
        const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.35, metalness: 0.08 });

        // BoxGeometry 6 面材質順序：+x, -x, +y(正面朝上), -y(背面朝下), +z, -z
        const geo = new THREE.BoxGeometry(width, 0.045, height);
        const mesh = new THREE.Mesh(geo, [edgeMat, edgeMat, frontMat, backMat, edgeMat, edgeMat]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
    }

    /**
     * 建立 3D 吉他撥片造型發展標記
     */
    _createTokenMesh(type) {
        const colorMap = {
            military: '#e02f36',
            culture: '#74b929',
            tech: '#1ea0df'
        };
        const shape = new THREE.Shape();
        shape.moveTo(0, 0.24);
        shape.quadraticCurveTo(0.24, 0.16, 0.2, -0.06);
        shape.quadraticCurveTo(0.12, -0.24, 0, -0.26);
        shape.quadraticCurveTo(-0.12, -0.24, -0.2, -0.06);
        shape.quadraticCurveTo(-0.24, 0.16, 0, 0.24);

        const geo = new THREE.ExtrudeGeometry(shape, {
            depth: 0.07,
            bevelEnabled: true,
            bevelSegments: 2,
            steps: 1,
            bevelSize: 0.02,
            bevelThickness: 0.02
        });
        geo.rotateX(-Math.PI / 2);

        const mat = new THREE.MeshStandardMaterial({
            color: colorMap[type] || '#facc15',
            roughness: 0.3,
            metalness: 0.2
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
    }

    /**
     * 根據遊戲最新狀態，完整同步 3D 桌面上的牌堆、領土、人物與發展標記
     */
    async syncState(gameState) {
        // 清除舊動態物件
        while (this.dynamicGroup.children.length > 0) {
            this.dynamicGroup.remove(this.dynamicGroup.children[0]);
        }
        this.interactiveMeshes = [];
        this.cardMeshesByUid.clear();
        this.seatRings = [];

        if (!gameState) return;

        const backUrl = getCharacterBackDataUrl();

        // 1. 中央區域：領土牌堆、人物牌庫、棄牌堆
        // 1A. 領土牌堆（左側中央）
        if (gameState.territoryDeck.length > 0) {
            const topTerr = gameState.territoryDeck[0];
            const stackHeight = Math.min(gameState.territoryDeck.length, 14) * 0.045;
            if (gameState.territoryDeck.length > 1) {
                const baseGeo = new THREE.BoxGeometry(1.85, stackHeight, 2.58);
                const baseMat = new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.6 });
                const base = new THREE.Mesh(baseGeo, baseMat);
                base.position.set(-2.3, stackHeight / 2, -0.2);
                base.castShadow = true;
                base.receiveShadow = true;
                this.dynamicGroup.add(base);
            }
            const topMesh = await this._create3DCardMesh(
                `terr_${topTerr.id}_white`, getTerritoryCardDataUrl(topTerr, 'white'),
                `terr_${topTerr.id}_yellow`, getTerritoryCardDataUrl(topTerr, 'yellow'),
                1.85, 2.58
            );
            topMesh.position.set(-2.3, stackHeight + 0.03, -0.2);
            topMesh.userData = { kind: 'territoryDeck', territory: topTerr };
            this.dynamicGroup.add(topMesh);
            this.interactiveMeshes.push(topMesh);
        }

        // 1B. 人物牌庫（正中央）
        if (gameState.characterDeck.length > 0) {
            const stackH = Math.min(gameState.characterDeck.length, 20) * 0.04;
            const deckGeo = new THREE.BoxGeometry(1.75, stackH, 2.45);
            const backTex = await this._getTexture('char_back', backUrl);
            const edgeMat = new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.55 });
            const topMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.35, metalness: 0.15 });
            const deckMesh = new THREE.Mesh(deckGeo, [edgeMat, edgeMat, topMat, topMat, edgeMat, edgeMat]);
            deckMesh.position.set(0, stackH / 2 + 0.01, -0.2);
            deckMesh.castShadow = true;
            deckMesh.receiveShadow = true;
            deckMesh.userData = { kind: 'characterDeck' };
            this.dynamicGroup.add(deckMesh);
            this.interactiveMeshes.push(deckMesh);
        }

        // 1C. 棄牌堆（右側中央）
        if (gameState.discardPile.length > 0) {
            const topDisc = gameState.discardPile[gameState.discardPile.length - 1];
            const discH = Math.min(gameState.discardPile.length, 12) * 0.035;
            const discMesh = await this._create3DCardMesh(
                `char_${topDisc.id}`, getCharacterCardDataUrl(topDisc),
                'char_back', backUrl,
                1.75, 2.45
            );
            discMesh.position.set(2.3, discH + 0.04, -0.2);
            discMesh.rotation.y = 0.08;
            discMesh.userData = { kind: 'discardPile', card: topDisc };
            this.dynamicGroup.add(discMesh);
            this.interactiveMeshes.push(discMesh);
        }

        // 2. 各玩家 3D 領域區（依人數安排角度：0號在正前方）
        const numPlayers = gameState.players.length;
        const seatAngles = this._getSeatAngles(numPlayers);

        for (let pIdx = 0; pIdx < numPlayers; pIdx++) {
            const player = gameState.players[pIdx];
            const angle = seatAngles[pIdx];
            const isCurrent = pIdx === gameState.currentPlayerIndex && gameState.phase === 'action';

            const seatGroup = new THREE.Group();
            seatGroup.rotation.y = angle;
            this.dynamicGroup.add(seatGroup);

            // 玩家領域發光弧線條
            const arcGeo = new THREE.RingGeometry(6.1, 6.28, 32, 1, -Math.PI * 0.22, Math.PI * 0.44);
            const arcMat = new THREE.MeshBasicMaterial({
                color: isCurrent ? '#facc15' : (player.passed ? '#475569' : '#64748b'),
                side: THREE.DoubleSide,
                transparent: true,
                opacity: isCurrent ? 0.92 : 0.4
            });
            const arc = new THREE.Mesh(arcGeo, arcMat);
            arc.rotation.x = -Math.PI / 2;
            arc.rotation.z = -Math.PI / 2;
            arc.position.y = 0.03;
            seatGroup.add(arc);
            if (isCurrent) this.seatRings.push(arc);

            // 2A. 玩家面前的領土卡（外圈，最多橫排顯示）
            const terrCount = player.territories.length;
            const terrSpacing = terrCount > 4 ? 1.52 : 1.78;
            for (let tIdx = 0; tIdx < terrCount; tIdx++) {
                const terr = player.territories[tIdx];
                const mesh = await this._create3DCardMesh(
                    `terr_${terr.id}_white`, getTerritoryCardDataUrl(terr, 'white'),
                    `terr_${terr.id}_yellow`, getTerritoryCardDataUrl(terr, 'yellow'),
                    1.52, 2.12
                );
                const x = (tIdx - (terrCount - 1) / 2) * terrSpacing;
                mesh.position.set(x, 0.06, 9.2);
                // 若為黃色繁榮面，繞 Z 軸翻轉 180 度讓背面(-y)朝上
                mesh.rotation.z = terr.isProsperous ? Math.PI : 0;
                mesh.userData = {
                    kind: 'playerTerritory',
                    playerIndex: pIdx,
                    territoryIndex: tIdx,
                    territory: terr
                };
                seatGroup.add(mesh);
                this.interactiveMeshes.push(mesh);
                this.cardMeshesByUid.set(terr.uid, mesh);
            }

            // 2B. 玩家面前的人物卡（內圈，面向場中央）
            const charCount = player.playedCards.length;
            const charSpacing = charCount > 4 ? 1.32 : 1.62;
            for (let cIdx = 0; cIdx < charCount; cIdx++) {
                const card = player.playedCards[cIdx];
                const mesh = await this._create3DCardMesh(
                    `char_${card.id}`, getCharacterCardDataUrl(card),
                    'char_back', backUrl,
                    1.42, 1.98
                );
                const x = (cIdx - (charCount - 1) / 2) * charSpacing;
                mesh.position.set(x, 0.08 + cIdx * 0.005, 6.65);
                mesh.userData = {
                    kind: 'playedCharacter',
                    playerIndex: pIdx,
                    cardIndex: cIdx,
                    card
                };
                seatGroup.add(mesh);
                this.interactiveMeshes.push(mesh);
                this.cardMeshesByUid.set(card.uid, mesh);
            }

            // 2C. 玩家右側的 3D 撥片發展標記堆疊
            const tokenTypes = [
                { key: 'military', offsetX: 4.5, offsetZ: 7.4 },
                { key: 'culture', offsetX: 5.15, offsetZ: 7.9 },
                { key: 'tech', offsetX: 4.5, offsetZ: 8.5 }
            ];
            for (const tk of tokenTypes) {
                const amt = Math.min(player.tokens[tk.key] || 0, 10);
                for (let k = 0; k < amt; k++) {
                    const tMesh = this._createTokenMesh(tk.key);
                    tMesh.position.set(tk.offsetX, 0.04 + k * 0.095, tk.offsetZ);
                    tMesh.rotation.y = k * 0.45;
                    seatGroup.add(tMesh);
                }
            }
        }
    }

    _getSeatAngles(numPlayers) {
        if (numPlayers === 2) return [0, Math.PI];
        if (numPlayers === 3) return [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
        return [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    }

    /**
     * 觸發指定領土卡的 3D 騰空翻轉動畫
     */
    animateTerritoryFlip(uid, toProsperous) {
        const mesh = this.cardMeshesByUid.get(uid);
        if (!mesh) return;
        const startZ = mesh.rotation.z;
        const endZ = toProsperous ? Math.PI : 0;
        const baseY = mesh.position.y;
        this.animations.push({
            elapsed: 0,
            duration: 0.65,
            update(t) {
                const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                mesh.rotation.z = startZ + (endZ - startZ) * ease;
                mesh.position.y = baseY + Math.sin(t * Math.PI) * 1.4;
            }
        });
    }

    /**
     * 攝影機平滑切換到預設視角
     */
    setCameraPreset(preset, activePlayerIndex = 0, totalPlayers = 2) {
        let targetPos = new THREE.Vector3(0, 17.5, 18.5);
        let lookAt = new THREE.Vector3(0, 0, 0.8);

        if (preset === 'top') {
            targetPos.set(0, 26, 2.5);
            lookAt.set(0, 0, 0);
        } else if (preset === 'player') {
            const angles = this._getSeatAngles(totalPlayers);
            const a = angles[activePlayerIndex] || 0;
            const dist = 18.5;
            targetPos.set(Math.sin(a) * dist, 15.5, Math.cos(a) * dist);
            lookAt.set(0, 0, 0);
        }

        const startPos = this.camera.position.clone();
        const startTarget = this.controls.target.clone();
        this.animations.push({
            elapsed: 0,
            duration: 0.7,
            update: (t) => {
                const ease = 1 - Math.pow(1 - t, 3);
                this.camera.position.lerpVectors(startPos, targetPos, ease);
                this.controls.target.lerpVectors(startTarget, lookAt, ease);
            }
        });
    }

    _initRaycaster() {
        this.raycaster = new THREE.Raycaster();
        this.pointer = new THREE.Vector2();
        let downPos = { x: 0, y: 0 };

        const dom = this.renderer.domElement;
        dom.addEventListener('pointerdown', (e) => {
            downPos = { x: e.clientX, y: e.clientY };
        });

        dom.addEventListener('pointermove', (e) => {
            const rect = dom.getBoundingClientRect();
            this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            this.raycaster.setFromCamera(this.pointer, this.camera);
            const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);

            if (this.hoveredMesh && (!hits.length || hits[0].object !== this.hoveredMesh)) {
                this.hoveredMesh.scale.set(1, 1, 1);
                this.hoveredMesh = null;
                dom.style.cursor = 'grab';
            }
            if (hits.length > 0) {
                this.hoveredMesh = hits[0].object;
                this.hoveredMesh.scale.set(1.07, 1.07, 1.07);
                dom.style.cursor = 'pointer';
            }
        });

        dom.addEventListener('pointerup', (e) => {
            const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
            if (dist > 8) return; // 拖曳鏡頭不算點擊

            const rect = dom.getBoundingClientRect();
            this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            this.raycaster.setFromCamera(this.pointer, this.camera);
            const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
            if (hits.length > 0) {
                const data = hits[0].object.userData;
                if (data.kind === 'territoryDeck' && this.callbacks.onTerritoryDeckClick) {
                    this.callbacks.onTerritoryDeckClick(data.territory);
                } else if (data.kind === 'playerTerritory' && this.callbacks.onTerritoryClick) {
                    this.callbacks.onTerritoryClick(data.playerIndex, data.territoryIndex, data.territory);
                } else if (data.kind === 'playedCharacter' && this.callbacks.onCardClick) {
                    this.callbacks.onCardClick(data.card, data.playerIndex);
                } else if (data.kind === 'discardPile' && this.callbacks.onDiscardClick) {
                    this.callbacks.onDiscardClick();
                }
            }
        });
    }

    _bindResize() {
        this._onResize = () => {
            const w = this.container.clientWidth || window.innerWidth;
            const h = this.container.clientHeight || window.innerHeight;
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
        };
        window.addEventListener('resize', this._onResize);
    }

    _animate() {
        requestAnimationFrame(() => this._animate());
        const dt = Math.min(this.clock.getDelta(), 0.05);
        const elapsed = this.clock.elapsedTime;

        // 塵埃微動
        if (this.particles) {
            this.particles.rotation.y = elapsed * 0.025;
        }

        // 當前玩家弧線呼吸發光
        for (const ring of this.seatRings) {
            ring.material.opacity = 0.65 + Math.sin(elapsed * 4.5) * 0.3;
        }

        // 執行進行中的 3D 動畫
        for (let i = this.animations.length - 1; i >= 0; i--) {
            const anim = this.animations[i];
            anim.elapsed += dt;
            const t = Math.min(anim.elapsed / anim.duration, 1);
            anim.update(t);
            if (t >= 1) this.animations.splice(i, 1);
        }

        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}
