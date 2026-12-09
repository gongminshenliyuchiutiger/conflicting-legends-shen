/**
 * 《偉人の猜拳戰略》Conflicting Legends — 純程式卡牌與領土繪圖引擎
 * 100% 程式生成原版風格 SVG 並快取為高解析度 Canvas / Image DataURL
 * 同時提供給 Three.js 3D 實體卡牌材質與 2D UI 顯示
 */

import { CARD_COLORS, SKILL_TYPES } from './cardData.js';
import { getCharacterPortraitSVG, getContinentMapSVG } from './portraitArt.js';

const CARD_W = 440;
const CARD_H = 620;

// 顏色主題對照（忠實還原原牌卡色票）
const THEME_PALETTE = {
    [CARD_COLORS.GREEN]: {
        primary: '#74b929',
        dark: '#416d12',
        light: '#d9f2b8',
        ornament: '#9ed65c',
        ribbon: '#1c1917'
    },
    [CARD_COLORS.BLUE]: {
        primary: '#1ea0df',
        dark: '#0c5c8a',
        light: '#cdeeff',
        ornament: '#6ec4ee',
        ribbon: '#1c1917'
    },
    [CARD_COLORS.RED]: {
        primary: '#e02f36',
        dark: '#8c1419',
        light: '#ffd4d6',
        ornament: '#ef767a',
        ribbon: '#1c1917'
    },
    [CARD_COLORS.NEUTRAL]: {
        primary: '#57534e',
        dark: '#1c1917',
        light: '#e7e5e4',
        ornament: '#a8a29e',
        ribbon: '#1c1917'
    }
};

// SVG 內聯小圖示（武力雙劍 / 科技齒輪 / 文化雙尾旗）
function iconMilitarySVG(cx, cy, size = 24) {
    const s = size / 24;
    return `<g transform="translate(${cx},${cy}) scale(${s})">
        <path d="M-9,-9 L9,9 M9,-9 L-9,9" stroke="#1c1917" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M-9,-9 L9,9 M9,-9 L-9,9" stroke="#e02f36" stroke-width="4" stroke-linecap="round"/>
        <path d="M-11,4 L-4,11 M11,4 L4,11" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-11,4 L-4,11 M11,4 L4,11" stroke="#e02f36" stroke-width="2" stroke-linecap="round"/>
    </g>`;
}

function iconTechSVG(cx, cy, size = 24) {
    const s = size / 24;
    return `<g transform="translate(${cx},${cy}) scale(${s})">
        <circle cx="0" cy="0" r="10" fill="#1ea0df" stroke="#1c1917" stroke-width="3"/>
        <g stroke="#1c1917" stroke-width="3.5" stroke-linecap="round">
            <line x1="0" y1="-13" x2="0" y2="-9"/><line x1="0" y1="9" x2="0" y2="13"/>
            <line x1="-13" y1="0" x2="-9" y2="0"/><line x1="9" y1="0" x2="13" y2="0"/>
            <line x1="-9.2" y1="-9.2" x2="-6.5" y2="-6.5"/><line x1="6.5" y1="6.5" x2="9.2" y2="9.2"/>
            <line x1="9.2" y1="-9.2" x2="6.5" y2="-6.5"/><line x1="-6.5" y1="6.5" x2="-9.2" y2="9.2"/>
        </g>
        <circle cx="0" cy="0" r="4.5" fill="#ffffff" stroke="#1c1917" stroke-width="2.5"/>
    </g>`;
}

function iconCultureSVG(cx, cy, size = 24) {
    const s = size / 24;
    return `<g transform="translate(${cx},${cy}) scale(${s})">
        <path d="M-9,-11 L9,-11 L9,11 L0,5 L-9,11 Z" fill="#74b929" stroke="#1c1917" stroke-width="3.2" stroke-linejoin="round"/>
        <line x1="0" y1="-11" x2="0" y2="5" stroke="#1c1917" stroke-width="2.2"/>
    </g>`;
}

// 右下角大徽章（原牌卡樣式）
function cornerBadgeSVG(color) {
    if (color === CARD_COLORS.GREEN) {
        return `<g transform="translate(388, 566)">
            <path d="M-24,-28 L24,-28 L24,28 L0,14 L-24,28 Z" fill="#74b929" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
            <path d="M-12,-28 L-12,18 M12,-28 L12,18" stroke="#416d12" stroke-width="2.5" opacity="0.5"/>
        </g>`;
    }
    if (color === CARD_COLORS.BLUE) {
        return `<g transform="translate(386, 568)">
            <g fill="#1ea0df" stroke="#1c1917" stroke-width="4.5">
                <circle cx="0" cy="0" r="26"/>
                <rect x="-6" y="-33" width="12" height="10" rx="2"/>
                <rect x="-6" y="23" width="12" height="10" rx="2"/>
                <rect x="-33" y="-6" width="10" height="12" rx="2"/>
                <rect x="23" y="-6" width="10" height="12" rx="2"/>
                <rect x="-6" y="-33" width="12" height="10" rx="2" transform="rotate(45)"/>
                <rect x="-6" y="23" width="12" height="10" rx="2" transform="rotate(45)"/>
                <rect x="-33" y="-6" width="10" height="12" rx="2" transform="rotate(45)"/>
                <rect x="23" y="-6" width="10" height="12" rx="2" transform="rotate(45)"/>
            </g>
            <circle cx="0" cy="0" r="11" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
        </g>`;
    }
    if (color === CARD_COLORS.RED) {
        return `<g transform="translate(386, 566)">
            <path d="M-22,-22 L22,22 M22,-22 L-22,22" stroke="#1c1917" stroke-width="16" stroke-linecap="round"/>
            <path d="M-22,-22 L22,22 M22,-22 L-22,22" stroke="#e02f36" stroke-width="8" stroke-linecap="round"/>
            <path d="M-26,10 L-10,26 M26,10 L10,26" stroke="#1c1917" stroke-width="10" stroke-linecap="round"/>
            <path d="M-26,10 L-10,26 M26,10 L10,26" stroke="#e02f36" stroke-width="4.5" stroke-linecap="round"/>
        </g>`;
    }
    return '';
}

// 角落歐式花紋裝飾（原牌卡左上/右上）
function cornerOrnamentsSVG(colorHex) {
    return `<g stroke="${colorHex}" fill="none" stroke-width="3" opacity="0.85">
        <!-- 左上角 -->
        <path d="M22,78 C22,38 38,22 78,22"/>
        <path d="M28,62 C34,42 42,34 62,28"/>
        <circle cx="38" cy="38" r="5" fill="${colorHex}"/>
        <path d="M46,24 Q62,36 52,50 M24,46 Q36,62 50,52"/>
        <!-- 右上角（鏡像） -->
        <g transform="translate(440,0) scale(-1,1)">
            <path d="M22,78 C22,38 38,22 78,22"/>
            <path d="M28,62 C34,42 42,34 62,28"/>
            <circle cx="38" cy="38" r="5" fill="${colorHex}"/>
            <path d="M46,24 Q62,36 52,50 M24,46 Q36,62 50,52"/>
        </g>
    </g>`;
}

// 渲染技能描述文字（自動斷行並內嵌文化/科技/武力向量圖示）
function renderDescriptionSVG(desc, startX = 68, startY = 398, maxCharsPerLine = 13, lineHeight = 30) {
    // 將文字切分為 token 陣列（單字或圖示代碼）
    const tokenRegex = /(\{culture\}|\{tech\}|\{military\}|\n|.)/g;
    const rawTokens = desc.match(tokenRegex) || [];

    const lines = [];
    let currentLine = [];
    let currentWidth = 0;

    for (const tk of rawTokens) {
        if (tk === '\n') {
            lines.push(currentLine);
            currentLine = [];
            currentWidth = 0;
            continue;
        }
        const isIcon = tk.startsWith('{');
        const w = isIcon ? 1.15 : (/[a-zA-Z0-9「」『』【】()（）]/.test(tk) ? 0.68 : 1.0);
        if (currentWidth + w > maxCharsPerLine && currentLine.length > 0) {
            lines.push(currentLine);
            currentLine = [];
            currentWidth = 0;
        }
        currentLine.push(tk);
        currentWidth += w;
    }
    if (currentLine.length > 0) lines.push(currentLine);

    // 依行數微調字體大小與行距，確保文字絕不溢出邊框
    const fontSize = lines.length >= 5 ? 21 : (lines.length === 4 ? 22.5 : 24);
    const actualLH = lines.length >= 5 ? 27 : (lines.length === 4 ? 30 : lineHeight);
    const charStep = fontSize * 1.02;

    let svg = '';
    lines.forEach((line, rowIdx) => {
        let cursorX = startX;
        const y = startY + rowIdx * actualLH;
        for (const tk of line) {
            if (tk === '{culture}') {
                svg += iconCultureSVG(cursorX + fontSize * 0.52, y - fontSize * 0.34, fontSize * 0.92);
                cursorX += charStep * 1.15;
            } else if (tk === '{tech}') {
                svg += iconTechSVG(cursorX + fontSize * 0.52, y - fontSize * 0.34, fontSize * 0.92);
                cursorX += charStep * 1.15;
            } else if (tk === '{military}') {
                svg += iconMilitarySVG(cursorX + fontSize * 0.52, y - fontSize * 0.34, fontSize * 0.92);
                cursorX += charStep * 1.15;
            } else {
                const escaped = tk.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                svg += `<text x="${cursorX}" y="${y}" font-family="'Noto Sans TC','Microsoft JhengHei',sans-serif" font-weight="700" font-size="${fontSize}" fill="#1c1917">${escaped}</text>`;
                cursorX += /[0-9a-zA-Z()]/.test(tk) ? charStep * 0.62 : charStep;
            }
        }
    });

    return svg;
}

/**
 * 產生人物卡正面完整 SVG 字串（100% 還原原版牌卡版面）
 */
export function generateCharacterCardSVG(card) {
    const pal = THEME_PALETTE[card.color] || THEME_PALETTE[CARD_COLORS.NEUTRAL];
    const isPeople = card.id === 'people';
    const badgeChar = card.type === SKILL_TYPES.WAR ? '戰' : (card.type === SKILL_TYPES.HEAVEN ? '天' : '技');

    // 放射狀圓框背景刻度
    let ticks = '';
    for (let i = 0; i < 36; i++) {
        const angle = (i * 10) * Math.PI / 180;
        const x1 = 220 + Math.cos(angle) * 124;
        const y1 = 195 + Math.sin(angle) * 124;
        const x2 = 220 + Math.cos(angle) * 134;
        const y2 = 195 + Math.sin(angle) * 134;
        ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${pal.ornament}" stroke-width="2.5"/>`;
    }

    // 下半部區塊（人民卡與偉人卡排版區分）
    const bottomArea = isPeople ? `
        <!-- 人民卡專屬三色大圖示 -->
        <g transform="translate(220, 442)">
            ${iconMilitarySVG(-102, 0, 56)}
            <line x1="-54" y1="26" x2="-34" y2="-26" stroke="#1c1917" stroke-width="6" stroke-linecap="round"/>
            ${iconTechSVG(0, 0, 56)}
            <line x1="36" y1="26" x2="56" y2="-26" stroke="#1c1917" stroke-width="6" stroke-linecap="round"/>
            ${iconCultureSVG(102, 0, 56)}
        </g>
        <text x="220" y="518" text-anchor="middle" font-family="'Noto Sans TC','Microsoft JhengHei',sans-serif" font-weight="800" font-size="22" fill="#1c1917">結算階段時，從三個中選一個</text>
    ` : `
        <!-- 技能文字雙層外框 -->
        <rect x="44" y="346" width="352" height="214" rx="14" fill="#ffffff" stroke="#1c1917" stroke-width="6"/>
        <rect x="52" y="354" width="336" height="198" rx="9" fill="none" stroke="${pal.ornament}" stroke-width="2.5"/>

        <!-- 左上角 技/天/戰 圓章 -->
        <g transform="translate(46, 386)">
            <circle cx="0" cy="0" r="30" fill="#f5eedc" stroke="#1c1917" stroke-width="5"/>
            <circle cx="0" cy="0" r="23" fill="none" stroke="#1c1917" stroke-width="2"/>
            <text x="0" y="10" text-anchor="middle" font-family="'Noto Serif TC','DFKai-SB','Microsoft JhengHei',serif" font-weight="900" font-size="30" fill="#1c1917">${badgeChar}</text>
        </g>

        <!-- 技能敘述文字 -->
        ${renderDescriptionSVG(card.description, 84, 398, 12.2, 31)}

        <!-- 底部年份深色弧形條 -->
        <path d="M56,554 L350,554 L340,590 Q204,598 76,590 Z" fill="#1c1917" stroke="#1c1917" stroke-width="4"/>
        <text x="206" y="580" text-anchor="middle" font-family="'Georgia','Times New Roman',serif" font-weight="700" font-size="18" fill="#fef3c7" letter-spacing="1">${card.years}</text>

        <!-- 左下角小捲軸裝飾 -->
        <g transform="translate(46, 564)">
            <rect x="-14" y="-12" width="28" height="24" rx="4" fill="#e5d5a8" stroke="#1c1917" stroke-width="3.5"/>
            <path d="M-6,-4 L6,-4 M-6,4 L6,4" stroke="#1c1917" stroke-width="2.5"/>
        </g>

        <!-- 右下角顏色屬性徽章 -->
        ${cornerBadgeSVG(card.color)}
    `;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_W} ${CARD_H}" width="${CARD_W}" height="${CARD_H}">
        <defs>
            <clipPath id="portraitClip_${card.id}">
                <circle cx="220" cy="195" r="112"/>
            </clipPath>
        </defs>

        <!-- 卡片白底圓角 -->
        <rect x="4" y="4" width="${CARD_W - 8}" height="${CARD_H - 8}" rx="26" fill="#fcfbf7" stroke="#d6d3d1" stroke-width="4"/>
        <rect x="14" y="14" width="${CARD_W - 28}" height="${CARD_H - 28}" rx="20" fill="none" stroke="${pal.light}" stroke-width="3"/>

        <!-- 四角花紋 -->
        ${cornerOrnamentsSVG(pal.ornament)}

        <!-- 上方人物大圓框（含原版八角星芒底與放射刻度） -->
        <g>
            ${ticks}
            <circle cx="220" cy="195" r="142" fill="none" stroke="${pal.ornament}" stroke-width="2" stroke-dasharray="4,5"/>
            <!-- 四方向尖刺菱形底 -->
            <polygon points="220,56 358,195 220,334 82,195" fill="${pal.primary}" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
            <circle cx="220" cy="195" r="120" fill="${pal.dark}" stroke="#1c1917" stroke-width="5"/>
            <circle cx="220" cy="195" r="112" fill="#ffffff" stroke="#1c1917" stroke-width="4"/>
        </g>

        <!-- 偉人向量插畫（底部以圓框裁切，上方與兩側手勢自然微凸出） -->
        <g clip-path="url(#portraitClip_${card.id})">
            <rect x="100" y="75" width="240" height="240" fill="#ffffff"/>
        </g>
        ${getCharacterPortraitSVG(card.id)}

        <!-- 名字弧形緞帶 -->
        <g transform="translate(0, 12)">
            <!-- 左右捲尾 -->
            <path d="M40,282 L82,272 L96,320 L38,326 L56,304 Z" fill="#d6d3d1" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
            <path d="M400,282 L358,272 L344,320 L402,326 L384,304 Z" fill="#d6d3d1" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
            <!-- 主緞帶 -->
            <path d="M68,284 Q220,256 372,284 L362,334 Q220,308 78,334 Z" fill="#ffffff" stroke="#1c1917" stroke-width="5.5" stroke-linejoin="round"/>
            <text x="220" y="311" text-anchor="middle" font-family="'Noto Sans TC','Microsoft JhengHei',sans-serif" font-weight="900" font-size="${card.name.length >= 5 ? 32 : 38}" fill="#1c1917" letter-spacing="2">${card.name}</text>
        </g>

        ${bottomArea}
    </svg>`;
}

/**
 * 產生人物卡背面 SVG（還原原版 Conflicting Legends 黑金卡背）
 */
export function generateCharacterBackSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_W} ${CARD_H}" width="${CARD_W}" height="${CARD_H}">
        <rect x="4" y="4" width="${CARD_W - 8}" height="${CARD_H - 8}" rx="26" fill="#181614" stroke="#eab308" stroke-width="5"/>
        <rect x="18" y="18" width="${CARD_W - 36}" height="${CARD_H - 36}" rx="18" fill="none" stroke="#ca8a04" stroke-width="3"/>
        <rect x="28" y="28" width="${CARD_W - 56}" height="${CARD_H - 56}" rx="12" fill="none" stroke="#eab308" stroke-width="1.5" stroke-dasharray="6,6"/>

        <!-- 幾何星芒底紋 -->
        <g opacity="0.16" stroke="#facc15" fill="none" stroke-width="2">
            <circle cx="220" cy="310" r="150"/>
            <circle cx="220" cy="310" r="118"/>
            <polygon points="220,120 350,310 220,500 90,310"/>
            <polygon points="70,220 370,220 220,460"/>
            <polygon points="70,400 370,400 220,160"/>
        </g>

        <!-- 上方猜拳金徽章 -->
        <g transform="translate(220, 156)">
            <circle cx="0" cy="0" r="54" fill="#292524" stroke="#facc15" stroke-width="5"/>
            <circle cx="0" cy="0" r="44" fill="none" stroke="#ca8a04" stroke-width="2"/>
            ${iconMilitarySVG(-18, -10, 22)}
            ${iconTechSVG(18, -10, 22)}
            ${iconCultureSVG(0, 18, 22)}
        </g>

        <!-- 中央標題 -->
        <text x="220" y="302" text-anchor="middle" font-family="'Georgia','Times New Roman',serif" font-weight="900" font-size="44" fill="#facc15" letter-spacing="1">Conflicting</text>
        <text x="220" y="358" text-anchor="middle" font-family="'Georgia','Times New Roman',serif" font-weight="900" font-size="48" fill="#fef08a" letter-spacing="2">Legends</text>
        <line x1="90" y1="382" x2="350" y2="382" stroke="#eab308" stroke-width="3"/>
        <text x="220" y="422" text-anchor="middle" font-family="'Noto Serif TC','Microsoft JhengHei',serif" font-weight="900" font-size="28" fill="#fde047" letter-spacing="4">偉人の猜拳戰略</text>

        <!-- 底部裝飾星 -->
        <polygon points="220,480 228,500 250,500 232,512 238,532 220,520 202,532 208,512 190,500 212,500" fill="#facc15" stroke="#1c1917" stroke-width="2"/>
    </svg>`;
}

// 繪製一排星星（黑色荒涼星或黃色繁榮星）
function renderStarsRow(count, y, isYellow = true, size = 24) {
    const spacing = size * 2.15;
    const startX = 220 - ((count - 1) * spacing) / 2;
    let svg = '';
    const fill = isYellow ? '#facc15' : '#1c1917';
    const stroke = isYellow ? '#1c1917' : '#ffffff';
    for (let i = 0; i < count; i++) {
        const cx = startX + i * spacing;
        const pts = [];
        for (let p = 0; p < 10; p++) {
            const r = p % 2 === 0 ? size : size * 0.44;
            const a = (p * 36 - 90) * Math.PI / 180;
            pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`);
        }
        svg += `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${isYellow ? 3.5 : 2}" stroke-linejoin="round"/>`;
    }
    return svg;
}

/**
 * 產生領土卡 SVG（side: 'white' 荒涼面 | 'yellow' 繁榮面）
 */
export function generateTerritoryCardSVG(territory, side = 'white') {
    const info = territory.continentInfo;
    const isYellow = side === 'yellow';
    const bgFill = isYellow ? '#f6ebd0' : '#fcfbf7';
    const borderCol = isYellow ? '#ca8a04' : '#44403c';

    // 下方資訊區
    const bottomSection = isYellow ? `
        <!-- 黃色繁榮面底部：文明徽章 -->
        <g transform="translate(220, 495)">
            <rect x="-46" y="-44" width="92" height="88" rx="14" fill="#fef3c7" stroke="#1c1917" stroke-width="5"/>
            <circle cx="0" cy="-6" r="24" fill="${info.accent}" stroke="#1c1917" stroke-width="4"/>
            <polygon points="0,-22 5,-8 19,-8 8,0 12,14 0,6 -12,14 -8,0 -19,-8 -5,-8" fill="#facc15" stroke="#1c1917" stroke-width="2.5"/>
            <text x="0" y="34" text-anchor="middle" font-family="'Noto Sans TC',sans-serif" font-weight="900" font-size="14" fill="#1c1917">繁榮帝國</text>
        </g>
    ` : `
        <!-- 白色荒涼面底部：左武力需求 / 中黃星預覽 / 右建設需求 -->
        <!-- 左下角武力需求膠囊 -->
        <g transform="translate(106, 512)">
            <rect x="-78" y="-34" width="146" height="68" rx="34" fill="#292524" stroke="#1c1917" stroke-width="4"/>
            <text x="-38" y="13" text-anchor="middle" font-family="'Arial Black',sans-serif" font-weight="900" font-size="38" fill="#ffffff">${territory.militaryCost}</text>
            <circle cx="24" cy="0" r="24" fill="#ffffff" stroke="#1c1917" stroke-width="3"/>
            ${iconMilitarySVG(24, 0, 28)}
        </g>

        <!-- 中間預覽翻面黃星 -->
        <g>
            ${renderStarsRow(territory.yellowStars, 456, true, 13)}
            <text x="220" y="486" text-anchor="middle" font-family="'Noto Sans TC',sans-serif" font-weight="700" font-size="15" fill="#78716c">翻面榮耀</text>
        </g>

        <!-- 右下角建設需求膠囊 -->
        <g transform="translate(334, 512)">
            <rect x="-68" y="-34" width="146" height="68" rx="34" fill="#292524" stroke="#1c1917" stroke-width="4"/>
            <circle cx="-26" cy="0" r="24" fill="#ffffff" stroke="#1c1917" stroke-width="3"/>
            ${iconTechSVG(-34, -4, 18)}
            ${iconCultureSVG(-18, 6, 18)}
            <text x="36" y="13" text-anchor="middle" font-family="'Arial Black',sans-serif" font-weight="900" font-size="38" fill="#ffffff">${territory.buildCost}</text>
        </g>
    `;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_W} ${CARD_H}" width="${CARD_W}" height="${CARD_H}">
        <!-- 卡紙底 -->
        <rect x="4" y="4" width="${CARD_W - 8}" height="${CARD_H - 8}" rx="26" fill="${bgFill}" stroke="${borderCol}" stroke-width="5"/>
        <rect x="16" y="16" width="${CARD_W - 32}" height="${CARD_H - 32}" rx="18" fill="none" stroke="${isYellow ? '#eab308' : '#d6d3d1'}" stroke-width="3"/>

        <!-- 頂部星星（白面黑星 / 黃面黃星） -->
        ${renderStarsRow(isYellow ? territory.yellowStars : territory.blackStars, 72, isYellow, 25)}

        <!-- 大洲地圖圓形徽章 -->
        <g>
            <circle cx="220" cy="236" r="122" fill="#292524" stroke="#1c1917" stroke-width="6"/>
            <circle cx="220" cy="236" r="110" fill="${isYellow ? '#3b352c' : '#1c1917'}" stroke="${info.accent}" stroke-width="3" stroke-dasharray="6,6"/>
            <!-- 經緯線背景 -->
            <ellipse cx="220" cy="236" rx="108" ry="42" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.18"/>
            <ellipse cx="220" cy="236" rx="46" ry="108" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.18"/>
            ${getContinentMapSVG(territory.continent, info.color)}
        </g>

        <!-- 大洲名稱弧形緞帶 -->
        <g transform="translate(0, 14)">
            <path d="M56,318 Q220,286 384,318 L372,376 Q220,348 68,376 Z" fill="#ffffff" stroke="#1c1917" stroke-width="5.5" stroke-linejoin="round"/>
            <text x="220" y="352" text-anchor="middle" font-family="${isYellow ? "'Georgia',serif" : "'Noto Sans TC','Microsoft JhengHei',sans-serif"}" font-weight="900" font-size="${isYellow ? (info.en.length > 8 ? 34 : 42) : 44}" fill="#1c1917" letter-spacing="2">${isYellow ? info.en : info.name}</text>
        </g>

        ${bottomSection}
    </svg>`;
}

// ============================================================
// 快取管理器：將 SVG 轉成 DataURL 與 HTMLCanvasElement（供 3D 貼圖使用）
// ============================================================
const svgDataUrlCache = new Map();
const canvasCache = new Map();

export function svgToDataUrl(svgString) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
}

export function getCharacterCardDataUrl(card) {
    const key = `char_${card.id}`;
    if (!svgDataUrlCache.has(key)) {
        svgDataUrlCache.set(key, svgToDataUrl(generateCharacterCardSVG(card)));
    }
    return svgDataUrlCache.get(key);
}

export function getCharacterBackDataUrl() {
    const key = 'char_back';
    if (!svgDataUrlCache.has(key)) {
        svgDataUrlCache.set(key, svgToDataUrl(generateCharacterBackSVG()));
    }
    return svgDataUrlCache.get(key);
}

export function getTerritoryCardDataUrl(territory, side = 'white') {
    const key = `terr_${territory.id}_${side}`;
    if (!svgDataUrlCache.has(key)) {
        svgDataUrlCache.set(key, svgToDataUrl(generateTerritoryCardSVG(territory, side)));
    }
    return svgDataUrlCache.get(key);
}

/**
 * 非同步將 SVG DataURL 渲染到指定解析度 Canvas（給 Three.js CanvasTexture）
 */
export function renderDataUrlToCanvas(cacheKey, dataUrl, width = 440, height = 620) {
    if (canvasCache.has(cacheKey)) {
        return Promise.resolve(canvasCache.get(cacheKey));
    }
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = () => {
            ctx.clearRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            canvasCache.set(cacheKey, canvas);
            resolve(canvas);
        };
        img.onerror = () => {
            ctx.fillStyle = '#292524';
            ctx.fillRect(0, 0, width, height);
            resolve(canvas);
        };
        img.src = dataUrl;
    });
}
