/**
 * 《偉人の猜拳戰略》純程式向量人物插畫與六大洲地圖輪廓
 * 嚴格對照原版牌卡每一張的構圖、服裝、手勢（剪刀/石頭/布）與背景元素繪製
 * 畫布基準：440 x 620，圓形人像中心 (220, 195)，半徑 118
 */

// 通用手勢 SVG 繪製輔助（原版粗黑線條 Q 版手勢）
function handPaper(x, y, scale = 1, flipX = false, fill = '#ffffff') {
    const sx = flipX ? -scale : scale;
    return `<g transform="translate(${x},${y}) scale(${sx},${scale})">
        <path d="M-18,35 L-22,5 C-24,-10 -15,-12 -12,-2 L-10,12 L-10,-26 C-10,-35 -1,-35 -1,-26 L0,6 L4,-32 C4,-40 13,-40 13,-32 L11,8 L18,-24 C19,-32 27,-30 26,-22 L20,14 L27,-8 C29,-15 36,-11 33,-3 L22,35 Z"
              fill="${fill}" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
    </g>`;
}

function handScissors(x, y, scale = 1, flipX = false, fill = '#ffffff') {
    const sx = flipX ? -scale : scale;
    return `<g transform="translate(${x},${y}) scale(${sx},${scale})">
        <path d="M-14,34 L-18,4 L-26,-28 C-28,-36 -18,-39 -15,-30 L-6,0 L2,-34 C4,-42 14,-40 12,-31 L5,2 L16,2 C22,2 24,10 18,14 L14,16 C20,18 20,26 14,29 L-14,34 Z"
              fill="${fill}" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M-4,10 C2,8 8,10 12,15" fill="none" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
    </g>`;
}

function handRock(x, y, scale = 1, flipX = false, fill = '#ffffff') {
    const sx = flipX ? -scale : scale;
    return `<g transform="translate(${x},${y}) scale(${sx},${scale})">
        <rect x="-22" y="-14" width="44" height="36" rx="12" fill="${fill}" stroke="#1c1917" stroke-width="4.5"/>
        <line x1="-11" y1="-14" x2="-11" y2="4" stroke="#1c1917" stroke-width="4"/>
        <line x1="0" y1="-14" x2="0" y2="5" stroke="#1c1917" stroke-width="4"/>
        <line x1="11" y1="-14" x2="11" y2="4" stroke="#1c1917" stroke-width="4"/>
        <path d="M-22,2 C-10,-2 6,-2 12,8 C14,12 8,17 -2,16" fill="${fill}" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="-14" y="20" width="28" height="20" fill="${fill}" stroke="#1c1917" stroke-width="4.5"/>
    </g>`;
}

// 通用簡約五官輔助
function eyesSimple(cx, cy, spread = 18, style = 'normal') {
    if (style === 'closed') {
        return `<path d="M${cx - spread - 7},${cy} Q${cx - spread},${cy + 6} ${cx - spread + 7},${cy}" fill="none" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
                <path d="M${cx + spread - 7},${cy} Q${cx + spread},${cy + 6} ${cx + spread + 7},${cy}" fill="none" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    if (style === 'almond') {
        return `<g>
            <path d="M${cx - spread - 10},${cy} Q${cx - spread},${cy - 8} ${cx - spread + 10},${cy} Q${cx - spread},${cy + 6} ${cx - spread - 10},${cy} Z" fill="#fff" stroke="#1c1917" stroke-width="3"/>
            <circle cx="${cx - spread}" cy="${cy}" r="3.5" fill="#1c1917"/>
            <path d="M${cx + spread - 10},${cy} Q${cx + spread},${cy - 8} ${cx + spread + 10},${cy} Q${cx + spread},${cy + 6} ${cx + spread - 10},${cy} Z" fill="#fff" stroke="#1c1917" stroke-width="3"/>
            <circle cx="${cx + spread}" cy="${cy}" r="3.5" fill="#1c1917"/>
        </g>`;
    }
    return `<circle cx="${cx - spread}" cy="${cy}" r="4.2" fill="#1c1917"/>
            <circle cx="${cx + spread}" cy="${cy}" r="4.2" fill="#1c1917"/>`;
}

/**
 * 根據角色 ID 產生圓框內（含可微凸出邊界的手勢與裝飾）的向量插畫 SVG
 */
export function getCharacterPortraitSVG(id) {
    switch (id) {
        // ==================== 綠色（文化） ====================
        case 'plato':
            return `<g>
                <!-- 希臘長袍 -->
                <path d="M130,305 Q140,240 220,235 Q300,240 310,305 Z" fill="#d6d3d1" stroke="#1c1917" stroke-width="5"/>
                <path d="M165,245 L255,305 M190,238 L285,295" stroke="#57534e" stroke-width="4"/>
                <!-- 長白髮與長鬚 -->
                <path d="M165,175 Q150,110 220,105 Q290,110 275,180 L292,285 Q220,305 148,285 Z" fill="#e7e5e4" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                <!-- 臉部 -->
                <path d="M180,150 Q180,118 220,118 Q260,118 260,150 L256,195 Q220,215 184,195 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 皺眉與雙眼 -->
                <path d="M192,148 L210,153 M248,148 L230,153" stroke="#1c1917" stroke-width="4" stroke-linecap="round"/>
                ${eyesSimple(220, 162, 16)}
                <!-- 濃密長直鬍鬚 -->
                <path d="M178,185 Q220,175 262,185 L270,280 Q220,296 170,280 Z" fill="#d6d3d1" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M196,195 L192,272 M212,192 L212,278 M228,192 L228,278 M244,195 L248,272" stroke="#1c1917" stroke-width="3"/>
                <path d="M206,198 Q220,192 234,198" fill="none" stroke="#1c1917" stroke-width="4"/>
                <!-- 左手舉布 -->
                ${handPaper(128, 210, 0.95, true)}
            </g>`;

        case 'shakespeare':
            return `<g>
                <!-- 黑衣金領 -->
                <path d="M130,305 Q145,235 220,235 Q295,235 310,305 Z" fill="#1c1917" stroke="#1c1917" stroke-width="5"/>
                <path d="M175,236 L220,275 L265,236 L245,222 L220,248 L195,222 Z" fill="#eab308" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 兩側捲髮 -->
                <path d="M158,155 Q144,185 162,212 Q178,220 185,205 Z" fill="#292524" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M282,155 Q296,185 278,212 Q262,220 255,205 Z" fill="#292524" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 禿頂大額頭臉 -->
                <ellipse cx="220" cy="168" rx="44" ry="56" fill="#ffffff" stroke="#1c1917" stroke-width="5"/>
                <path d="M178,150 Q186,120 220,115 Q254,120 262,150" fill="none" stroke="#1c1917" stroke-width="3" opacity="0.25"/>
                ${eyesSimple(220, 166, 16, 'almond')}
                <path d="M217,172 L220,188 L224,186" fill="none" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
                <!-- 鬍子 -->
                <path d="M196,196 Q220,188 244,196" fill="none" stroke="#292524" stroke-width="6" stroke-linecap="round"/>
                <polygon points="212,210 228,210 220,228" fill="#292524"/>
                <!-- 雙手比手勢 -->
                ${handPaper(145, 255, 0.8, true, '#fde047')}
                ${handPaper(295, 255, 0.8, false, '#fde047')}
            </g>`;

        case 'laozi':
            return `<g>
                <!-- 祥雲 -->
                <path d="M275,135 Q288,118 308,125 Q324,122 328,138 Q336,150 316,154 L272,154 Q262,148 275,135 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4"/>
                <!-- 道袍 -->
                <path d="M135,305 Q150,235 220,232 Q290,235 305,305 Z" fill="#a3a832" stroke="#1c1917" stroke-width="5"/>
                <path d="M185,236 L255,305 M255,236 L210,275" stroke="#1c1917" stroke-width="5"/>
                <!-- 白髮髻與大頭 -->
                <circle cx="220" cy="100" r="18" fill="#e7e5e4" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M168,165 Q166,108 220,108 Q274,108 272,165 L268,210 Q220,232 172,210 Z" fill="#ffffff" stroke="#1c1917" stroke-width="5"/>
                <!-- 側邊飄逸白髮與長眉 -->
                <path d="M170,135 Q150,180 164,250 Q182,255 186,210" fill="#e7e5e4" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M188,154 Q202,146 212,154 M228,154 Q238,146 252,154" fill="none" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>
                ${eyesSimple(220, 166, 16, 'closed')}
                <!-- 飄逸長白鬚 -->
                <path d="M188,195 Q220,186 252,195 Q265,248 238,292 Q220,270 198,290 Q176,245 188,195 Z" fill="#f5f5f4" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M210,204 L208,270 M230,204 L232,272" stroke="#78716c" stroke-width="3"/>
                ${handPaper(298, 225, 0.82, false)}
            </g>`;

        case 'buddha':
            return `<g>
                <!-- 頭後聖光圓環 -->
                <circle cx="220" cy="160" r="76" fill="#fef08a" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 袈裟 -->
                <path d="M128,305 Q148,232 220,230 Q292,232 312,305 Z" fill="#84cc16" stroke="#1c1917" stroke-width="5"/>
                <path d="M168,234 Q220,275 276,236" fill="#fef08a" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 螺髮與肉髻 -->
                <circle cx="220" cy="96" r="22" fill="#1c1917"/>
                <path d="M168,162 Q166,105 220,105 Q274,105 272,162 Z" fill="#1c1917"/>
                <!-- 長耳垂 -->
                <path d="M168,164 Q154,185 166,216 Q178,216 178,192" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M272,164 Q286,185 274,216 Q262,216 262,192" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 臉部 -->
                <path d="M174,154 Q220,136 266,154 L264,198 Q220,232 176,198 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 白毫紅點 -->
                <circle cx="220" cy="156" r="4.5" fill="#dc2626"/>
                ${eyesSimple(220, 174, 18, 'closed')}
                <path d="M208,198 Q220,208 232,198" fill="none" stroke="#1c1917" stroke-width="4" stroke-linecap="round"/>
                <!-- 雙手掌 -->
                ${handPaper(154, 265, 0.72, true)}
                ${handPaper(286, 265, 0.72, false)}
            </g>`;

        case 'jesus':
            return `<g>
                <!-- 雙臂張開綠袍 -->
                <rect x="115" y="212" width="210" height="44" rx="14" fill="#65a30d" stroke="#1c1917" stroke-width="5"/>
                <path d="M162,212 L278,212 L286,305 L154,305 Z" fill="#65a30d" stroke="#1c1917" stroke-width="5"/>
                <path d="M172,212 L255,305 L280,305 L196,212 Z" fill="#bef264" stroke="#1c1917" stroke-width="4"/>
                <!-- 長黑髮 -->
                <path d="M168,148 Q168,98 220,98 Q272,98 272,148 L280,220 L160,220 Z" fill="#1c1917"/>
                <!-- 臉與濃密鬍鬚 -->
                <ellipse cx="220" cy="162" rx="38" ry="44" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M182,166 Q184,218 220,222 Q256,218 258,166 Q246,184 220,184 Q194,184 182,166 Z" fill="#1c1917"/>
                ${eyesSimple(220, 158, 14, 'almond')}
                <path d="M210,192 Q220,198 230,192" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
                <!-- 左右張開的布手勢 -->
                <g transform="rotate(-85 112 232)">${handPaper(112, 232, 0.75, false)}</g>
                <g transform="rotate(85 328 232)">${handPaper(328, 232, 0.75, true)}</g>
            </g>`;

        case 'picasso':
            return `<g>
                <!-- 立體派抽象人物（封面C位！） -->
                <path d="M148,305 L162,228 L295,228 L308,305 Z" fill="#e7d27c" stroke="#1c1917" stroke-width="5"/>
                <!-- 綠色左手大布 -->
                <rect x="136" y="218" width="38" height="90" fill="#84cc16" stroke="#1c1917" stroke-width="5"/>
                ${handPaper(155, 192, 1.15, true, '#84cc16')}
                <!-- 立體派雙重臉輪廓 -->
                <path d="M188,152 Q188,105 242,108 Q292,110 294,165 L298,218 L272,218 L272,248 L210,248 Q186,240 188,152 Z" fill="#ffffff" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                <!-- 兩隻大杏眼（幾何錯位） -->
                <path d="M198,160 Q218,144 236,160 Q218,176 198,160 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <circle cx="218" cy="160" r="6" fill="#1c1917"/>
                <path d="M248,160 Q268,144 286,160 Q268,176 248,160 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <circle cx="268" cy="160" r="6" fill="#1c1917"/>
                <!-- 幾何側鼻與下巴線條 -->
                <path d="M242,165 L242,214 L274,214" fill="none" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
                <line x1="252" y1="228" x2="270" y2="228" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>
            </g>`;

        case 'moses':
            return `<g>
                <!-- 綠金長袍與指路臂 -->
                <path d="M135,305 L155,210 L265,200 L310,165 L322,195 L268,245 L285,305 Z" fill="#a3a832" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                <!-- 頭與棕灰頭巾/鬍鬚 -->
                <path d="M170,152 Q174,104 222,104 Q258,108 260,154 L238,204 L174,195 Z" fill="#78716c" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M196,125 Q245,120 256,158 L244,198 Q216,204 196,184 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <circle cx="236" cy="154" r="4.5" fill="#1c1917"/>
                <!-- 濃密長鬚 -->
                <path d="M192,175 Q225,172 252,188 L232,248 Q194,242 184,210 Z" fill="#57534e" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 十誡石板 -->
                <rect x="128" y="206" width="54" height="68" rx="12" fill="#d6d3d1" stroke="#1c1917" stroke-width="4.5"/>
                <line x1="140" y1="224" x2="170" y2="224" stroke="#1c1917" stroke-width="3.5"/>
                <line x1="140" y1="238" x2="170" y2="238" stroke="#1c1917" stroke-width="3.5"/>
                <line x1="140" y1="252" x2="164" y2="252" stroke="#1c1917" stroke-width="3.5"/>
                <!-- 右手向前伸出布 -->
                <g transform="rotate(50 326 164)">${handPaper(326, 164, 0.78, false)}</g>
            </g>`;

        case 'confucius':
            return `<g>
                <!-- 儒服 -->
                <path d="M130,305 Q148,232 220,232 Q292,232 310,305 Z" fill="#e7d27c" stroke="#1c1917" stroke-width="5"/>
                <path d="M180,235 L220,285 L260,235" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 儒冠 -->
                <path d="M186,118 L254,118 L246,94 L194,94 Z" fill="#1c1917" stroke="#1c1917" stroke-width="4"/>
                <rect x="198" y="106" width="44" height="8" fill="#eab308"/>
                <!-- 臉部 -->
                <ellipse cx="220" cy="168" rx="44" ry="50" fill="#ffffff" stroke="#1c1917" stroke-width="5"/>
                ${eyesSimple(220, 160, 17, 'almond')}
                <path d="M214,174 Q220,180 226,174" fill="none" stroke="#1c1917" stroke-width="3.5"/>
                <!-- 飄逸八字鬍與下巴垂鬚 -->
                <path d="M182,196 Q205,182 220,190 Q235,182 258,196 Q244,205 220,198 Q196,205 182,196 Z" fill="#292524"/>
                <path d="M206,212 L234,212 L226,265 L214,265 Z" fill="#292524" stroke="#1c1917" stroke-width="3.5"/>
                <!-- 雙手布 -->
                ${handPaper(145, 245, 0.78, true)}
                ${handPaper(295, 245, 0.78, false)}
            </g>`;

        case 'beethoven':
            return `<g>
                <!-- 黑色燕尾服與白領結 -->
                <path d="M132,305 Q148,236 220,236 Q292,236 308,305 Z" fill="#292524" stroke="#1c1917" stroke-width="5"/>
                <polygon points="194,236 246,236 220,282" fill="#ffffff" stroke="#1c1917" stroke-width="4"/>
                <!-- 狂野灰白炸毛捲髮 -->
                <path d="M150,210 Q124,180 144,145 Q138,105 182,106 Q220,86 258,106 Q302,105 296,145 Q316,180 290,210 Q272,228 252,214 L188,214 Q168,228 150,210 Z" fill="#d6d3d1" stroke="#1c1917" stroke-width="5"/>
                <!-- 嚴肅方臉 -->
                <path d="M180,148 L260,148 L256,208 Q220,226 184,208 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M190,158 L212,166 M250,158 L228,166" stroke="#1c1917" stroke-width="5" stroke-linecap="round"/>
                ${eyesSimple(220, 174, 16)}
                <path d="M202,202 Q220,194 238,202" fill="none" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>
                ${handPaper(140, 260, 0.76, true)}
                ${handPaper(300, 260, 0.76, false)}
            </g>`;

        case 'socrates':
            return `<g>
                <!-- 白灰哲人長袍 -->
                <path d="M130,305 Q148,232 220,232 Q292,232 310,305 Z" fill="#e7e5e4" stroke="#1c1917" stroke-width="5"/>
                <!-- 兩側捲白髮 -->
                <circle cx="170" cy="176" r="24" fill="#d6d3d1" stroke="#1c1917" stroke-width="4.5"/>
                <circle cx="270" cy="176" r="24" fill="#d6d3d1" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 圓額頭與大鬍子 -->
                <ellipse cx="220" cy="166" rx="46" ry="52" fill="#ffffff" stroke="#1c1917" stroke-width="5"/>
                <path d="M174,180 Q176,246 220,252 Q264,246 266,180 Q246,198 220,196 Q194,198 174,180 Z" fill="#e7e5e4" stroke="#1c1917" stroke-width="4.5"/>
                ${eyesSimple(220, 160, 16)}
                <path d="M208,196 Q220,204 232,196" fill="none" stroke="#1c1917" stroke-width="4" stroke-linecap="round"/>
                ${handPaper(154, 248, 0.78, true)}
                ${handPaper(286, 248, 0.78, false)}
            </g>`;

        // ==================== 藍色（科技） ====================
        case 'einstein':
            return `<g>
                <!-- E = mc² 招牌對話框 -->
                <rect x="242" y="96" width="96" height="44" rx="10" fill="#ffffff" stroke="#1c1917" stroke-width="4"/>
                <text x="290" y="125" font-family="Arial Black, sans-serif" font-weight="900" font-size="21" text-anchor="middle" fill="#1c1917">E = mc²</text>
                <!-- 藍色西裝 -->
                <path d="M135,305 Q150,234 220,234 Q290,234 305,305 Z" fill="#0284c7" stroke="#1c1917" stroke-width="5"/>
                <polygon points="196,234 244,234 220,282" fill="#ffffff" stroke="#1c1917" stroke-width="4"/>
                <!-- 爆炸蓬鬆白髮 -->
                <path d="M150,198 Q122,175 138,142 Q128,108 166,108 Q186,82 220,96 Q254,84 266,118 Q290,145 274,186 Q258,215 242,208 L178,208 Z" fill="#ffffff" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                <!-- 臉部 -->
                <ellipse cx="212" cy="170" rx="40" ry="44" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                ${eyesSimple(212, 164, 14, 'almond')}
                <!-- 招牌白色大八字鬍 -->
                <path d="M180,196 Q212,182 244,196 Q240,214 212,208 Q184,214 180,196 Z" fill="#e7e5e4" stroke="#1c1917" stroke-width="4"/>
                <!-- 右手剪刀 -->
                ${handScissors(296, 205, 0.9, false)}
            </g>`;

        case 'newton':
            return `<g>
                <!-- 藍白宮廷服 -->
                <path d="M132,305 Q150,234 220,234 Q290,234 308,305 Z" fill="#0369a1" stroke="#1c1917" stroke-width="5"/>
                <path d="M196,236 L220,285 L244,236 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4"/>
                <!-- 棕色大波浪捲假髮 -->
                <path d="M168,236 Q142,220 150,185 Q138,150 162,126 Q178,90 220,94 Q262,90 278,126 Q302,150 290,185 Q298,220 272,236 Z" fill="#7c2d12" stroke="#1c1917" stroke-width="5"/>
                <!-- 文雅臉部 -->
                <path d="M184,142 Q220,126 256,142 L254,200 Q220,226 186,200 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                ${eyesSimple(220, 166, 15, 'almond')}
                <path d="M218,170 L215,186 L223,186" fill="none" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
                <path d="M208,200 Q220,206 232,200" fill="none" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
                ${handScissors(292, 232, 0.85, false)}
            </g>`;

        case 'aristotle':
            return `<g>
                <!-- 希臘藍白長袍 -->
                <path d="M132,305 Q150,232 220,232 Q290,232 308,305 Z" fill="#0284c7" stroke="#1c1917" stroke-width="5"/>
                <path d="M162,240 L265,305 L292,305 L192,232 Z" fill="#e0f2fe" stroke="#1c1917" stroke-width="4"/>
                <!-- 金棕短捲髮與鬍鬚 -->
                <path d="M174,158 Q174,104 226,106 Q272,110 268,166 L262,210 Q222,230 180,206 Z" fill="#d9a441" stroke="#1c1917" stroke-width="5"/>
                <path d="M184,142 Q216,128 248,144 L244,194 Q212,206 186,188 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M182,174 Q212,188 248,176 Q244,218 214,224 Q184,218 182,174 Z" fill="#d9a441" stroke="#1c1917" stroke-width="4"/>
                ${eyesSimple(212, 160, 14)}
                ${handScissors(142, 235, 0.88, true)}
            </g>`;

        case 'cailun':
            return `<g>
                <!-- 藍色漢服 -->
                <path d="M132,305 Q148,232 220,232 Q292,232 308,305 Z" fill="#0284c7" stroke="#1c1917" stroke-width="5"/>
                <path d="M176,236 L252,305 M262,236 L216,274" stroke="#ffffff" stroke-width="7"/>
                <path d="M176,236 L252,305 M262,236 L216,274" stroke="#1c1917" stroke-width="3"/>
                <!-- 黑髮髻與金髮簪 -->
                <circle cx="176" cy="134" r="24" fill="#1c1917" stroke="#1c1917" stroke-width="4"/>
                <line x1="152" y1="122" x2="210" y2="146" stroke="#eab308" stroke-width="6" stroke-linecap="round"/>
                <path d="M172,155 Q176,106 224,106 Q266,110 266,158 L260,206 Q220,230 180,206 Z" fill="#1c1917"/>
                <!-- 清秀臉龐 -->
                <path d="M188,150 Q228,136 262,152 L258,202 Q222,226 188,200 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                ${eyesSimple(228, 170, 15, 'almond')}
                <path d="M218,198 Q228,204 238,198" fill="none" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
                <!-- 橫向剪刀手勢 -->
                <g transform="rotate(68 292 246)">${handScissors(292, 246, 0.85, false)}</g>
            </g>`;

        case 'wright_bro_elder':
            return `<g>
                <!-- 左側哥哥（亮色主角） -->
                <path d="M115,305 Q128,238 178,238 Q220,238 228,305 Z" fill="#0284c7" stroke="#1c1917" stroke-width="4.5"/>
                <polygon points="164,238 192,238 178,278" fill="#ffffff" stroke="#1c1917" stroke-width="3.5"/>
                <ellipse cx="174" cy="180" rx="34" ry="44" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M144,166 Q148,136 174,136 Q200,136 204,166 Q190,152 174,152 Q158,152 144,166 Z" fill="#1c1917"/>
                ${eyesSimple(174, 178, 12)}
                <path d="M162,202 Q174,196 186,202" fill="none" stroke="#1c1917" stroke-width="4"/>
                <!-- 右側弟弟（深色剪影） -->
                <path d="M218,305 Q228,238 272,238 Q316,238 326,305 Z" fill="#1c1917"/>
                <ellipse cx="270" cy="182" rx="34" ry="44" fill="#1c1917"/>
                <!-- 剪影眼睛微露 -->
                <circle cx="258" cy="178" r="3.5" fill="#78716c"/>
                <circle cx="282" cy="178" r="3.5" fill="#78716c"/>
                <!-- 哥哥比剪刀 -->
                ${handScissors(138, 250, 0.78, true)}
            </g>`;

        case 'wright_bro_younger':
            return `<g>
                <!-- 左側哥哥（深色剪影） -->
                <path d="M115,305 Q128,238 178,238 Q220,238 228,305 Z" fill="#1c1917"/>
                <ellipse cx="174" cy="180" rx="34" ry="44" fill="#1c1917"/>
                <circle cx="162" cy="178" r="3.5" fill="#78716c"/>
                <circle cx="186" cy="178" r="3.5" fill="#78716c"/>
                <!-- 右側弟弟（亮色主角） -->
                <path d="M218,305 Q228,238 272,238 Q316,238 326,305 Z" fill="#0284c7" stroke="#1c1917" stroke-width="4.5"/>
                <polygon points="258,238 286,238 272,278" fill="#ffffff" stroke="#1c1917" stroke-width="3.5"/>
                <ellipse cx="270" cy="182" rx="34" ry="44" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M240,164 Q244,136 270,136 Q296,136 300,164 Q284,150 270,150 Q256,150 240,164 Z" fill="#1c1917"/>
                ${eyesSimple(270, 178, 12)}
                <path d="M254,202 Q270,192 286,202" fill="none" stroke="#1c1917" stroke-width="5.5" stroke-linecap="round"/>
                <!-- 弟弟比剪刀 -->
                ${handScissors(302, 250, 0.78, false)}
            </g>`;

        case 'copernicus':
            return `<g>
                <!-- 右上金色太陽儀（日心說） -->
                <g transform="translate(298,155)">
                    <circle cx="0" cy="0" r="34" fill="#ffffff" stroke="#1c1917" stroke-width="4"/>
                    <circle cx="0" cy="0" r="24" fill="none" stroke="#eab308" stroke-width="3.5"/>
                    <circle cx="0" cy="0" r="14" fill="none" stroke="#eab308" stroke-width="3"/>
                    <circle cx="0" cy="0" r="6" fill="#eab308"/>
                    <line x1="-30" y1="0" x2="30" y2="0" stroke="#1c1917" stroke-width="2"/>
                    <line x1="0" y1="-30" x2="0" y2="30" stroke="#1c1917" stroke-width="2"/>
                </g>
                <!-- 藍色長袍 -->
                <path d="M130,305 Q150,232 216,232 Q278,232 296,305 Z" fill="#0284c7" stroke="#1c1917" stroke-width="5"/>
                <!-- 經典尖頂黑髮披肩（封面左側角色！） -->
                <path d="M214,102 L152,225 L182,256 L216,232 L250,256 L278,225 Z" fill="#1c1917" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                <!-- 臉部 -->
                <path d="M188,166 L214,132 L242,166 L236,214 L214,232 L192,214 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
                ${eyesSimple(214, 178, 13, 'almond')}
                <path d="M214,182 L211,198 L218,198" fill="none" stroke="#1c1917" stroke-width="3"/>
                <line x1="206" y1="210" x2="222" y2="210" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
                ${handScissors(282, 232, 0.85, false)}
            </g>`;

        case 'galileo':
            return `<g>
                <!-- 藍金文藝復興服 -->
                <path d="M132,305 Q148,232 220,232 Q292,232 308,305 Z" fill="#0369a1" stroke="#1c1917" stroke-width="5"/>
                <path d="M180,234 L220,295 L260,234" fill="#fef08a" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 金棕頭髮與大鬍鬚 -->
                <path d="M174,158 Q174,104 224,104 Q274,104 274,158 L268,218 Q224,254 180,218 Z" fill="#d9a441" stroke="#1c1917" stroke-width="5"/>
                <path d="M186,144 Q224,128 258,146 L252,194 Q224,208 190,192 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M186,184 Q224,196 258,184 L244,236 Q224,250 202,236 Z" fill="#d9a441" stroke="#1c1917" stroke-width="4.5"/>
                ${eyesSimple(224, 162, 15)}
                <path d="M212,194 Q224,200 236,194" fill="none" stroke="#1c1917" stroke-width="3.5"/>
                <!-- 左側剪刀 -->
                ${handScissors(142, 224, 0.92, true)}
            </g>`;

        case 'darwin':
            return `<g>
                <!-- 藍色大衣 -->
                <path d="M130,305 Q148,232 220,232 Q292,232 310,305 Z" fill="#0284c7" stroke="#1c1917" stroke-width="5"/>
                <!-- 兩側白髮 -->
                <path d="M164,162 Q144,180 164,204 Z" fill="#e7e5e4" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M276,162 Q296,180 276,204 Z" fill="#e7e5e4" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 大圓光頭 -->
                <ellipse cx="220" cy="158" rx="48" ry="52" fill="#ffffff" stroke="#1c1917" stroke-width="5"/>
                <!-- 濃眉 -->
                <path d="M186,154 Q202,146 214,156 M226,156 Q238,146 254,154" fill="none" stroke="#1c1917" stroke-width="5.5" stroke-linecap="round"/>
                ${eyesSimple(220, 168, 16)}
                <!-- 超長濃密白鬍鬚 -->
                <path d="M174,182 Q220,192 266,182 Q272,258 220,278 Q168,258 174,182 Z" fill="#f5f5f4" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M196,204 L196,260 M220,206 L220,268 M244,204 L244,260" stroke="#a8a29e" stroke-width="3.5"/>
                ${handScissors(142, 244, 0.86, true)}
            </g>`;

        // ==================== 紅色（武力） ====================
        case 'charlemagne':
            return `<g>
                <!-- 帝王紅白袍 -->
                <path d="M130,305 Q148,232 220,232 Q292,232 310,305 Z" fill="#dc2626" stroke="#1c1917" stroke-width="5"/>
                <path d="M182,232 L258,232 L248,305 L192,305 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 捲髮與鬍鬚 -->
                <path d="M168,162 Q154,195 174,226 L266,226 Q286,195 272,162 Z" fill="#d6d3d1" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 臉部 -->
                <path d="M182,144 L258,144 L256,208 Q220,232 184,208 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                ${eyesSimple(220, 168, 16, 'almond')}
                <path d="M196,196 Q220,188 244,196" fill="none" stroke="#78716c" stroke-width="6" stroke-linecap="round"/>
                <!-- 華麗金紅王冠 -->
                <path d="M174,144 L168,108 L196,120 L220,98 L244,120 L272,108 L266,144 Z" fill="#eab308" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
                <rect x="176" y="132" width="88" height="12" fill="#dc2626" stroke="#1c1917" stroke-width="3.5"/>
                <!-- 右拳石頭 -->
                ${handRock(146, 206, 0.95, true)}
            </g>`;

        case 'qin_shi_huang':
            return `<g>
                <!-- 紅黃龍袍 -->
                <path d="M130,305 Q148,232 220,232 Q292,232 310,305 Z" fill="#dc2626" stroke="#1c1917" stroke-width="5"/>
                <path d="M178,236 L252,305 M262,236 L216,274" stroke="#eab308" stroke-width="7"/>
                <!-- 臉部 -->
                <path d="M182,146 L258,146 L254,210 Q220,232 186,210 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 威嚴黑長鬍 -->
                <path d="M190,192 Q220,182 250,192 L240,248 L220,256 L200,248 Z" fill="#1c1917"/>
                ${eyesSimple(220, 170, 16, 'almond')}
                <!-- 平天冠與金色冕旒珠串 -->
                <rect x="150" y="102" width="140" height="16" rx="4" fill="#1c1917" stroke="#eab308" stroke-width="3.5"/>
                <rect x="184" y="118" width="72" height="28" fill="#1c1917" stroke="#eab308" stroke-width="3.5"/>
                <g stroke="#eab308" stroke-width="3">
                    <line x1="164" y1="118" x2="164" y2="152"/><circle cx="164" cy="155" r="4" fill="#eab308"/>
                    <line x1="184" y1="118" x2="184" y2="148"/><circle cx="184" cy="151" r="4" fill="#eab308"/>
                    <line x1="256" y1="118" x2="256" y2="148"/><circle cx="256" cy="151" r="4" fill="#eab308"/>
                    <line x1="276" y1="118" x2="276" y2="152"/><circle cx="276" cy="155" r="4" fill="#eab308"/>
                </g>
                ${handRock(146, 212, 0.9, true)}
            </g>`;

        case 'constantine':
            return `<g>
                <!-- 羅馬白紅軍袍 -->
                <path d="M132,305 Q148,232 220,232 Q292,232 308,305 Z" fill="#ffffff" stroke="#1c1917" stroke-width="5"/>
                <path d="M168,236 L262,305 L292,305 L198,232 Z" fill="#dc2626" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 剛毅方臉與羅馬平頭 -->
                <rect x="180" y="122" width="80" height="96" rx="22" fill="#ffffff" stroke="#1c1917" stroke-width="5"/>
                <path d="M180,152 L180,132 Q180,118 220,118 Q260,118 260,132 L260,152 Q242,140 220,140 Q198,140 180,152 Z" fill="#1c1917"/>
                <path d="M196,158 L214,160 M244,158 L226,160" stroke="#1c1917" stroke-width="4.5"/>
                ${eyesSimple(220, 170, 16)}
                <line x1="206" y1="198" x2="234" y2="198" stroke="#1c1917" stroke-width="4" stroke-linecap="round"/>
                ${handRock(144, 216, 0.95, true)}
            </g>`;

        case 'ashoka':
            return `<g>
                <!-- 印度紅金帝王服 -->
                <path d="M130,305 Q148,232 220,232 Q292,232 310,305 Z" fill="#dc2626" stroke="#1c1917" stroke-width="5"/>
                <path d="M180,236 Q220,276 260,236" fill="none" stroke="#eab308" stroke-width="8"/>
                <!-- 厚重黑色長髮 -->
                <path d="M162,226 L162,144 Q162,102 220,102 Q278,102 278,144 L278,226 Z" fill="#1c1917" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 臉部 -->
                <path d="M184,150 Q220,136 256,150 L254,210 Q220,232 186,210 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 眉間印記 -->
                <circle cx="220" cy="158" r="4.5" fill="#dc2626"/>
                ${eyesSimple(220, 176, 16, 'almond')}
                <path d="M208,202 Q220,208 232,202" fill="none" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
                ${handRock(294, 224, 0.9, false)}
            </g>`;

        case 'columbus':
            return `<g>
                <!-- 封面右側角色：金紅斜襟外套 -->
                <path d="M138,305 L162,216 L266,226 L296,305 Z" fill="#292524" stroke="#1c1917" stroke-width="5"/>
                <path d="M158,218 L244,284 L218,305 L146,256 Z" fill="#e7d27c" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 黑色大雙角帽與紅羽飾 -->
                <path d="M140,148 Q208,96 278,136 L264,176 L158,176 Z" fill="#1c1917" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M174,176 Q156,204 182,216 Q196,202 192,178 Z" fill="#dc2626" stroke="#1c1917" stroke-width="4"/>
                <!-- 側臉 -->
                <path d="M192,148 Q242,138 258,174 L250,218 Q216,228 190,206 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <circle cx="236" cy="172" r="5" fill="#1c1917"/>
                <path d="M216,202 Q230,196 242,202" fill="none" stroke="#1c1917" stroke-width="4" stroke-linecap="round"/>
                <!-- 右手高舉石頭 -->
                ${handRock(298, 198, 0.92, false)}
            </g>`;

        case 'genghis_khan':
            return `<g>
                <!-- 右側黑色戰馬 -->
                <path d="M254,305 L268,205 Q292,188 320,218 L312,248 L286,256 L298,305 Z" fill="#44403c" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                <circle cx="294" cy="222" r="4" fill="#ffffff"/>
                <!-- 蒙古戰袍 -->
                <path d="M126,305 Q142,232 204,232 Q256,232 270,305 Z" fill="#dc2626" stroke="#1c1917" stroke-width="5"/>
                <!-- 尖頂金邊蒙古盔帽 -->
                <path d="M164,172 L204,100 L244,172 Z" fill="#eab308" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
                <!-- 臉部與細長八字鬍 -->
                <ellipse cx="204" cy="186" rx="34" ry="38" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                ${eyesSimple(204, 180, 12)}
                <path d="M174,206 Q204,192 234,206" fill="none" stroke="#1c1917" stroke-width="5" stroke-linecap="round"/>
                <!-- 雙拳石頭（象徵左右手猜拳！） -->
                ${handRock(148, 250, 0.78, true)}
                ${handRock(248, 250, 0.78, false)}
            </g>`;

        case 'napoleon':
            return `<g>
                <!-- 紅白法軍制服 -->
                <path d="M140,305 Q156,232 224,232 Q290,232 306,305 Z" fill="#1c1917" stroke="#1c1917" stroke-width="5"/>
                <path d="M196,232 L252,232 L242,305 L206,305 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4"/>
                <path d="M168,236 L202,262 L192,305 L146,305 Z" fill="#dc2626" stroke="#1c1917" stroke-width="4"/>
                <!-- 臉部 -->
                <path d="M190,164 L256,164 L252,216 Q222,234 192,216 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                ${eyesSimple(222, 184, 14)}
                <line x1="210" y1="208" x2="234" y2="208" stroke="#1c1917" stroke-width="4"/>
                <!-- 招牌橫戴大雙角帽 -->
                <path d="M132,168 Q174,104 224,104 Q274,104 316,168 Q272,156 224,156 Q176,156 132,168 Z" fill="#1c1917" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
                <circle cx="224" cy="136" r="11" fill="#eab308" stroke="#dc2626" stroke-width="4"/>
                <!-- 左側手勢 -->
                ${handPaper(136, 204, 0.85, true)}
            </g>`;

        case 'alexander':
            return `<g>
                <!-- 左側黑馬衝鋒 -->
                <path d="M118,225 Q148,162 198,176 L192,256 L128,256 Z" fill="#292524" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                <circle cx="156" cy="202" r="4.5" fill="#ffffff"/>
                <!-- 亞歷山大金紅鎧甲 -->
                <path d="M186,305 L202,216 L274,216 L296,305 Z" fill="#eab308" stroke="#1c1917" stroke-width="5"/>
                <path d="M214,224 L268,266 L292,246 L246,204 Z" fill="#dc2626" stroke="#1c1917" stroke-width="4"/>
                <!-- 金髮與側臉 -->
                <path d="M206,156 Q210,118 244,120 Q274,124 270,164 L260,204 Q230,214 206,196 Z" fill="#eab308" stroke="#1c1917" stroke-width="4.5"/>
                <path d="M214,148 Q242,140 262,158 L254,198 Q230,208 212,190 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <circle cx="242" cy="168" r="4.5" fill="#1c1917"/>
                <!-- 高舉右拳 -->
                ${handRock(308, 198, 0.85, false)}
            </g>`;

        case 'caesar':
            return `<g>
                <!-- 羅馬白紅托加長袍 -->
                <path d="M132,305 Q148,232 220,232 Q292,232 308,305 Z" fill="#ffffff" stroke="#1c1917" stroke-width="5"/>
                <path d="M158,242 L258,305 L290,305 L192,232 Z" fill="#dc2626" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 金棕色短捲髮 -->
                <path d="M174,158 Q174,108 220,108 Q266,108 266,158 L256,204 Q220,224 184,204 Z" fill="#d9a441" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 臉部 -->
                <path d="M184,150 Q220,136 256,150 L252,206 Q220,226 188,206 Z" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 金色桂冠 -->
                <path d="M174,142 Q220,126 266,142" fill="none" stroke="#eab308" stroke-width="9" stroke-linecap="round"/>
                <path d="M174,142 Q220,126 266,142" fill="none" stroke="#1c1917" stroke-width="2.5" stroke-dasharray="6,6"/>
                ${eyesSimple(220, 170, 15, 'almond')}
                <path d="M210,198 Q220,204 230,198" fill="none" stroke="#1c1917" stroke-width="3.5"/>
                ${handRock(294, 212, 0.9, false)}
            </g>`;

        case 'augustus':
            return `<g>
                <!-- 紅金羅馬鎧甲 -->
                <path d="M132,305 Q148,232 220,232 Q292,232 308,305 Z" fill="#dc2626" stroke="#1c1917" stroke-width="5"/>
                <path d="M174,234 L266,234 L256,294 L184,294 Z" fill="#eab308" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 臉與黑短髮 -->
                <ellipse cx="220" cy="172" rx="42" ry="48" fill="#ffffff" stroke="#1c1917" stroke-width="5"/>
                <path d="M178,162 Q180,118 220,118 Q260,118 262,162 Q242,142 220,146 Q198,142 178,162 Z" fill="#1c1917"/>
                ${eyesSimple(220, 174, 15)}
                <line x1="208" y1="200" x2="232" y2="200" stroke="#1c1917" stroke-width="4" stroke-linecap="round"/>
                ${handRock(296, 224, 0.9, false)}
            </g>`;

        // ==================== 無色（人民） ====================
        case 'people':
        default:
            return `<g>
                <!-- 簡單黑白幾何上衣 -->
                <path d="M150,305 L186,226 L254,226 L290,305 Z" fill="#1c1917" stroke="#1c1917" stroke-width="5"/>
                <polygon points="186,226 254,226 220,278" fill="#ffffff" stroke="#1c1917" stroke-width="4.5"/>
                <!-- 頭與純樸金頭巾帽 -->
                <path d="M172,158 L220,114 L268,158 Z" fill="#1c1917"/>
                <path d="M180,164 L260,164 L244,224 L220,242 L196,224 Z" fill="#ffffff" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                <polygon points="172,144 268,144 260,174 180,174" fill="#facc15" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
                ${eyesSimple(220, 192, 16, 'almond')}
                <path d="M214,214 Q220,218 226,214" fill="none" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
            </g>`;
    }
}

/**
 * 六大洲精細向量地圖輪廓（用於領土卡正反面）
 * 基準範圍：中心 (220, 225)，寬高約 200 x 190
 */
export function getContinentMapSVG(continentId, fillColor) {
    switch (continentId) {
        case 'africa':
            return `<path d="M174,148 L228,142 L264,162 L278,196 L262,226 L244,284 L222,304 L204,288 L194,236 L160,214 L152,178 Z"
                          fill="${fillColor}" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                    <path d="M262,262 Q272,254 274,272 Q266,284 260,274 Z" fill="${fillColor}" stroke="#1c1917" stroke-width="4"/>`;
        case 'asia':
            return `<path d="M138,166 L186,144 L262,142 L302,166 L296,204 L268,236 L246,274 L228,266 L216,238 L190,264 L172,232 L144,218 Z"
                          fill="${fillColor}" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                    <path d="M286,240 Q300,248 292,266 Q278,264 282,250 Z" fill="${fillColor}" stroke="#1c1917" stroke-width="4"/>`;
        case 'europe':
            return `<path d="M160,184 L192,146 L246,144 L286,162 L288,214 L252,236 L236,262 L212,246 L184,262 L156,246 L168,214 Z"
                          fill="${fillColor}" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                    <path d="M144,196 Q156,188 158,210 Q146,216 142,204 Z" fill="${fillColor}" stroke="#1c1917" stroke-width="4"/>`;
        case 'north_america':
            return `<path d="M134,162 L198,140 L282,148 L272,194 L244,228 L226,268 L244,286 L230,296 L202,266 L176,226 L146,196 Z"
                          fill="${fillColor}" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>`;
        case 'south_america':
            return `<path d="M188,144 L236,154 L276,194 L256,242 L222,298 L202,294 L196,238 L174,196 Z"
                          fill="${fillColor}" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>`;
        case 'oceania':
        default:
            return `<path d="M158,202 L206,178 L254,190 L264,238 L236,268 L184,264 L154,238 Z"
                          fill="${fillColor}" stroke="#1c1917" stroke-width="5" stroke-linejoin="round"/>
                    <path d="M274,256 Q292,248 294,274 Q276,286 270,270 Z" fill="${fillColor}" stroke="#1c1917" stroke-width="4"/>
                    <path d="M212,150 Q242,146 254,164 Q230,170 212,162 Z" fill="${fillColor}" stroke="#1c1917" stroke-width="4"/>`;
    }
}
