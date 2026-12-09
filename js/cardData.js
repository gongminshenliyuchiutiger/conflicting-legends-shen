/**
 * 《偉人の猜拳戰略》Conflicting Legends — 完整卡牌與領土資料定義
 * 嚴格依照原版桌遊《偉人の猜拳戰略》牌卡與規則書設定
 */

// 顏色與屬性常數
export const CARD_COLORS = {
    GREEN: 'green',   // 文化 / 布
    BLUE: 'blue',     // 科技 / 剪刀
    RED: 'red',       // 武力 / 石頭
    NEUTRAL: 'neutral' // 人民（無色，結算三選一）
};

// 技能類型常數
export const SKILL_TYPES = {
    SKILL: 'skill',   // 技：打出當下執行
    HEAVEN: 'heaven', // 天：被其他牌的效果棄掉時執行
    WAR: 'war',       // 戰：向一位對手發起戰爭
    NONE: 'none'      // 人民：無技能
};

// 六大洲定義
export const CONTINENTS = {
    ASIA: { id: 'asia', name: '亞洲', en: 'Asia', color: '#8d5b3e', accent: '#c98a5b' },
    EUROPE: { id: 'europe', name: '歐洲', en: 'Europe', color: '#7a528a', accent: '#b482c7' },
    AFRICA: { id: 'africa', name: '非洲', en: 'Africa', color: '#e5b82e', accent: '#f5d461' },
    NORTH_AMERICA: { id: 'north_america', name: '北美洲', en: 'North America', color: '#3b8c9c', accent: '#62b8c9' },
    SOUTH_AMERICA: { id: 'south_america', name: '南美洲', en: 'South America', color: '#4c9956', accent: '#7bc484' },
    OCEANIA: { id: 'oceania', name: '大洋洲', en: 'Oceania', color: '#d46b42', accent: '#ed9572' }
};

/**
 * 全部人物卡原型定義（共 29 種獨特牌卡，依原牌卡份數組成完整牌庫 38 張）
 * descriptionTokens 支援圖示佔位符：{culture}、{tech}、{military}
 */
export const CHARACTER_DEFINITIONS = [
    // ==================== 綠色（文化 / 布）共 12 張 ====================
    {
        id: 'plato',
        name: '柏拉圖',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.SKILL,
        years: 'B.C. 427—347',
        count: 2,
        optional: true,
        description: '你可以支付 {culture}{culture}，然後將你面前的一張領土翻面。'
    },
    {
        id: 'shakespeare',
        name: '莎士比亞',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1564—1616',
        count: 1,
        optional: false,
        description: '所有玩家檢查各自的面前，每有一張【人民】在他面前，他便獲得 {culture}。'
    },
    {
        id: 'laozi',
        name: '老子',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.HEAVEN,
        years: 'B.C. ???—???',
        count: 1,
        optional: false,
        description: '當【老子】因為其他牌的效果從你的手上或面前被棄掉時，你獲得 {culture}，然後你可以從手上或面前棄掉任意數量的人物，並獲得等量的 {culture}。'
    },
    {
        id: 'buddha',
        name: '釋迦牟尼',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.HEAVEN,
        years: 'B.C. 563—483',
        count: 1,
        optional: false,
        description: '當【釋迦牟尼】因為其他牌的效果，從你的手上或面前被棄掉時，將棄牌堆洗回牌堆，然後你抽一張牌。'
    },
    {
        id: 'jesus',
        name: '耶穌',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.HEAVEN,
        years: 'B.C. ???—A.D.33',
        count: 1,
        optional: false,
        description: '當【耶穌】因為其他牌的效果，從你的手上或面前被棄掉時，你從一位對手的面前選一張人物拿到手上。'
    },
    {
        id: 'picasso',
        name: '畢卡索',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1881—1973',
        count: 2,
        optional: true,
        description: '你可以從手上棄掉一張紅色人物，然後獲得 {culture}{culture}。'
    },
    {
        id: 'moses',
        name: '摩西',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.SKILL,
        years: 'B.C. 1391—1271',
        count: 1,
        optional: false,
        description: '公開領土牌堆頂第二與第三張牌，如果有亞洲，將其中一張亞洲移到你的面前，其餘放回牌堆最下面。'
    },
    {
        id: 'confucius',
        name: '孔子',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.SKILL,
        years: 'B.C. 551—479',
        count: 1,
        optional: false,
        description: '將一個 {culture} 換成 {military}。接著你可以從手上棄掉一張人物，然後從棄牌堆中選擇另一張同色的人物拿到手上。'
    },
    {
        id: 'beethoven',
        name: '貝多芬',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1770—1827',
        count: 1,
        optional: false,
        description: '棄牌堆中有紅色人物的話，你便獲得 {culture}。'
    },
    {
        id: 'socrates',
        name: '蘇格拉底',
        color: CARD_COLORS.GREEN,
        type: SKILL_TYPES.SKILL,
        years: 'B.C. 469—399',
        count: 1,
        optional: true,
        description: '你可以從手上棄掉一張人物(包含【人民】)，然後從棄牌堆中選擇另一張人物拿到手上。'
    },

    // ==================== 藍色（科技 / 剪刀）共 10 張 ====================
    {
        id: 'einstein',
        name: '愛因斯坦',
        color: CARD_COLORS.BLUE,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1879—1955',
        count: 1,
        optional: true,
        description: '你可以支付 {tech}{tech}，然後將領土牌堆頂牌移到你的面前。'
    },
    {
        id: 'newton',
        name: '牛頓',
        color: CARD_COLORS.BLUE,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1643—1727',
        count: 1,
        optional: true,
        description: '你可以從你面前棄掉另一張藍色人物，然後獲得 {tech}{tech}。'
    },
    {
        id: 'aristotle',
        name: '亞里斯多德',
        color: CARD_COLORS.BLUE,
        type: SKILL_TYPES.SKILL,
        years: 'B.C. 384—322',
        count: 1,
        optional: false,
        description: '將一個 {culture} 換成 {tech}。然後場上如果有【柏拉圖】，則你獲得 {tech} 並且棄掉【柏拉圖】。'
    },
    {
        id: 'cailun',
        name: '蔡倫',
        color: CARD_COLORS.BLUE,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 50—121',
        count: 1,
        optional: false,
        description: '所有玩家從各自的右手邊玩家面前，選一張【蔡倫】以外的人物拿到自己手上。'
    },
    {
        id: 'wright_bro_elder',
        name: '萊特『兄』弟',
        color: CARD_COLORS.BLUE,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1867—1912',
        count: 2,
        optional: false,
        description: '將一個 {tech} 換成 {military}。然後場上如果有【萊特兄『弟』】，則將【萊特兄『弟』】移到你面前。'
    },
    {
        id: 'wright_bro_younger',
        name: '萊特兄『弟』',
        color: CARD_COLORS.BLUE,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1871—1948',
        count: 1,
        optional: false,
        description: '打在一位對手面前，然後從他面前選擇另一張人物拿到你的手上。'
    },
    {
        id: 'copernicus',
        name: '哥白尼',
        color: CARD_COLORS.BLUE,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1473—1543',
        count: 1,
        optional: false,
        description: '所有玩家同時傳一張手牌給右手邊的玩家。'
    },
    {
        id: 'galileo',
        name: '伽利略',
        color: CARD_COLORS.BLUE,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1564—1642',
        count: 1,
        optional: false,
        description: '指定一個顏色，然後隨機看一位對手的2張手牌，將其中與指定顏色同色的牌拿到你的手上。'
    },
    {
        id: 'darwin',
        name: '達爾文',
        color: CARD_COLORS.BLUE,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1809—1882',
        count: 1,
        optional: false,
        description: '所有玩家不使用人物同時一起猜拳一次，勝負中輸給你的玩家必須從面前棄掉一張人物，平手和贏你的玩家則不需要。'
    },

    // ==================== 紅色（武力 / 石頭）共 10 張 ====================
    {
        id: 'charlemagne',
        name: '查理曼',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.WAR,
        years: 'A.D. 274—337',
        count: 1,
        optional: false,
        description: '向一位對手發起戰爭。\n本次戰爭中，如果你猜輸的話可以要求改成「3戰2勝」。'
    },
    {
        id: 'qin_shi_huang',
        name: '秦始皇',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.WAR,
        years: 'B.C. 260—210',
        count: 1,
        optional: false,
        description: '向一位對手發起戰爭。\n本次戰爭中，每當你出石頭，你選擇棄掉對方面前一張綠色或藍色人物。'
    },
    {
        id: 'constantine',
        name: '君士坦丁',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.WAR,
        years: 'A.D. 274—337',
        count: 1,
        optional: false,
        description: '向一位對手發起戰爭。\n本次戰爭中，每當對方出剪刀時，你從他面前選擇一張人物移到你面前。'
    },
    {
        id: 'ashoka',
        name: '阿育王',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.WAR,
        years: 'B.C. 304—232',
        count: 1,
        optional: false,
        description: '向一位對手發起戰爭。\n本次戰爭中，每當猜拳平手，你棄掉對方面前一張人物。'
    },
    {
        id: 'columbus',
        name: '哥倫布',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1451—1506',
        count: 1,
        optional: false,
        description: '公開領土牌堆頂第二與第三張牌，如果有北美洲，將其中一張北美洲移到你的面前，其餘放回牌堆最下面。'
    },
    {
        id: 'genghis_khan',
        name: '成吉思汗',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.WAR,
        years: 'A.D. 1162—1227',
        count: 1,
        optional: false,
        description: '向一位對手發起戰爭。\n本次戰爭中，每次猜拳雙方一齊出左右手，右手與對方左手比、左手與對方右手比，出完拳後你選其中一邊判定勝負。'
    },
    {
        id: 'napoleon',
        name: '拿破崙',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.SKILL,
        years: 'A.D. 1769—1821',
        count: 1,
        optional: false,
        description: '所有玩家檢查各自的面前，每有一張【人民】在他面前，他便獲得 {military}。'
    },
    {
        id: 'alexander',
        name: '亞歷山大',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.WAR,
        years: 'B.C. 356—323',
        count: 1,
        optional: false,
        description: '向一位對手發起戰爭。\n本次戰爭中，如果對方面前有歐洲、亞洲或非洲，則猜拳平手時算你贏。'
    },
    {
        id: 'caesar',
        name: '凱撒',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.WAR,
        years: 'B.C. 100—44',
        count: 1,
        optional: false,
        description: '向一位對手發起戰爭。\n本次戰爭中，每次猜拳前預告自己要出的拳，如果你出的拳與預告相同，則你獲得 {military}。'
    },
    {
        id: 'augustus',
        name: '奧古斯都',
        color: CARD_COLORS.RED,
        type: SKILL_TYPES.SKILL,
        years: 'B.C. 63—A.D. 14',
        count: 1,
        optional: false,
        description: '棄掉場上一張人物。然後場上如果有【凱撒】，則你獲得 {military} 並且棄掉【凱撒】。'
    },

    // ==================== 無色（人民）共 6 張 ====================
    {
        id: 'people',
        name: '人民',
        color: CARD_COLORS.NEUTRAL,
        type: SKILL_TYPES.NONE,
        years: '',
        count: 6,
        optional: false,
        description: '結算階段時，從三個中選一個'
    }
];

/**
 * 領土卡定義（共 18 張，六大洲各 3 張）
 * 依照規則書出現的數值與平衡設計：
 * blackStars: 白色面（荒涼面）的黑色扣分星星數
 * yellowStars: 黃色面（繁榮面）的黃色榮耀星星數
 * militaryCost: 擴張所需武力點數
 * buildCost: 建設所需文化或科技點數（不可混用）
 */
export const TERRITORY_DEFINITIONS = [
    // 亞洲 x3
    { id: 'asia_1', continent: 'asia', blackStars: 2, yellowStars: 4, militaryCost: 3, buildCost: 4 },
    { id: 'asia_2', continent: 'asia', blackStars: 1, yellowStars: 3, militaryCost: 2, buildCost: 3 },
    { id: 'asia_3', continent: 'asia', blackStars: 2, yellowStars: 4, militaryCost: 2, buildCost: 4 },
    // 歐洲 x3
    { id: 'europe_1', continent: 'europe', blackStars: 2, yellowStars: 4, militaryCost: 3, buildCost: 4 },
    { id: 'europe_2', continent: 'europe', blackStars: 1, yellowStars: 3, militaryCost: 2, buildCost: 3 },
    { id: 'europe_3', continent: 'europe', blackStars: 1, yellowStars: 4, militaryCost: 3, buildCost: 4 },
    // 非洲 x3
    { id: 'africa_1', continent: 'africa', blackStars: 1, yellowStars: 3, militaryCost: 2, buildCost: 4 },
    { id: 'africa_2', continent: 'africa', blackStars: 1, yellowStars: 3, militaryCost: 2, buildCost: 3 },
    { id: 'africa_3', continent: 'africa', blackStars: 2, yellowStars: 4, militaryCost: 2, buildCost: 4 },
    // 北美洲 x3
    { id: 'na_1', continent: 'north_america', blackStars: 2, yellowStars: 3, militaryCost: 2, buildCost: 3 },
    { id: 'na_2', continent: 'north_america', blackStars: 1, yellowStars: 3, militaryCost: 2, buildCost: 3 },
    { id: 'na_3', continent: 'north_america', blackStars: 2, yellowStars: 4, militaryCost: 3, buildCost: 4 },
    // 南美洲 x3
    { id: 'sa_1', continent: 'south_america', blackStars: 1, yellowStars: 2, militaryCost: 2, buildCost: 2 },
    { id: 'sa_2', continent: 'south_america', blackStars: 1, yellowStars: 3, militaryCost: 2, buildCost: 3 },
    { id: 'sa_3', continent: 'south_america', blackStars: 2, yellowStars: 4, militaryCost: 3, buildCost: 4 },
    // 大洋洲 x3
    { id: 'oc_1', continent: 'oceania', blackStars: 1, yellowStars: 2, militaryCost: 2, buildCost: 2 },
    { id: 'oc_2', continent: 'oceania', blackStars: 1, yellowStars: 3, militaryCost: 2, buildCost: 3 },
    { id: 'oc_3', continent: 'oceania', blackStars: 1, yellowStars: 3, militaryCost: 2, buildCost: 4 }
];

/**
 * 展開完整的人物牌庫（38 張獨立實體）
 */
export function createCharacterDeck() {
    const deck = [];
    let uid = 1;
    for (const def of CHARACTER_DEFINITIONS) {
        for (let i = 0; i < def.count; i++) {
            deck.push({
                uid: `char_${uid++}_${def.id}`,
                ...def
            });
        }
    }
    return deck;
}

/**
 * 展開完整的領土牌庫（18 張獨立實體）
 */
export function createTerritoryDeck() {
    return TERRITORY_DEFINITIONS.map((def, idx) => ({
        uid: `terr_${idx + 1}_${def.id}`,
        ...def,
        continentInfo: CONTINENTS[def.continent.toUpperCase()],
        isProsperous: false // false = 白色荒涼面，true = 黃色繁榮面
    }));
}
