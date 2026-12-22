// Unified 4-Language Localization Module for 《错位碑廊》 (Illusion Match)
// Supports: Simplified Chinese (zh), English (en), Japanese (ja), Korean (ko)
// Shared across WebGL 3D, HTML5 Canvas 2D, and WeChat Mini Game editions!

const LANG_STORAGE_KEY = 'illusion_match_lang_v1';

export const LANGUAGES = [
  { code: 'zh', label: '中文', fullName: '简体中文', short: '中', htmlLang: 'zh-CN' },
  { code: 'en', label: 'EN', fullName: 'English', short: 'EN', htmlLang: 'en' },
  { code: 'ja', label: '日本語', fullName: '日本語', short: '日', htmlLang: 'ja' },
  { code: 'ko', label: '한국어', fullName: '한국어', short: '한', htmlLang: 'ko' }
];

const SUPPORTED = new Set(LANGUAGES.map((l) => l.code));

// --- 10 Chapter Titles & Tab Labels ---
export const CHAPTER_META = [
  { range: [0, 10],  zh: ['一', '第一章 · 初入碑廊'], en: ['Ch.1', 'Ch.1 · Dawn Corridor'],    ja: ['1章', '第1章・初めの碑廊'],  ko: ['1장', '제1장 · 여명의 비랑'] },
  { range: [10, 20], zh: ['二', '第二章 · 镜穹云殿'], en: ['Ch.2', 'Ch.2 · Mirror Cloud'],     ja: ['2章', '第2章・鏡穹の雲殿'],  ko: ['2장', '제2장 · 거울 구름전'] },
  { range: [20, 30], zh: ['三', '第三章 · 倒悬星海'], en: ['Ch.3', 'Ch.3 · Astral Portals'],   ja: ['3章', '第3章・星海の門'],    ko: ['3장', '제3장 · 성해의 관문'] },
  { range: [30, 40], zh: ['四', '第四章 · 镜像沙海'], en: ['Ch.4', 'Ch.4 · Mirage Inversion'], ja: ['4章', '第4章・鏡像の砂海'],  ko: ['4장', '제4장 · 거울 사막'] },
  { range: [40, 50], zh: ['五', '第五章 · 永恒圣穹'], en: ['Ch.5', 'Ch.5 · Eternal Vault'],    ja: ['5章', '第5章・永遠の聖穹'],  ko: ['5장', '제5장 · 영원의 성궁'] },
  { range: [50, 60], zh: ['六', '第六章 · 绯樱浮庭'], en: ['Ch.6', 'Ch.6 · Sakura Terraces'],  ja: ['6章', '第6章・緋桜の浮庭'],  ko: ['6장', '제6장 · 벚꽃 부유정원'] },
  { range: [60, 70], zh: ['七', '第七章 · 深渊琉璃'], en: ['Ch.7', 'Ch.7 · Azure Abyss'],      ja: ['7章', '第7章・深淵の瑠璃'],  ko: ['7장', '제7장 · 심연의 유리전'] },
  { range: [70, 80], zh: ['八', '第八章 · 黄金日晷'], en: ['Ch.8', 'Ch.8 · Golden Sundial'],   ja: ['8章', '第8章・黄金の日時計'], ko: ['8장', '제8장 · 황금 해시계'] },
  { range: [80, 90], zh: ['九', '第九章 · 极夜星辰'], en: ['Ch.9', 'Ch.9 · Polar Aurora'],     ja: ['9章', '第9章・極夜の星辰'],  ko: ['9장', '제9장 · 극야의 성신'] },
  { range: [90, 100], zh: ['十', '第十章 · 苍穹神殿'], en: ['Ch.10', 'Ch.10 · Celestial Crown'], ja: ['10章', '第10章・蒼穹の神殿'], ko: ['10장', '제10장 · 창궁의 신전'] }
];

// --- All 100 Handcrafted Stage Titles (en, ja, ko; zh comes directly from level config) ---
const STAGE_TITLES = {
  1:   { en: 'First Illusion',     ja: '初めの錯視',     ko: '첫 번째 착시' },
  2:   { en: 'Rising Pillar',      ja: '昇空の碑柱',     ko: '솟아오르는 비주' },
  3:   { en: 'Stacked Cloister',   ja: '重石の回廊',     ko: '적층 석회랑' },
  4:   { en: 'Revolving Spire',    ja: '回旋の尖塔',     ko: '회전 첨탑' },
  5:   { en: 'Penrose Bend',       ja: 'ペンローズ折廊', ko: '펜로즈 꺾임회랑' },
  6:   { en: 'Stellar Resonance',  ja: '星辰の共鳴',     ko: '성신 공명' },
  7:   { en: 'Crow Tower',         ja: '鴉棲の重塔',     ko: '까마귀 첨탑' },
  8:   { en: 'Twin Balance',       ja: '天秤の双柱',     ko: '천칭 쌍기둥' },
  9:   { en: 'Mirrored Bridges',   ja: '鏡影の回廊',     ko: '거울 쌍교' },
  10:  { en: 'Escher Pantheon',    ja: 'エッシャー万象殿', ko: '에셔 만상전' },
  11:  { en: 'Aurora Dawn',        ja: '極光の初霽',     ko: '여명의 오로라' },
  12:  { en: 'Crossed Bridges',    ja: '縦横の浮橋',     ko: '교차 부교' },
  13:  { en: 'Frost Lift',         ja: '氷淵の昇降',     ko: '빙연의 승강' },
  14:  { en: 'Twin Gear Spires',   ja: '双輪の星塔',     ko: '쌍륜 별탑' },
  15:  { en: 'Crimson Labyrinth',  ja: '緋紅の迷廊',     ko: '진홍 미궁' },
  16:  { en: 'Polar Resonance',    ja: '極光の共鳴',     ko: '오로라 공명' },
  17:  { en: 'Chasm Stairs',       ja: '懸淵の双梯',     ko: '절벽 쌍계단' },
  18:  { en: 'Clockwork Sanctum',  ja: '時計の聖殿',     ko: '시계 성전' },
  19:  { en: 'Sky Loop',           ja: '蒼穹の回環',     ko: '창궁의 순환로' },
  20:  { en: 'Monument Dome',      ja: '記念碑の穹頂',   ko: '기념비 돔' },
  21:  { en: 'First Portal',       ja: '星門の幕開け',   ko: '성문의 개막' },
  22:  { en: 'Skywarp Bridge',     ja: '跨空の浮橋',     ko: '차원 도약교' },
  23:  { en: 'Astral Lift',        ja: '星淵の昇降',     ko: '성연 승강탑' },
  24:  { en: 'Twin Portals',       ja: '双門の回廊',     ko: '쌍성문 회랑' },
  25:  { en: 'Violet Maze',        ja: '紫穹の迷津',     ko: '자색 미궁' },
  26:  { en: 'Starlight Surge',    ja: '星海の共鳴',     ko: '성해 대공명' },
  27:  { en: 'Emerald Spires',     ja: '翠淵の双塔',     ko: '비취 쌍탑' },
  28:  { en: 'Suspended Scales',   ja: '倒懸の天秤',     ko: '천공의 천칭' },
  29:  { en: 'Mirage Ring',        ja: '幻境の回環',     ko: '환영 순환' },
  30:  { en: 'Void Gate Temple',   ja: '虚空星門殿',     ko: '허공 성문전' },
  31:  { en: 'Mirage Awakening',   ja: '蜃気楼の目覚め', ko: '신기루의 시작' },
  32:  { en: 'Updraft Bridge',     ja: '逆流の浮橋',     ko: '역류 부교' },
  33:  { en: 'Inverted Sands',     ja: '砂柱の倒懸',     ko: '거꾸로 선 모래기둥' },
  34:  { en: 'Hourglass Gears',    ja: '砂時計の双輪',   ko: '모래시계 쌍륜' },
  35:  { en: 'Obsidian Maze',      ja: '黒曜の迷宮',     ko: '흑요석 미궁' },
  36:  { en: 'Gilded Supernova',   ja: '流金の共鳴',     ko: '유금 대공명' },
  37:  { en: 'Inverted Stairs',    ja: '逆淵の双梯',     ko: '역중력 쌍계단' },
  38:  { en: 'Golden Balance',     ja: '曜金の天秤',     ko: '황금빛 천칭' },
  39:  { en: 'Mirage Twin Rings',  ja: '蜃気楼の双環',   ko: '신기루 쌍고리' },
  40:  { en: 'Inverted Pyramid',   ja: '倒懸ピラミッド', ko: '역중력 피라미드' },
  41:  { en: 'Ivory Dawn',         ja: '聖穹の初光',     ko: '성궁의 첫빛' },
  42:  { en: 'Fourfold Steps',     ja: '四層石階',       ko: '사층 석계단' },
  43:  { en: 'Light & Shadow',     ja: '光影の双輪',     ko: '빛과 그림자 쌍륜' },
  44:  { en: 'Prismatic Bend',     ja: '稜光の折廊',     ko: '프리즘 꺾임회랑' },
  45:  { en: 'Eternal Trial',      ja: '永遠の試練',     ko: '영원의 시련' },
  46:  { en: 'Grand Resonance',    ja: '万象の共鳴',     ko: '만상 대공명' },
  47:  { en: 'Celestial Rings',    ja: '星穹の双環',     ko: '성궁 쌍고리' },
  48:  { en: 'Scales of Fate',     ja: '諸神の天秤',     ko: '신들의 천칭' },
  49:  { en: 'Eve of Eternity',    ja: '終焉の回廊',     ko: '종언의 회랑' },
  50:  { en: 'Eternal Monument',   ja: '永遠の記念碑',   ko: '영원의 기념비' },
  51:  { en: 'Sakura Courtyard',   ja: '桜嵐の初庭',     ko: '벚바람 정원' },
  52:  { en: 'Blossom Crossway',   ja: '花影の縦橋',     ko: '꽃그림자 교차교' },
  53:  { en: 'Vermilion Lift',     ja: '朱砂の昇降',     ko: '주사 승강랑' },
  54:  { en: 'Falling Petals',     ja: '落桜の双輪',     ko: '낙화 쌍륜' },
  55:  { en: 'Crimson Trial',      ja: '緋庭の試練',     ko: '홍정의 시련' },
  56:  { en: 'Petal Storm',        ja: '桜舞の共鳴',     ko: '벚꽃춤 공명' },
  57:  { en: 'Glazed Scales',      ja: '瑠璃の天秤',     ko: '유리 천칭' },
  58:  { en: 'Scarlet Gate',       ja: '朱門の迷津',     ko: '주문의 미궁' },
  59:  { en: 'Thousand Petals',    ja: '千桜の回廊',     ko: '천 그루 벚꽃회랑' },
  60:  { en: 'Sakura Pavilion',    ja: '緋桜万象閣',     ko: '비앵 만상각' },
  61:  { en: 'Abyssal Gleam',      ja: '碧淵の初光',     ko: '푸른 심연의 빛' },
  62:  { en: 'Deep Crossway',      ja: '滄溟の縦横',     ko: '창명 교차교' },
  63:  { en: 'Coral Pillar',       ja: '珊瑚の昇柱',     ko: '산호 승강주' },
  64:  { en: 'Abyssal Gears',      ja: '深海の双輪',     ko: '심해 쌍륜' },
  65:  { en: 'Glass Chasm',        ja: '瑠璃の深淵',     ko: '유리 심연' },
  66:  { en: 'Tidal Surge',        ja: '潮汐の共鳴',     ko: '조석 대공명' },
  67:  { en: 'Coral Loop',         ja: '珊瑚の回環',     ko: '산호 순환로' },
  68:  { en: 'Sunken Bell',        ja: '淵底の星鐘',     ko: '심연의 성종' },
  69:  { en: 'Azure Twin Steps',   ja: '碧海の双梯',     ko: '벽해 쌍계단' },
  70:  { en: 'Abyssal Shrine',     ja: '深淵瑠璃殿',     ko: '심연 유리전' },
  71:  { en: 'Morning Sundial',    ja: '晨光の日時計',   ko: '아침 해시계' },
  72:  { en: 'Fivefold Steps',     ja: '五層金階',       ko: '오층 황금계단' },
  73:  { en: 'Amber Lift',         ja: '琥珀の昇塔',     ko: '호박 승강탑' },
  74:  { en: 'Sundial Gears',      ja: '日時計の双輪',   ko: '해시계 쌍륜' },
  75:  { en: 'Solar Trial',        ja: '熾金の試練',     ko: '치금의 시련' },
  76:  { en: 'Sunburst Storm',     ja: '烈陽の共鳴',     ko: '태양 대공명' },
  77:  { en: 'Amber Rings',        ja: '琥珀の双環',     ko: '호박 쌍고리' },
  78:  { en: 'Sundial Bell',       ja: '日時計の聖鐘',   ko: '해시계 성종' },
  79:  { en: 'Gilded Labyrinth',   ja: '赤金の迷廊',     ko: '적금 미궁' },
  80:  { en: 'Sundial Temple',     ja: '黄金日時計殿',   ko: '황금 해시계전' },
  81:  { en: 'Polar Nightfall',    ja: '極光の初夜',     ko: '극야의 첫밤' },
  82:  { en: 'Crystal Crossway',   ja: '氷晶の縦横',     ko: '빙정 교차교' },
  83:  { en: 'Frost Bend',         ja: '霜柱の折廊',     ko: '서리기둥 회랑' },
  84:  { en: 'Polar Gears',        ja: '極夜の双輪',     ko: '극야 쌍륜' },
  85:  { en: 'Glacier Trial',      ja: '氷穹の試練',     ko: '빙궁의 시련' },
  86:  { en: 'Northstar Surge',    ja: '極星の共鳴',     ko: '극성 대공명' },
  87:  { en: 'Froststar Rings',    ja: '霜星の双環',     ko: '서리별 쌍고리' },
  88:  { en: 'Polar Vault',        ja: '極夜の星穹',     ko: '극야 성궁' },
  89:  { en: 'Endless Night',      ja: '永夜の星環',     ko: '영야의 별고리' },
  90:  { en: 'Polar Sanctum',      ja: '極夜星辰殿',     ko: '극야 성신전' },
  91:  { en: 'Sky Prelude',        ja: '天穹の序曲',     ko: '창궁의 서곡' },
  92:  { en: 'Cloudtop Crossway',  ja: '雲嶺の縦横',     ko: '구름마루 교차교' },
  93:  { en: 'Golden Crown Bend',  ja: '金冠の折廊',     ko: '금관 꺾임회랑' },
  94:  { en: 'Celestial Gears',    ja: '蒼穹の双輪',     ko: '창궁 쌍륜' },
  95:  { en: 'Temple Trial',       ja: '神殿の試練',     ko: '신전의 시련' },
  96:  { en: 'Cosmic Resonance',   ja: '諸天の共鳴',     ko: '제천 대공명' },
  97:  { en: 'Star Crown Rings',   ja: '星冠の双環',     ko: '별왕관 쌍고리' },
  98:  { en: 'Heavenly Bell',      ja: '天穹の聖鐘',     ko: '창궁의 성종' },
  99:  { en: 'Return to Unity',    ja: '九九帰真',       ko: '구구귀진' },
  100: { en: 'Hundred-Spire Sky',  ja: '百碑の蒼穹',     ko: '백비의 창궁' }
};

// --- Key Handcrafted Whispers & Subtitles for Iconic / Onboarding Stages ---
const STAGE_WHISPERS = {
  1: {
    en: { sub: 'Sliding Bridge · Cross-Layer Match', w: 'Slide the golden bridge right 1 step for a 3-layer illusion match!' },
    ja: { sub: '浮橋スライド・多層マッチ', w: '金の浮橋を右に1マス動かして、3層越しの錯視マッチを決めよう！' },
    ko: { sub: '부교 슬라이드 · 다층 매치', w: '황금 부교를 오른쪽으로 1칸 밀어 3층 관통 착시 매치를 발동하세요!' }
  },
  2: {
    en: { sub: 'Vertical Pillar · L-Stair Illusion', w: 'Tap Raise ▲ to lift the pillar and form an impossible L-staircase!' },
    ja: { sub: '昇降碑柱・L字の階段錯視', w: '「上昇 ▲」で石柱を持ち上げ、空中にL字の錯視階段をつなごう！' },
    ko: { sub: '수직 승강주 · L자 계단 착시', w: '「상승 ▲」을 눌러 기둥을 올리고 공중에 L자 착시 계단을 잇세요!' }
  },
  3: {
    en: { sub: '2-Layer Stacks · Peel to Gold', w: 'Tiles marked "2" have 2 stacked layers — clear both to light gold!' },
    ja: { sub: '2層重ねタイル・段階解除', w: '数字「2」のタイルは2層重ね。2回消すと金の聖路が輝きます！' },
    ko: { sub: '2층 적층 타일 · 층별 해제', w: '숫자 「2」 타일은 2겹입니다. 모두 제거해야 황금 성로가 열립니다!' }
  },
  4: {
    en: { sub: 'Rotating Spire · Path Rotation', w: 'Rotate the spire to unlock chains, or light a side path and spin it in!' },
    ja: { sub: '回転尖塔・聖路の回転接続', w: '尖塔を回して鎖を解除！横の金路を光らせて回して繋ぐのも有効です。' },
    ko: { sub: '회전 첨탑 · 성로 회전 연결', w: '첨탑을 회전시켜 사슬을 풀거나, 옆쪽 금로를 밝힌 뒤 돌려 연결하세요!' }
  },
  6: {
    en: { sub: 'Dual Relic Resonance · Sweep', w: 'Slide the wide bridge to pair Prism & Bell, then swap to clear the board!' },
    ja: { sub: '双遺物の共鳴・一掃爽快回', w: '浮橋を右へ動かしプリズムと聖鐘を並べ、入れ替えて一気に掃討！' },
    ko: { sub: '유물 대공명 · 일괄 돌파', w: '부교를 오른쪽으로 밀어 프리즘과 성종을 맞대고 교환해 일소하세요!' }
  },
  7: {
    en: { sub: 'Crow Guards × Stacked Tiles', w: 'Spin the spire to match beside crows and shoo them away!' },
    ja: { sub: '鴉の番人 × 多層タイル', w: '尖塔を回して鴉の隣で消し、追い払おう！下にも重ねタイルが隠れています。' },
    ko: { sub: '까마귀 수호자 × 적층 타일', w: '첨탑을 돌려 까마귀 옆에서 매치해 쫓아내세요! 아래에도 타일이 숨어 있습니다.' }
  },
  8: {
    en: { sub: 'Seesaw Pillars · 5 Colors', w: 'Linked pillars move opposite! Tap Raise ▲ for a double illusion match!' },
    ja: { sub: '連動天秤柱・5色ステージ', w: '2本の碑柱が逆連動！上昇を押すと左が上がり右が下がり同時マッチ！' },
    ko: { sub: '연동 천칭 기둥 · 5색 스테이지', w: '두 기둥이 반대로 연동됩니다! 상승을 눌러 양쪽 동시 착시 매치를 노리세요!' }
  },
  9: {
    en: { sub: 'Hollow Courtyard · Linked Bridges', w: 'Slide the upper bridge right to pull the lower bridge left for twin matches!' },
    ja: { sub: '中空庭園・連動ツイン浮橋', w: '上の橋を右に動かすと下の橋が左へ連動し、両側で錯視マッチ発生！' },
    ko: { sub: '중공 정원 · 연동 쌍부교', w: '위쪽 다리를 오른쪽으로 밀면 아래 다리가 왼쪽으로 연동되어 동시 매치!' }
  },
  10: {
    en: { sub: '3-Layer Pyramid · Ch.1 Finale', w: 'Chapter 1 Finale! Conquer the 3-layer pyramid with pillar & spire!' },
    ja: { sub: '3層ピラミッド・第1章終幕', w: '第1章の集大成！3層ピラミッドと昇降柱・回転塔を制覇しよう！' },
    ko: { sub: '3층 피라미드 · 제1장 피날레', w: '제1장 최종 관문! 승강주와 회전탑으로 3층 피라미드를 정복하세요!' }
  },
  11: {
    en: { sub: 'New Chapter · Depth Bridge', w: 'Chapter 2 begins! Tap Forward ↗ to slide the depth bridge into place!' },
    ja: { sub: '新章・縦スライド伸縮橋', w: '第2章スタート！「↗ 前進」で縦浮橋を聖壇へ繋いで連鎖しよう！' },
    ko: { sub: '새 챕터 · 종축 슬라이드교', w: '제2장 개막! 「↗ 전진」으로 세로 부교를 성단에 이어 매치하세요!' }
  },
  14: {
    en: { sub: 'Counter-Rotating Twin Spires', w: 'Twin gears interlock! Spinning the top spire turns the lower spire opposite!' },
    ja: { sub: '歯車逆連動・双輪星塔', w: '上下の塔が歯車で逆連動！上を時計回りに回すと下は反時計回りに回転！' },
    ko: { sub: '역회전 톱니 쌍탑', w: '위아래 첨탑이 톱니로 반대로 맞물려 회전하며 이중 착시 매치를 만듭니다!' }
  },
  21: {
    en: { sub: 'New Chapter · Warp Portals Debut', w: 'Chapter 3 begins! Linked cyan portals let you swap & walk across the void!' },
    ja: { sub: '新章・ワープ星門デビュー', w: '第3章開始！青い星門で結ばれた2マスは離れていても交換・移動できます！' },
    ko: { sub: '새 챕터 · 차원 성문 첫 등장', w: '제3장 개막! 푸른 성문으로 연결된 두 칸은 허공을 넘어 교환·이동할 수 있습니다!' }
  },
  31: {
    en: { sub: 'New Chapter · Reverse Gravity ↑', w: 'Chapter 4 activates Reverse Gravity ↑! New tiles float UPWARD from below!' },
    ja: { sub: '新章・反転重力↑デビュー', w: '第4章は「反転重力↑」！消した後のタイルは下から上へ浮かび上がります！' },
    ko: { sub: '새 챕터 · 역중력 ↑ 첫 등장', w: '제4장은 「역중력 ↑」! 타일을 제거하면 아래에서 위로 떠올라 빈칸을 채웁니다!' }
  },
  41: {
    en: { sub: 'New Chapter · Ivory Sanctuary', w: 'Chapter 5 begins! Slide the ivory bridge right for a calm cross-layer match.' },
    ja: { sub: '新章・聖白の穹頂', w: '第5章の穏やかな幕開け！白銀の浮橋を右に動かして多層マッチ！' },
    ko: { sub: '새 챕터 · 순백의 성궁', w: '제5장 여명! 순백의 부교를 오른쪽으로 밀어 가볍게 다층 매치를 시작하세요.' }
  },
  42: {
    en: { sub: '4-Layer Supreme Stacks Debut', w: 'Tiles marked "4" have 4 stacked layers! Slide Forward ↗ then Right ↘!' },
    ja: { sub: '4層極上スタック初登場', w: '数字「4」は4層スタック！縦橋「↗ 前進」のあと横橋「右へ ↘」で攻略！' },
    ko: { sub: '4층 적층 타일 첫 등장', w: '숫자 「4」는 4겹 타일입니다! 세로교 「↗ 전진」 후 가로교 「우측 ↘」!' }
  },
  50: {
    en: { sub: 'Grand Milestone · Eternal Prism', w: 'Stage 50 Grand Sanctuary! Unite every mechanic to ascend the Eternal Monument!' },
    ja: { sub: '第50幕・永遠の稜光聖殿', w: '第50幕の壮大な聖殿！全ギミックを駆使して永遠の記念碑へ登頂しよう！' },
    ko: { sub: '제50막 · 영원의 프리즘 성전', w: '제50막 대성전! 모든 장치를 조화시켜 영원의 기념비 정상에 오르세요!' }
  },
  51: {
    en: { sub: 'New Chapter · Sakura Terraces', w: 'Chapter 6 begins! Slide the sakura bridge right and enjoy the spring breeze.' },
    ja: { sub: '新章・緋桜の浮庭', w: '第6章スタート！緋桜の浮橋を右へ動かして春の風とともに多層マッチ！' },
    ko: { sub: '새 챕터 · 벚꽃 부유정원', w: '제6장 개막! 벚꽃 부교를 오른쪽으로 밀어 봄바람과 함께 다층 매치를 즐기세요.' }
  },
  52: {
    en: { sub: 'Triple Portals · Crossed Bridges', w: 'Cyan, rose & gold portal pairs weave the garden! Tap Forward ↗ then Right ↘.' },
    ja: { sub: '三連星門・縦横ツイン浮橋', w: '青・桃・金の三組の星門が交差！まず「↗ 前進」、次に「右へ ↘」へ。' },
    ko: { sub: '삼중 성문 · 교차 쌍부교', w: '청·분홍·금 3쌍의 성문이 교차합니다! 먼저 「↗ 전진」 후 「우측 ↘」!' }
  },
  61: {
    en: { sub: 'New Chapter · Azure Abyss', w: 'Chapter 7 begins! Slide the bridge under deep-sea Reverse Gravity ↑!' },
    ja: { sub: '新章・深淵の瑠璃', w: '第7章開始！深海の反転重力のもと、浮橋を右へ動かして蒼の逆流を体感！' },
    ko: { sub: '새 챕터 · 심연의 유리전', w: '제7장 개막! 심해 역중력 속에서 부교를 오른쪽으로 밀어 푸른 역류를 느껴보세요!' }
  },
  71: {
    en: { sub: 'New Chapter · Golden Sundial', w: 'Chapter 8 begins! Bathe in sundial light and slide right for an illusion match!' },
    ja: { sub: '新章・黄金の日時計', w: '第8章開始！日時計の朝陽の中で浮橋を右へ動かし爽快マッチ！' },
    ko: { sub: '새 챕터 · 황금 해시계', w: '제8장 개막! 해시계 아침 햇살 속에서 부교를 오른쪽으로 밀어 매치하세요!' }
  },
  72: {
    en: { sub: '5-Layer Supreme Stacks Debut!', w: 'Tiles marked "5" have 5 stacked layers! Slide Forward ↗ then Right ↘!' },
    ja: { sub: '5層極上スタック初登場！', w: '数字「5」は5層スタック！「↗ 前進」から「右へ ↘」で層を崩そう！' },
    ko: { sub: '5층 최상위 적층 첫 등장!', w: '숫자 「5」는 5겹 최상위 타일입니다! 「↗ 전진」 후 「우측 ↘」로 격파하세요!' }
  },
  81: {
    en: { sub: 'New Chapter · Polar Aurora', w: 'Chapter 9 begins! Slide right beneath emerald aurora & rising stardust!' },
    ja: { sub: '新章・極夜の星辰', w: '第9章開始！極光の星屑が舞い上がる中、浮橋を右へ動かそう！' },
    ko: { sub: '새 챕터 · 극야의 성신', w: '제9장 개막! 오로라와 솟아오르는 별먼지 아래 부교를 오른쪽으로 밀어보세요!' }
  },
  91: {
    en: { sub: 'Final Chapter · Celestial Crown', w: 'Final Chapter 10 begins! Slide the sky bridge right on the road to Stage 100!' },
    ja: { sub: '最終章・蒼穹の神殿', w: 'ついに最終第10章！天穹の浮橋を右へ動かし、百幕の頂への序曲を奏でよう！' },
    ko: { sub: '최종장 · 창궁의 신전', w: '최종 제10장 개막! 천궁 부교를 오른쪽으로 밀어 100막 정상을 향한 서곡을 여세요!' }
  },
  100: {
    en: { sub: 'Stage 100 Finale · Grand Symphony', w: 'Stage 100 Legendary Sanctum! Master every illusion to ascend the 100th spire!' },
    ja: { sub: '第100幕・伝説の最終大聖殿', w: '第100幕の伝説の大聖殿！全ギミックの大交響で百碑の頂へ登頂しよう！' },
    ko: { sub: '제100막 · 전설의 최종 대신전', w: '제100막 전설의 성전! 모든 착시 장치의 대교향곡으로 백비의 정상에 오르세요!' }
  }
};

// --- Mechanism Platform Label Translations ---
const PLATFORM_LABELS = {
  '平移浮桥': { en: 'Bridge', ja: '浮橋', ko: '부교' },
  '宽幅浮桥': { en: 'Wide Bridge', ja: '広幅浮橋', ko: '광폭 부교' },
  '共鸣浮桥': { en: 'Prism Bridge', ja: '共鳴浮橋', ko: '공명 부교' },
  '联动双桥': { en: 'Twin Bridges', ja: '連動双橋', ko: '연동 쌍교' },
  '苍穹双桥': { en: 'Sky Bridges', ja: '蒼穹双橋', ko: '창궁 쌍교' },
  '星海浮桥': { en: 'Star Bridge', ja: '星海浮橋', ko: '성해 부교' },
  '极光浮桥': { en: 'Aurora Bridge', ja: '極光浮橋', ko: '오로라 부교' },
  '纵移桥':   { en: 'Depth Bridge', ja: '縦浮橋', ko: '세로 부교' },
  '纵移浮桥': { en: 'Depth Bridge', ja: '縦浮橋', ko: '세로 부교' },
  '纵移窄桥': { en: 'Narrow Bridge', ja: '縦狭橋', ko: '좁은 세로교' },
  '横移桥':   { en: 'Cross Bridge', ja: '横浮橋', ko: '가로 부교' },
  '悬渊孤桥': { en: 'Chasm Bridge', ja: '懸淵橋', ko: '절벽 부교' },
  '升空碑柱': { en: 'Lift Pillar', ja: '昇降碑柱', ko: '승강 비주' },
  '升空石柱': { en: 'Lift Pillar', ja: '昇降石柱', ko: '승강 석주' },
  '冰渊石柱': { en: 'Frost Pillar', ja: '氷淵石柱', ko: '빙연 석주' },
  '绝壁石柱': { en: 'Cliff Pillar', ja: '絶壁石柱', ko: '절벽 석주' },
  '天穹升降柱': { en: 'Sky Lift', ja: '天穹昇柱', ko: '천궁 승강주' },
  '天穹侧柱': { en: 'Side Pillar', ja: '側昇柱', ko: '측면 승강주' },
  '天平双柱': { en: 'Twin Pillars', ja: '天秤双柱', ko: '천칭 쌍주' },
  '回旋圣塔': { en: 'Spire', ja: '回転聖塔', ko: '회전 성탑' },
  '回旋叠塔': { en: 'Stack Spire', ja: '回転重塔', ko: '회전 적층탑' },
  '万象转塔': { en: 'Grand Spire', ja: '万象転塔', ko: '만상 회전탑' },
  '圣殿转塔': { en: 'Temple Spire', ja: '聖殿転塔', ko: '신전 회전탑' },
  '星门转塔': { en: 'Portal Spire', ja: '星門転塔', ko: '성문 회전탑' },
  '时钟转塔': { en: 'Clock Spire', ja: '時計転塔', ko: '시계 회전탑' },
  '鸦栖转塔': { en: 'Crow Spire', ja: '鴉棲転塔', ko: '까마귀 탑' },
  '齿轮双塔': { en: 'Twin Gears', ja: '歯車双塔', ko: '톱니 쌍탑' },
  '双轮星塔': { en: 'Twin Spires', ja: '双輪星塔', ko: '쌍륜 별탑' },
  '绯红双塔': { en: 'Crimson Spires', ja: '緋紅双塔', ko: '진홍 쌍탑' },
  '穹顶双塔': { en: 'Dome Spires', ja: '穹頂双塔', ko: '돔 쌍탑' }
};

// --- Full UI String Dictionary ---
const STRINGS = {
  zh: {
    gameTitle: '错位碑廊',
    pageTitleMain: '错位碑廊 · Illusion Match (WebGL 3D & HTML5)',
    pageTitleWebGL: '错位碑廊 · WebGL 3D 版 (Illusion Match WebGL)',
    pageTitleHTML: '错位碑廊 · HTML5 Canvas 2D 版 (Illusion Match HTML5)',
    statMoves: '步数',
    statPath: '圣路',
    statRevGrav: '倒悬↑',
    statScore: '共鸣',
    btnWebGL: 'WebGL 3D',
    btnHTML: 'HTML5 2D',
    tipLevels: '打开 10 章 100 幕关卡目录 (L)',
    tipWebGL: '切换至 WebGL 3D 实时光影引擎',
    tipHTML: '切换至 HTML5 Canvas 2D 引擎',
    tipPostcard: '保存当前碑廊明信片 PNG (P)',
    tipSound: '开关五声音阶音效 (M)',
    tipHelp: '玩法指引与快捷键 (?)',
    tipLang: '切换界面语言',
    camCCW: '⟲ 视角',
    camCW: '视角 ⟳',
    camReset: '视角 {deg}°{pitch} · 回正',
    camPitch: ' · 俯仰 {p}°',
    tipCamCCW: '左转 90° 自由观察（0 步数，快捷键 Q）',
    tipCamCW: '右转 90° 自由观察（0 步数，快捷键 E）',
    tipCamReset: '平滑回正至 0° 视错觉视角（空格键）',
    tipZoomOut: '缩小视图',
    tipZoomIn: '放大视图',
    mechLeft: '↖ 左移',
    mechRight: '右移 ↘',
    mechLeftShort: '↖ 桥左',
    mechRightShort: '桥右 ↘',
    mechFwd: '↗ 前移',
    mechBack: '后移 ↙',
    mechFwdShort: '↗ 纵前',
    mechBackShort: '纵后 ↙',
    mechDown: '▼ 下降',
    mechUp: '上升 ▲',
    mechDownShort: '▼ 降柱',
    mechUpShort: '升柱 ▲',
    mechRotCCW: '↺ 逆旋',
    mechRotCW: '顺旋 ↻',
    mechRotCCWShort: '↺ 塔逆',
    mechRotCWShort: '塔顺 ↻',
    toolHammer: '星锤',
    toolHand: '神手',
    toolShuffle: '洗牌',
    toolHint: '提示',
    toolRestart: '重来',
    tipHammer: '星光星锤：破除叠砖/锁链/乌鸦并点亮金路',
    tipHand: '神之手：无视距离互换任意两块石砖',
    tipShuffle: '星阵洗牌：重新排列未锁定音块',
    tipHint: '寻找灵感提示 (H)',
    tipRestart: '重置当前关卡 (R)',
    levelsCleared: '已通 {cleared} / {total}',
    btnCloseDrawer: '关闭目录',
    btnClose: '关闭',
    victoryTitle: '{roman} · {title} 通关',
    victoryDescNext: '寻光者已跨越视错觉之桥，抵达星碑祭坛。',
    victoryDescAll: '恭喜通关全部 {total} 幕奇观！已解锁终极碑廊纪念明信片！',
    metricScore: '共鸣得分',
    metricMoves: '消耗步数',
    metricIllusion: '错觉连消',
    metricPath: '圣路进度',
    metricCurScore: '当前共鸣',
    btnNextLevel: '前往下一幕 →',
    btnReplayFirst: '重温第一幕 ↺',
    btnSavePostcard: '❖ 保存明信片',
    btnSharePostcard: '❖ 分享明信片',
    btnReplay: '↺ 重玩本关',
    btnReplayShort: '↺ 重玩',
    failAlmost: '仅差 {remain} 格即可登碑！',
    failTitle: '步数已尽',
    failDescCanRevive: '当前圣路已点亮 {lit} / {total} 格。星辉续缘可获 +{steps} 步与 1 枚「{gift}」！',
    failDescNoRevive: '善用机关变阵触发「灵光返步」可节省宝贵步数。',
    wxFailSub1: '当前圣路已点亮 {lit} / {total} 格',
    wxFailSub2Can: '复活即赠 +{steps} 步与 1 枚「{gift}」',
    wxFailSub2No: '善用机关变阵触发「灵光返步」可节省步数',
    btnStarlightRevive: '✦ 星辉续缘 (+{steps}步 赠{gift})',
    wxBtnAdRevive: '▶ 看视频复活 (+{steps}步 送{gift})',
    wxOpeningBlessing: '▶ 开局祝福：看视频 +2步送棱镜',
    wxSimAdTitle: '激励视频预览（开发模式）',
    wxSimAdReward: '奖励内容：{label}',
    wxSimAdWait: '即将发放奖励…',
    helpTitle: '错位碑廊 · 玩法指引',
    helpItems: [
      '<strong>眼前相连，即是相邻</strong>：拖动金色浮桥、升降垂直碑柱或旋转尖塔，让不同高度的同色音块在画面中拼成一线，即可触发跨层三消与换位。',
      '<strong>灵光返步（不耗步数）</strong>：滑动、升降或旋转机关后若<strong>直接触发三消</strong>，将自动返还本次步数！',
      '<strong>五声音阶琴块</strong>：五种纯色对应 Do / Re / Mi / Sol / La，轻触发声、连消奏出治愈和弦。',
      '<strong>金色圣路 &amp; 引领寻光者</strong>：消除点亮暗石为金路，寻光者将自动沿金路前行（亦可点击小人手动引导），连通星碑即过关。',
      '<strong>3D 悬空技能</strong>：4 连凝结<strong>折光棱镜</strong>，L/T 5 连凝结<strong>回响圣钟</strong>，直 5 连凝结<strong>星辰图腾</strong>。',
      '<strong>自由 3D 观景与快捷键</strong>：空白天空处拖拽可 360° 自由环绕及俯仰观察（不耗步数），滚轮缩放；<code>Q/E</code> 旋转、<code>Space</code> 回正、<code>H</code> 提示、<code>R</code> 重来、<code>P</code> 存明信片。'
    ],
    wxHelpLines: [
      '◆ 眼前相连即相邻：滑动浮桥、升降石柱或旋转尖塔，',
      '   让不同高度的同色音块对齐即可消除并奏响和弦。',
      '◆ 五声音阶琴块：五种纯色对应 Do/Re/Mi/Sol/La，',
      '   轻触即发声，连消奏出治愈旋律，机关巧消返还步数！',
      '◆ 贯通金色圣路：消除将暗石转为金路，寻光者将自动',
      '   沿金路前行（也可点击小人引领移动），登顶星碑过关。',
      '◆ 3D 悬空技能：4连棱镜、L/T圣钟、5连图腾。',
      '◆ 局内道具：星锤点亮1格，神手任意互换，洗牌重排。'
    ],
    btnContinue: '继续探索',
    giftPrism: '折光棱镜',
    giftBell: '回响圣钟',
    giftTotem: '星辰图腾',
    popIllusionSlide: '✦ 错觉连消！步数返还',
    popIllusionDualSlide: '✦ 双桥错觉消！步数返还',
    popIllusionElev: '✦ 升空视错觉消！返步',
    popIllusionDualElev: '✦ 升降双柱错觉消！返步',
    popIllusionRot: '✦ 回旋错觉消！步数返还',
    popIllusionDualRot: '✦ 双塔齿轮错觉消！返步',
    popCrossLayer: '✦ 跨层错觉消！',
    popCombo: '连锁 ×{n}',
    popSkillCross: '★ 空间共振爆发！',
    popSkillTotem: '★ 星辰图腾圣光！',
    popSkillBell: '◈ 回响圣钟震荡！',
    popSkillPrism: '✧ 折光棱镜贯通！',
    popSpawnTotem: '★ 星辰图腾降临！',
    popSpawnBell: '◈ 回响圣钟凝聚！',
    popSpawnPrism: '✧ 折光棱镜凝聚！',
    popCrowShoo: '乌鸦惊飞！',
    popPeelStacks: '叠砖揭层 ×{n}',
    popDoubleCrack: '重封碎裂 (1/2)',
    popHandSwap: '⇄ 神之手换位！',
    popHammerHit: '✦ 圣光星锤点亮！',
    popShuffleDone: '✧ 星阵重排完成！',
    popAutoShuffle: '星阵自动重排 ✦',
    popTravelerWalk: '✦ 寻光者沿金路前行',
    popTravelerNoPath: '先铺亮身旁的金色圣路吧 ✦',
    popTravelerGuide: '点击发光金路带我走！',
    popShrineUnreached: '金色圣路尚未直达星碑',
    popGuideInvalid: '仅可沿连通的金色圣路移动',
    popCrowBlocked: '在乌鸦身旁消除即可惊飞',
    popLockBlocked: '靠机关凑消或星锤解锁',
    popGiftReceived: '✦ 获赠{gift}',
    popSwitchedWebGL: '✦ 已切换至 WebGL 3D 渲染引擎',
    popSwitchedHTML: '✦ 已切换至 HTML5 Canvas 2D 引擎',
    popPostcardSaved: '❖ 碑廊明信片 PNG 已保存',
    popPostcardFail: '保存明信片失败',
    popWxPostcard: '✦ 已生成明信片（微信内可分享好友）',
    whisperIllusionSlide: '精妙的视错觉拼接！机关变阵直接消除返还本次步数。',
    whisperIllusionRot: '绝佳的立体回旋！触发错觉消除并返还本次步数。',
    whisperCrossSwap: '跨层交换成功！视错觉接缝上的石砖可自由换位。',
    whisperPathLitNeedBridge: '圣路已点亮！移动机关接通桥梁，寻光者即可登碑！',
    whisperVictoryWalk: '金色圣路已贯通！寻光者正跨越不可能之桥登碑……',
    whisperOpeningBlessing: '已获得开局祝福：+2 步与 1 枚折光棱镜！',
    whisperHintReshuffled: '已为你自动重排星阵！',
    whisperHintSlideQFwd: '提示：点击「↗ 前移」推动纵移浮桥！',
    whisperHintSlideQBack: '提示：点击「后移 ↙」推动纵移浮桥！',
    whisperHintSlidePRight: '提示：向右下方滑动金色浮桥！',
    whisperHintSlidePLeft: '提示：向左上方滑动金色浮桥！',
    whisperHintElevUp: '提示：升起金色垂直碑柱，在半空拼出视错觉！',
    whisperHintElevDown: '提示：降下金色垂直碑柱，连接下方阶梯！',
    whisperHintRotCW: '提示：顺时针旋转中央尖塔！',
    whisperHintRotCCW: '提示：逆时针旋转中央尖塔！',
    whisperHintSwap: '提示：交换高亮的两块石砖！',
    whisperShuffleDone: '星阵已重新排列，快寻找新的错觉连消吧！',
    whisperHammerReady: '圣光星锤已就绪：点击任意 1 格直接破障并点亮金路！',
    whisperHandReady: '神之手已就绪：依次点击任意 2 块砖即可无视距离强行互换！',
    whisperHandSecond: '神之手：再点击任意第 2 块石砖完成互换！',
    whisperReviveOk: '续缘成功！获得 +{steps} 步与 1 枚「{gift}」！',
    whisperCamFree: '自由观察视角 {deg}°（不消耗步数），点「回正」返回错觉视角！',
    whisperTravelerNoPath: '消除点亮相邻的暗色石板，即可铺出金色圣路引导小人前行！',
    whisperTravelerGuide: '引领寻光者：点击任意发光的金色圣路（或终点星碑）即可移动过去！',
    whisperTravelerArrived: '寻光者已抵达此处！继续铺路或移动机关带他前进吧。',
    rechargeHammer: '圣光星锤 充能 +1',
    rechargeHand: '神之手 充能 +1',
    rechargeShuffle: '星阵洗牌 充能 +1',
    rechargeRevive: '星辉续缘：+{steps} 步并赠「{gift}」',
    postcardTitle: '错位碑廊 · 第 {roman} 幕「{title}」',
    postcardMeta: '步数 {moves} · 共鸣 {score} · {renderer}'
  },

  en: {
    gameTitle: 'Illusion Match',
    pageTitleMain: 'Illusion Match · WebGL 3D & HTML5',
    pageTitleWebGL: 'Illusion Match · WebGL 3D Edition',
    pageTitleHTML: 'Illusion Match · HTML5 Canvas 2D Edition',
    statMoves: 'Moves',
    statPath: 'Path',
    statRevGrav: 'Inv ↑',
    statScore: 'Score',
    btnWebGL: 'WebGL 3D',
    btnHTML: 'HTML5 2D',
    tipLevels: 'Open 10-Chapter, 100-Stage Map (L)',
    tipWebGL: 'Switch to WebGL 3D lighting renderer',
    tipHTML: 'Switch to HTML5 Canvas 2D renderer',
    tipPostcard: 'Save Monument Postcard PNG (P)',
    tipSound: 'Toggle Pentatonic Sound (M)',
    tipHelp: 'How to Play & Shortcuts (?)',
    tipLang: 'Switch Language',
    camCCW: '⟲ View',
    camCW: 'View ⟳',
    camReset: 'View {deg}°{pitch} · Reset',
    camPitch: ' · Tilt {p}°',
    tipCamCCW: 'Orbit Left 90° (0 Moves, Key Q)',
    tipCamCW: 'Orbit Right 90° (0 Moves, Key E)',
    tipCamReset: 'Snap back to 0° optical illusion angle (Space)',
    tipZoomOut: 'Zoom Out',
    tipZoomIn: 'Zoom In',
    mechLeft: '↖ Left',
    mechRight: 'Right ↘',
    mechLeftShort: '↖ Left',
    mechRightShort: 'Right ↘',
    mechFwd: '↗ Fwd',
    mechBack: 'Back ↙',
    mechFwdShort: '↗ Fwd',
    mechBackShort: 'Back ↙',
    mechDown: '▼ Down',
    mechUp: 'Up ▲',
    mechDownShort: '▼ Down',
    mechUpShort: 'Up ▲',
    mechRotCCW: '↺ CCW',
    mechRotCW: 'CW ↻',
    mechRotCCWShort: '↺ CCW',
    mechRotCWShort: 'CW ↻',
    toolHammer: 'Hammer',
    toolHand: 'Swap',
    toolShuffle: 'Shuffle',
    toolHint: 'Hint',
    toolRestart: 'Reset',
    tipHammer: 'Star Hammer: Smash stacks/locks/crows & light gold',
    tipHand: 'Astral Hand: Swap any 2 tiles regardless of distance',
    tipShuffle: 'Shuffle: Rearrange unlocked tiles',
    tipHint: 'Find Best Move (H)',
    tipRestart: 'Restart Stage (R)',
    levelsCleared: 'Cleared {cleared} / {total}',
    btnCloseDrawer: 'Close Map',
    btnClose: 'Close',
    victoryTitle: '{roman} · {title} Cleared',
    victoryDescNext: 'The Traveler crossed the impossible bridge and reached the Star Shrine.',
    victoryDescAll: 'All {total} monuments conquered! Ultimate postcard unlocked!',
    metricScore: 'Resonance',
    metricMoves: 'Moves Used',
    metricIllusion: 'Illusions',
    metricPath: 'Path Lit',
    metricCurScore: 'Score',
    btnNextLevel: 'Next Stage →',
    btnReplayFirst: 'Replay Stage I ↺',
    btnSavePostcard: '❖ Save Postcard',
    btnSharePostcard: '❖ Share Postcard',
    btnReplay: '↺ Replay Stage',
    btnReplayShort: '↺ Replay',
    failAlmost: 'Only {remain} tile(s) from the Shrine!',
    failTitle: 'Out of Moves',
    failDescCanRevive: 'Golden path lit: {lit} / {total}. Restore +{steps} moves & 1 {gift}!',
    failDescNoRevive: 'Use mechanism matches to earn free move refunds!',
    wxFailSub1: 'Golden path lit: {lit} / {total}',
    wxFailSub2Can: 'Revive for +{steps} moves & 1 {gift}',
    wxFailSub2No: 'Trigger mechanism illusion matches for free moves',
    btnStarlightRevive: '✦ Starlight Revive (+{steps} & {gift})',
    wxBtnAdRevive: '▶ Revive (+{steps} Moves + {gift})',
    wxOpeningBlessing: '▶ Blessing: +2 Moves & Prism',
    wxSimAdTitle: 'Rewarded Preview (Dev)',
    wxSimAdReward: 'Reward: {label}',
    wxSimAdWait: 'Granting reward…',
    helpTitle: 'Illusion Match · Guide',
    helpItems: [
      '<strong>Visual Alignment = Adjacency</strong>: Slide bridges, raise vertical pillars, or spin spires so matching colors line up across heights to trigger cross-layer matches.',
      '<strong>Free Move Refund</strong>: Moving or rotating a mechanism that <strong>directly triggers a match</strong> refunds your move!',
      '<strong>Pentatonic Note Keys</strong>: 5 ceramic colors map to Do / Re / Mi / Sol / La — every tap and cascade plays calming harmonies.',
      '<strong>Golden Path &amp; Traveler</strong>: Clearing dark tiles lights the Golden Road. The Traveler walks forward automatically (or tap the Traveler to guide manually) to reach the Shrine.',
      '<strong>3D Floating Relics</strong>: Match 4 for a <strong>Refraction Prism</strong>, L/T 5 for a <strong>Resonance Bell</strong>, straight 5 for a <strong>Star Totem</strong>.',
      '<strong>3D Orbit &amp; Shortcuts</strong>: Drag empty sky to freely orbit &amp; tilt in 3D (0 moves), scroll to zoom; <code>Q/E</code> rotate, <code>Space</code> reset, <code>H</code> hint, <code>R</code> restart, <code>P</code> postcard.'
    ],
    wxHelpLines: [
      '◆ Visual = Adjacent: Slide bridges, lift pillars or spin spires',
      '   to align same-color tiles across depths for matches.',
      '◆ Pentatonic Keys: 5 colors play Do/Re/Mi/Sol/La notes;',
      '   direct mechanism matches refund your move!',
      '◆ Golden Road: Light dark stones so the Traveler walks',
      '   to the Shrine (tap Traveler to guide manually).',
      '◆ 3D Relics: 4=Prism, L/T=Bell, 5=Star Totem.',
      '◆ Tools: Hammer clears 1 tile, Swap swaps any 2, Shuffle.'
    ],
    btnContinue: 'Continue',
    giftPrism: 'Prism',
    giftBell: 'Bell',
    giftTotem: 'Star Totem',
    popIllusionSlide: '✦ Illusion Match! Move Refunded',
    popIllusionDualSlide: '✦ Twin Bridge Illusion! Refunded',
    popIllusionElev: '✦ Sky Pillar Illusion! Refunded',
    popIllusionDualElev: '✦ Twin Pillar Illusion! Refunded',
    popIllusionRot: '✦ Spire Illusion! Move Refunded',
    popIllusionDualRot: '✦ Twin Gear Illusion! Refunded',
    popCrossLayer: '✦ Cross-Layer Illusion!',
    popCombo: 'Chain ×{n}',
    popSkillCross: '★ Spatial Resonance!',
    popSkillTotem: '★ Star Totem Surge!',
    popSkillBell: '◈ Harmonic Bell Wave!',
    popSkillPrism: '✧ Prism Beam!',
    popSpawnTotem: '★ Star Totem Born!',
    popSpawnBell: '◈ Resonance Bell Born!',
    popSpawnPrism: '✧ Prism Formed!',
    popCrowShoo: 'Crow Shooed!',
    popPeelStacks: 'Layers Peeled ×{n}',
    popDoubleCrack: 'Seal Cracked (1/2)',
    popHandSwap: '⇄ Astral Swap!',
    popHammerHit: '✦ Star Hammer Lit!',
    popShuffleDone: '✧ Board Shuffled!',
    popAutoShuffle: 'Auto Shuffled ✦',
    popTravelerWalk: '✦ Traveler Advances',
    popTravelerNoPath: 'Light a golden tile nearby first ✦',
    popTravelerGuide: 'Tap any glowing golden stone!',
    popShrineUnreached: 'Golden road has not reached the Shrine',
    popGuideInvalid: 'Traveler can only walk along lit gold',
    popCrowBlocked: 'Match beside the crow to shoo it',
    popLockBlocked: 'Match via mechanism or use Hammer',
    popGiftReceived: '✦ Gifted {gift}',
    popSwitchedWebGL: '✦ Switched to WebGL 3D Engine',
    popSwitchedHTML: '✦ Switched to HTML5 Canvas 2D',
    popPostcardSaved: '❖ Postcard PNG Saved',
    popPostcardFail: 'Failed to save postcard',
    popWxPostcard: '✦ Postcard ready (share in WeChat)',
    whisperIllusionSlide: 'Brilliant optical alignment! Mechanism match refunded your move.',
    whisperIllusionRot: 'Masterful rotation! Direct illusion match refunded your move.',
    whisperCrossSwap: 'Cross-layer swap! Tiles across optical seams can freely trade places.',
    whisperPathLitNeedBridge: 'Sacred stones lit! Move mechanisms to bridge the gap to the Shrine!',
    whisperVictoryWalk: 'Golden Road complete! The Traveler ascends across the impossible bridge…',
    whisperOpeningBlessing: 'Opening Blessing active: +2 moves & 1 Refraction Prism!',
    whisperHintReshuffled: 'No moves found — tiles automatically reshuffled!',
    whisperHintSlideQFwd: 'Hint: Tap "↗ Fwd" to slide the depth bridge!',
    whisperHintSlideQBack: 'Hint: Tap "Back ↙" to slide the depth bridge!',
    whisperHintSlidePRight: 'Hint: Slide the golden bridge down-right!',
    whisperHintSlidePLeft: 'Hint: Slide the golden bridge up-left!',
    whisperHintElevUp: 'Hint: Raise the golden pillar to align in mid-air!',
    whisperHintElevDown: 'Hint: Lower the golden pillar to link the lower deck!',
    whisperHintRotCW: 'Hint: Rotate the central spire clockwise!',
    whisperHintRotCCW: 'Hint: Rotate the central spire counter-clockwise!',
    whisperHintSwap: 'Hint: Swap the two highlighted tiles!',
    whisperShuffleDone: 'Tiles reshuffled — look for a new cross-layer match!',
    whisperHammerReady: 'Star Hammer ready: Tap any tile to clear obstacles & light gold!',
    whisperHandReady: 'Astral Hand ready: Tap any 2 tiles anywhere to swap them!',
    whisperHandSecond: 'Astral Hand: Now tap a 2nd tile to complete the swap!',
    whisperReviveOk: 'Revived! Granted +{steps} moves & 1 {gift}!',
    whisperCamFree: 'Free 3D View {deg}° (0 moves) — tap Reset to return to illusion angle!',
    whisperTravelerNoPath: 'Clear dark stones beside the Traveler to build the Golden Road!',
    whisperTravelerGuide: 'Guide Mode: Tap any glowing golden tile (or the Shrine) to walk there!',
    whisperTravelerArrived: 'Traveler arrived! Keep lighting stones or shifting bridges.',
    rechargeHammer: 'Recharging Star Hammer +1',
    rechargeHand: 'Recharging Astral Hand +1',
    rechargeShuffle: 'Recharging Shuffle +1',
    rechargeRevive: 'Starlight Revive: +{steps} Moves & {gift}',
    postcardTitle: 'Illusion Match · Stage {roman} "{title}"',
    postcardMeta: 'Moves {moves} · Score {score} · {renderer}'
  },

  ja: {
    gameTitle: '錯視の碑廊',
    pageTitleMain: '錯視の碑廊 · Illusion Match (WebGL 3D & HTML5)',
    pageTitleWebGL: '錯視の碑廊 · WebGL 3D 版',
    pageTitleHTML: '錯視の碑廊 · HTML5 Canvas 2D 版',
    statMoves: '手数',
    statPath: '聖路',
    statRevGrav: '反転↑',
    statScore: '共鳴',
    btnWebGL: 'WebGL 3D',
    btnHTML: 'HTML5 2D',
    tipLevels: '全10章100幕マップを開く (L)',
    tipWebGL: 'WebGL 3D リアルタイム光影エンジンへ切替',
    tipHTML: 'HTML5 Canvas 2D エンジンへ切替',
    tipPostcard: '記念ポストカード PNG を保存 (P)',
    tipSound: '五音階サウンド切替 (M)',
    tipHelp: '遊び方とショートカット (?)',
    tipLang: '言語を切り替え',
    camCCW: '⟲ 視点',
    camCW: '視点 ⟳',
    camReset: '視点 {deg}°{pitch} · リセット',
    camPitch: '・傾き {p}°',
    tipCamCCW: '左へ90°回転（0手・キー Q）',
    tipCamCW: '右へ90°回転（0手・キー E）',
    tipCamReset: '0°錯視アングルへ戻す（Space）',
    tipZoomOut: '縮小',
    tipZoomIn: '拡大',
    mechLeft: '↖ 左へ',
    mechRight: '右へ ↘',
    mechLeftShort: '↖ 左へ',
    mechRightShort: '右へ ↘',
    mechFwd: '↗ 前進',
    mechBack: '後退 ↙',
    mechFwdShort: '↗ 前進',
    mechBackShort: '後退 ↙',
    mechDown: '▼ 下降',
    mechUp: '上昇 ▲',
    mechDownShort: '▼ 下降',
    mechUpShort: '上昇 ▲',
    mechRotCCW: '↺ 反時計',
    mechRotCW: '時計 ↻',
    mechRotCCWShort: '↺ 逆転',
    mechRotCWShort: '正転 ↻',
    toolHammer: '星槌',
    toolHand: '神手',
    toolShuffle: 'シャッフル',
    toolHint: 'ヒント',
    toolRestart: 'やり直す',
    tipHammer: '聖光星槌：1マスの障害と層を全解除して金色に灯す',
    tipHand: '神の手：距離を無視して任意の2マスを入れ替え',
    tipShuffle: 'シャッフル：未ロックのタイルを再配置',
    tipHint: 'ヒントを表示 (H)',
    tipRestart: 'この幕をやり直す (R)',
    levelsCleared: '達成 {cleared} / {total}',
    btnCloseDrawer: '閉じる',
    btnClose: '閉じる',
    victoryTitle: '{roman}・{title} クリア',
    victoryDescNext: '旅人は錯視の橋を渡り、星碑の祭壇へ到達しました。',
    victoryDescAll: '全 {total} 幕の奇観を制覇！究極の記念ポストカード解放！',
    metricScore: '共鳴スコア',
    metricMoves: '消費手数',
    metricIllusion: '錯視連鎖',
    metricPath: '聖路進捗',
    metricCurScore: '現在スコア',
    btnNextLevel: '次の幕へ →',
    btnReplayFirst: '第1幕へ戻る ↺',
    btnSavePostcard: '❖ ポストカード保存',
    btnSharePostcard: '❖ ポストカード共有',
    btnReplay: '↺ もう一度挑戦',
    btnReplayShort: '↺ 再挑戦',
    failAlmost: '星碑まであと {remain} マス！',
    failTitle: '手数切れ',
    failDescCanRevive: '聖路 {lit} / {total} 点灯。星輝復活で +{steps}手＆「{gift}」を獲得！',
    failDescNoRevive: 'ギミック操作の直接マッチで手数還元を狙いましょう。',
    wxFailSub1: '現在の聖路：{lit} / {total} マス点灯',
    wxFailSub2Can: '復活で +{steps}手 と「{gift}」×1 を獲得',
    wxFailSub2No: 'ギミック直接マッチの手数還元を活用しよう',
    btnStarlightRevive: '✦ 星輝復活 (+{steps}手・{gift}付)',
    wxBtnAdRevive: '▶ 復活 (+{steps}手・{gift}付)',
    wxOpeningBlessing: '▶ 開幕祝福：+2手＆プリズム',
    wxSimAdTitle: 'リワード動画プレビュー（開発）',
    wxSimAdReward: '報酬：{label}',
    wxSimAdWait: '報酬を付与中…',
    helpTitle: '錯視の碑廊・遊び方ガイド',
    helpItems: [
      '<strong>見た目の接続＝隣接</strong>：浮橋・昇降柱・回転尖塔を動かし、高さの違う同色タイルを画面上で揃えれば多層マッチや交換が可能です。',
      '<strong>霊光の手数還元</strong>：ギミック操作で<strong>直接マッチが成立</strong>すると、その1手は自動還元されます！',
      '<strong>五音階タイル</strong>：5つの純色は Do / Re / Mi / Sol / La に対応し、触れるたび心地よい和音を奏でます。',
      '<strong>金の聖路と旅人</strong>：暗石の上で消すと金路が灯り、旅人が自動で前進します（旅人をタップして手動案内も可能）。星碑へ繋げばクリア！',
      '<strong>3D 浮遊遺物</strong>：4連で<strong>折光プリズム</strong>、L/T字5連で<strong>共鳴聖鐘</strong>、直線5連で<strong>星辰トーテム</strong>が誕生。',
      '<strong>3D自由観賞＆操作</strong>：空をドラッグして360°回転・俯瞰（0手）、ホイールで拡縮；<code>Q/E</code>回転、<code>Space</code>リセット、<code>H</code>ヒント、<code>R</code>やり直し、<code>P</code>保存。'
    ],
    wxHelpLines: [
      '◆ 見た目＝隣接：浮橋や昇降柱・回転塔を動かし、',
      '   高さの違う同色タイルを揃えて多層マッチしよう！',
      '◆ 五音階タイル：5色が Do/Re/Mi/Sol/La を奏で、',
      '   ギミック直接マッチで手数が自動還元されます。',
      '◆ 金の聖路：暗石を灯すと旅人が星碑へ自動前進',
      '   （旅人タップで手動案内も可能）。',
      '◆ 3D遺物：4連プリズム／L・T聖鐘／5連トーテム。',
      '◆ 道具：星槌1マス全解除、神手任意交換、シャッフル。'
    ],
    btnContinue: '探索を続ける',
    giftPrism: '折光プリズム',
    giftBell: '共鳴聖鐘',
    giftTotem: '星辰トーテム',
    popIllusionSlide: '✦ 錯視マッチ！手数還元',
    popIllusionDualSlide: '✦ 双橋錯視マッチ！手数還元',
    popIllusionElev: '✦ 昇空錯視マッチ！還元',
    popIllusionDualElev: '✦ 双柱錯視マッチ！還元',
    popIllusionRot: '✦ 回旋錯視マッチ！手数還元',
    popIllusionDualRot: '✦ 双塔歯車マッチ！還元',
    popCrossLayer: '✦ 多層錯視マッチ！',
    popCombo: '連鎖 ×{n}',
    popSkillCross: '★ 空間共鳴バースト！',
    popSkillTotem: '★ 星辰トーテム聖光！',
    popSkillBell: '◈ 共鳴聖鐘ウェーブ！',
    popSkillPrism: '✧ 折光プリズム貫通！',
    popSpawnTotem: '★ 星辰トーテム降臨！',
    popSpawnBell: '◈ 共鳴聖鐘凝縮！',
    popSpawnPrism: '✧ 折光プリズム生成！',
    popCrowShoo: '鴉が飛び去った！',
    popPeelStacks: '多層解除 ×{n}',
    popDoubleCrack: '重封ひび割れ (1/2)',
    popHandSwap: '⇄ 神の手スワップ！',
    popHammerHit: '✦ 聖光星槌で点灯！',
    popShuffleDone: '✧ 盤面シャッフル完了！',
    popAutoShuffle: '自動シャッフル ✦',
    popTravelerWalk: '✦ 旅人が金路を前進',
    popTravelerNoPath: '先に近くの金路を灯そう ✦',
    popTravelerGuide: '光る金路をタップして案内！',
    popShrineUnreached: '金の聖路がまだ星碑に届いていません',
    popGuideInvalid: '繋がった金の聖路のみ移動できます',
    popCrowBlocked: '鴉の隣で消すと追い払えます',
    popLockBlocked: 'ギミックマッチか星槌で解錠',
    popGiftReceived: '✦ {gift}を獲得',
    popSwitchedWebGL: '✦ WebGL 3D エンジンへ切替',
    popSwitchedHTML: '✦ HTML5 Canvas 2D へ切替',
    popPostcardSaved: '❖ ポストカード PNG 保存完了',
    popPostcardFail: '保存に失敗しました',
    popWxPostcard: '✦ ポストカード生成完了',
    whisperIllusionSlide: '見事な錯視接続！ギミック直接マッチで手数が還元されました。',
    whisperIllusionRot: '鮮やかな立体回転！錯視マッチで手数が還元されました。',
    whisperCrossSwap: '多層スワップ成功！錯視の継ぎ目越しに自由交換できます。',
    whisperPathLitNeedBridge: '聖路が点灯！ギミックを動かして星碑まで橋を繋ごう！',
    whisperVictoryWalk: '金の聖路が開通！旅人が不可能の橋を渡って登頂します……',
    whisperOpeningBlessing: '開幕祝福発動：+2手＆折光プリズム×1！',
    whisperHintReshuffled: '手詰まりのため盤面を自動再配置しました！',
    whisperHintSlideQFwd: 'ヒント：「↗ 前進」で縦浮橋を動かそう！',
    whisperHintSlideQBack: 'ヒント：「後退 ↙」で縦浮橋を動かそう！',
    whisperHintSlidePRight: 'ヒント：金の浮橋を右下へスライドしよう！',
    whisperHintSlidePLeft: 'ヒント：金の浮橋を左上へスライドしよう！',
    whisperHintElevUp: 'ヒント：金の石柱を上昇させ空中で錯視を繋ごう！',
    whisperHintElevDown: 'ヒント：金の石柱を下降させ下層へ繋ごう！',
    whisperHintRotCW: 'ヒント：中央の尖塔を時計回りに回転させよう！',
    whisperHintRotCCW: 'ヒント：中央の尖塔を反時計回りに回転させよう！',
    whisperHintSwap: 'ヒント：光っている2つのタイルを入れ替えよう！',
    whisperShuffleDone: '星陣を再配置しました。新たな錯視連鎖を探そう！',
    whisperHammerReady: '聖光星槌：任意の1マスをタップして全層破壊＆金色点灯！',
    whisperHandReady: '神の手：好きな2マスを順にタップして強制スワップ！',
    whisperHandSecond: '神の手：2つ目のタイルをタップして入れ替え完了！',
    whisperReviveOk: '復活成功！+{steps}手と「{gift}」を獲得！',
    whisperCamFree: '自由観察 {deg}°（0手消費）、「リセット」で錯視視点へ戻ります！',
    whisperTravelerNoPath: '旅人の隣の暗石を消して金の聖路を広げよう！',
    whisperTravelerGuide: '案内モード：光る金路（または星碑）をタップすると移動します！',
    whisperTravelerArrived: '旅人が到着！引き続き聖路を灯すか橋を繋ごう。',
    rechargeHammer: '聖光星槌 チャージ +1',
    rechargeHand: '神の手 チャージ +1',
    rechargeShuffle: 'シャッフル チャージ +1',
    rechargeRevive: '星輝復活：+{steps}手＆{gift}',
    postcardTitle: '錯視の碑廊・第 {roman} 幕「{title}」',
    postcardMeta: '手数 {moves}・共鳴 {score}・{renderer}'
  },

  ko: {
    gameTitle: '착시 비랑',
    pageTitleMain: '착시 비랑 · Illusion Match (WebGL 3D & HTML5)',
    pageTitleWebGL: '착시 비랑 · WebGL 3D 에디션',
    pageTitleHTML: '착시 비랑 · HTML5 Canvas 2D 에디션',
    statMoves: '이동',
    statPath: '성로',
    statRevGrav: '반전↑',
    statScore: '공명',
    btnWebGL: 'WebGL 3D',
    btnHTML: 'HTML5 2D',
    tipLevels: '10장 100막 스테이지 목록 열기 (L)',
    tipWebGL: 'WebGL 3D 실시간 광원 엔진으로 전환',
    tipHTML: 'HTML5 Canvas 2D 엔진으로 전환',
    tipPostcard: '기념 엽서 PNG 저장 (P)',
    tipSound: '5음계 사운드 켜기/끄기 (M)',
    tipHelp: '플레이 방법 및 단축키 (?)',
    tipLang: '언어 전환',
    camCCW: '⟲ 시점',
    camCW: '시점 ⟳',
    camReset: '시점 {deg}°{pitch} · 복귀',
    camPitch: ' · 기울기 {p}°',
    tipCamCCW: '왼쪽 90° 회전 (이동 0, 단축키 Q)',
    tipCamCW: '오른쪽 90° 회전 (이동 0, 단축키 E)',
    tipCamReset: '0° 착시 시점으로 부드럽게 복귀 (Space)',
    tipZoomOut: '축소',
    tipZoomIn: '확대',
    mechLeft: '↖ 좌측',
    mechRight: '우측 ↘',
    mechLeftShort: '↖ 좌측',
    mechRightShort: '우측 ↘',
    mechFwd: '↗ 전진',
    mechBack: '후진 ↙',
    mechFwdShort: '↗ 전진',
    mechBackShort: '후진 ↙',
    mechDown: '▼ 하강',
    mechUp: '상승 ▲',
    mechDownShort: '▼ 하강',
    mechUpShort: '상승 ▲',
    mechRotCCW: '↺ 반시계',
    mechRotCW: '시계 ↻',
    mechRotCCWShort: '↺ 역회전',
    mechRotCWShort: '정회전 ↻',
    toolHammer: '별망치',
    toolHand: '신의손',
    toolShuffle: '셔플',
    toolHint: '힌트',
    toolRestart: '재시작',
    tipHammer: '성광 별망치: 장애물·적층 제거 후 황금 성로 점등',
    tipHand: '신의 손: 거리 무관 임의의 두 타일 교환',
    tipShuffle: '성진 셔플: 잠기지 않은 타일 재배치',
    tipHint: '최적 수 힌트 (H)',
    tipRestart: '현재 스테이지 재시작 (R)',
    levelsCleared: '클리어 {cleared} / {total}',
    btnCloseDrawer: '목록 닫기',
    btnClose: '닫기',
    victoryTitle: '{roman} · {title} 클리어',
    victoryDescNext: '여행자가 불가능의 다리를 건너 별비 제단에 도착했습니다.',
    victoryDescAll: '전체 {total}막의 기적을 정복했습니다! 최종 기념 엽서 해금!',
    metricScore: '공명 점수',
    metricMoves: '사용 이동',
    metricIllusion: '착시 매치',
    metricPath: '성로 진행',
    metricCurScore: '현재 공명',
    btnNextLevel: '다음 막으로 →',
    btnReplayFirst: '제1막 다시 하기 ↺',
    btnSavePostcard: '❖ 엽서 저장',
    btnSharePostcard: '❖ 엽서 공유',
    btnReplay: '↺ 다시 플레이',
    btnReplayShort: '↺ 재도전',
    failAlmost: '제단까지 단 {remain}칸 남았습니다!',
    failTitle: '이동 횟수 소진',
    failDescCanRevive: '황금 성로 {lit} / {total} 점등. 별빛 부활로 +{steps}회와 「{gift}」 획득!',
    failDescNoRevive: '장치 조작으로 직접 매치를 만들면 이동 횟수가 반환됩니다.',
    wxFailSub1: '현재 황금 성로 {lit} / {total}칸 점등',
    wxFailSub2Can: '부활 시 +{steps}회 및 「{gift}」 1개 지급',
    wxFailSub2No: '장치 직접 매치 반환 효과를 활용해 보세요',
    btnStarlightRevive: '✦ 별빛 부활 (+{steps}회 · {gift})',
    wxBtnAdRevive: '▶ 부활 (+{steps}회 · {gift})',
    wxOpeningBlessing: '▶ 시작 축복: +2회 & 프리즘',
    wxSimAdTitle: '보상형 프리뷰 (개발 모드)',
    wxSimAdReward: '보상: {label}',
    wxSimAdWait: '보상 지급 중…',
    helpTitle: '착시 비랑 · 플레이 가이드',
    helpItems: [
      '<strong>시각적 연결 = 인접</strong>: 황금 부교, 승강 기둥, 회전 첨탑을 움직여 높이가 다른 같은 색 타일을 한 줄로 맞추면 다층 3매치와 교환이 가능합니다.',
      '<strong>영광의 이동 반환</strong>: 장치를 움직여 <strong>즉시 매치가 발동</strong>하면 이동 횟수가 자동 반환됩니다!',
      '<strong>5음계 도자기 키</strong>: 다섯 색상이 도·레·미·솔·라 음정에 대응해 터치와 연쇄마다 치유 화음을 연주합니다.',
      '<strong>황금 성로 &amp; 여행자 안내</strong>: 어두운 석판을 밝혀 황금 길을 열면 여행자가 자동 전진합니다(여행자를 눌러 수동 안내 가능). 제단에 닿으면 클리어!',
      '<strong>3D 부유 유물</strong>: 4매치 <strong>굴절 프리즘</strong>, L/T 5매치 <strong>공명 성종</strong>, 일직선 5매치 <strong>성신 토템</strong> 생성.',
      '<strong>3D 자유 감상 &amp; 단축키</strong>: 빈 하늘을 드래그해 360° 회전·기울기 관찰(이동 0), 휠 확대/축소; <code>Q/E</code> 회전, <code>Space</code> 복귀, <code>H</code> 힌트, <code>R</code> 재시작, <code>P</code> 엽서 저장.'
    ],
    wxHelpLines: [
      '◆ 시각적 연결 = 인접: 부교·승강주·회전탑을 움직여',
      '   높이가 다른 동색 타일을 맞춰 다층 매치하세요!',
      '◆ 5음계 타일: 5가지 색이 도/레/미/솔/라 화음을 연주,',
      '   장치 직접 매치 시 이동 횟수가 반환됩니다.',
      '◆ 황금 성로: 석판을 밝히면 여행자가 제단으로 전진',
      '   (여행자를 터치해 수동 이동도 가능).',
      '◆ 3D 유물: 4매치 프리즘 / L·T 성종 / 5매치 토템.',
      '◆ 도구: 별망치 1칸 돌파, 신의손 자유교환, 셔플.'
    ],
    btnContinue: '탐험 계속하기',
    giftPrism: '굴절 프리즘',
    giftBell: '공명 성종',
    giftTotem: '성신 토템',
    popIllusionSlide: '✦ 착시 매치! 이동 반환',
    popIllusionDualSlide: '✦ 쌍교 착시 매치! 반환',
    popIllusionElev: '✦ 승강 착시 매치! 반환',
    popIllusionDualElev: '✦ 쌍기둥 착시 매치! 반환',
    popIllusionRot: '✦ 회전 착시 매치! 이동 반환',
    popIllusionDualRot: '✦ 쌍탑 톱니 매치! 반환',
    popCrossLayer: '✦ 다층 착시 매치!',
    popCombo: '연쇄 ×{n}',
    popSkillCross: '★ 공간 공명 폭발!',
    popSkillTotem: '★ 성신 토템 성광!',
    popSkillBell: '◈ 공명 성종 파동!',
    popSkillPrism: '✧ 굴절 프리즘 관통!',
    popSpawnTotem: '★ 성신 토템 강림!',
    popSpawnBell: '◈ 공명 성종 응축!',
    popSpawnPrism: '✧ 굴절 프리즘 생성!',
    popCrowShoo: '까마귀 퇴치!',
    popPeelStacks: '적층 해제 ×{n}',
    popDoubleCrack: '이중 봉인 균열 (1/2)',
    popHandSwap: '⇄ 신의 손 교환!',
    popHammerHit: '✦ 성광 별망치 점등!',
    popShuffleDone: '✧ 성진 셔플 완료!',
    popAutoShuffle: '자동 셔플 ✦',
    popTravelerWalk: '✦ 여행자 성로 전진',
    popTravelerNoPath: '먼저 주변 황금 성로를 밝히세요 ✦',
    popTravelerGuide: '빛나는 황금 성로를 탭해 안내!',
    popShrineUnreached: '황금 성로가 아직 제단에 닿지 않았습니다',
    popGuideInvalid: '연결된 황금 성로로만 이동할 수 있습니다',
    popCrowBlocked: '까마귀 옆에서 매치하면 쫓아낼 수 있습니다',
    popLockBlocked: '장치 매치나 별망치로 잠금 해제',
    popGiftReceived: '✦ {gift} 획득',
    popSwitchedWebGL: '✦ WebGL 3D 엔진으로 전환됨',
    popSwitchedHTML: '✦ HTML5 Canvas 2D로 전환됨',
    popPostcardSaved: '❖ 기념 엽서 PNG 저장 완료',
    popPostcardFail: '엽서 저장 실패',
    popWxPostcard: '✦ 엽서 생성 완료',
    whisperIllusionSlide: '절묘한 착시 연결! 장치 직접 매치로 이동 횟수가 반환되었습니다.',
    whisperIllusionRot: '탁월한 입체 회전! 착시 매치로 이동 횟수가 반환되었습니다.',
    whisperCrossSwap: '다층 교환 성공! 착시 경계 너머 타일과 자유롭게 바꿀 수 있습니다.',
    whisperPathLitNeedBridge: '성로 점등 완료! 장치를 움직여 제단까지 다리를 연결하세요!',
    whisperVictoryWalk: '황금 성로 개통! 여행자가 불가능의 다리를 건너 제단에 오릅니다……',
    whisperOpeningBlessing: '시작 축복 적용: +2회 및 굴절 프리즘 1개!',
    whisperHintReshuffled: '가능한 수가 없어 자동으로 타일을 재배치했습니다!',
    whisperHintSlideQFwd: '힌트: 「↗ 전진」을 눌러 세로 부교를 움직이세요!',
    whisperHintSlideQBack: '힌트: 「후진 ↙」을 눌러 세로 부교를 움직이세요!',
    whisperHintSlidePRight: '힌트: 황금 부교를 오른쪽 아래로 미세요!',
    whisperHintSlidePLeft: '힌트: 황금 부교를 왼쪽 위로 미세요!',
    whisperHintElevUp: '힌트: 황금 기둥을 올려 공중에서 착시를 완성하세요!',
    whisperHintElevDown: '힌트: 황금 기둥을 내려 아래 계단과 연결하세요!',
    whisperHintRotCW: '힌트: 중앙 첨탑을 시계 방향으로 회전시키세요!',
    whisperHintRotCCW: '힌트: 중앙 첨탑을 반시계 방향으로 회전시키세요!',
    whisperHintSwap: '힌트: 강조 표시된 두 타일을 교환하세요!',
    whisperShuffleDone: '타일이 재배치되었습니다. 새 착시 연쇄를 찾아보세요!',
    whisperHammerReady: '성광 별망치: 아무 칸이나 탭해 장애물을 부수고 황금으로 밝히세요!',
    whisperHandReady: '신의 손: 아무 타일 2개를 순서대로 탭해 강제 교환하세요!',
    whisperHandSecond: '신의 손: 두 번째 타일을 탭해 교환을 완료하세요!',
    whisperReviveOk: '부활 성공! +{steps}회 및 「{gift}」 1개 획득!',
    whisperCamFree: '자유 관찰 시점 {deg}° (이동 0), 「복귀」로 착시 시점으로 돌아갑니다!',
    whisperTravelerNoPath: '여행자 옆 어두운 석판을 제거해 황금 성로를 넓히세요!',
    whisperTravelerGuide: '안내 모드: 빛나는 황금 성로(또는 제단)를 탭하면 이동합니다!',
    whisperTravelerArrived: '여행자가 도착했습니다! 계속 길을 밝히거나 다리를 옮기세요.',
    rechargeHammer: '성광 별망치 충전 +1',
    rechargeHand: '신의 손 충전 +1',
    rechargeShuffle: '성진 셔플 충전 +1',
    rechargeRevive: '별빛 부활: +{steps}회 & {gift}',
    postcardTitle: '착시 비랑 · 제 {roman} 막 「{title}」',
    postcardMeta: '이동 {moves} · 공명 {score} · {renderer}'
  }
};

// --- Dynamic Localization Helpers for All 100 Stages ---

function inspectLevelFeatures(lvl) {
  let hasSliderP = false, hasSliderQ = false, hasLinkedSlider = false;
  let hasElev = false, hasLinkedElev = false;
  let hasRot = false, hasLinkedRot = false;
  let maxStack = 1, hasDoubleSeal = false, hasCrow = false, hasLock = false;
  const portals = new Set();
  const specials = new Set();

  for (const p of lvl.platforms) {
    if (p.type === 'slider') {
      if (p.axis === 'q') hasSliderQ = true; else hasSliderP = true;
      if (p.linkedId) hasLinkedSlider = true;
    } else if (p.type === 'elevator') {
      hasElev = true;
      if (p.linkedId) hasLinkedElev = true;
    } else if (p.type === 'rotator') {
      hasRot = true;
      if (p.linkedId) hasLinkedRot = true;
    }
    for (const c of p.cells) {
      const layers = 1 + (Array.isArray(c.underColors) ? c.underColors.length : 0);
      if (layers > maxStack) maxStack = layers;
      if ((c.sealLayers || 1) >= 2) hasDoubleSeal = true;
      if (c.crow) hasCrow = true;
      if (c.locked) hasLock = true;
      if (c.portal) portals.add(c.portal);
      if (c.special) specials.add(c.special);
    }
  }
  return {
    hasSliderP, hasSliderQ, hasLinkedSlider,
    hasElev, hasLinkedElev, hasRot, hasLinkedRot,
    maxStack, hasDoubleSeal, hasCrow, hasLock,
    portalCount: portals.size,
    revGrav: lvl.gravityDir === -1,
    hasSpecialPair: specials.size >= 1 && lvl.platforms.some((p) => p.cells.filter((c) => c.special).length >= 2 || specials.size >= 2)
  };
}

function buildAutoSubtitle(lvl, lang) {
  const f = inspectLevelFeatures(lvl);
  const tags = [];
  const L = {
    en: {
      rev: 'Reverse Gravity', p3: 'Triple Portals', p2: 'Twin Portals', p1: 'Portal',
      stack: (n) => `${n}-Layer Stack`, seal: 'Double Seal',
      lRot: 'Twin Gears', rot: 'Spire', lElev: 'Seesaw Pillars', elev: 'Lift Pillar',
      cross: 'Cross Bridges', lBridge: 'Linked Bridges', bridge: 'Bridge', crow: 'Crows'
    },
    ja: {
      rev: '反転重力', p3: '三連星門', p2: '双星門', p1: '星門',
      stack: (n) => `${n}層スタック`, seal: '重封石',
      lRot: '歯車双塔', rot: '回転塔', lElev: '天秤双柱', elev: '昇降柱',
      cross: '縦横双橋', lBridge: '連動双橋', bridge: '浮橋', crow: '鴉の番人'
    },
    ko: {
      rev: '역중력', p3: '삼중 성문', p2: '쌍성문', p1: '성문',
      stack: (n) => `${n}층 적층`, seal: '이중 봉인',
      lRot: '톱니 쌍탑', rot: '회전탑', lElev: '천칭 쌍주', elev: '승강주',
      cross: '교차 쌍교', lBridge: '연동 쌍교', bridge: '부교', crow: '까마귀'
    }
  }[lang];

  if (f.revGrav) tags.push(L.rev);
  if (f.portalCount >= 3) tags.push(L.p3);
  else if (f.portalCount === 2) tags.push(L.p2);
  else if (f.portalCount === 1) tags.push(L.p1);
  if (f.maxStack >= 3) tags.push(L.stack(f.maxStack));
  if (f.lRot) tags.push(L.lRot);
  else if (f.lElev) tags.push(L.lElev);
  else if (f.hasSliderP && f.hasSliderQ) tags.push(L.cross);
  else if (f.lBridge) tags.push(L.lBridge);
  else if (f.hasElev && f.hasRot) tags.push(`${L.elev} × ${L.rot}`);
  else if (f.hasRot) tags.push(L.rot);
  else if (f.hasElev) tags.push(L.elev);
  else if (f.hasSliderP || f.hasSliderQ) tags.push(L.bridge);
  if (tags.length < 2 && f.hasDoubleSeal) tags.push(L.seal);
  if (tags.length < 2 && f.hasCrow) tags.push(L.crow);
  return tags.slice(0, 2).join(' · ') || L.bridge;
}

function buildAutoWhisper(lvl, lang) {
  const f = inspectLevelFeatures(lvl);
  if (lang === 'en') {
    if (f.hasSpecialPair) return 'Slide the bridge to align two sacred relics, then swap to unleash a board-wide burst!';
    if (f.hasLinkedElev) return 'Tap Up ▲ to shift the linked seesaw pillars for a twin cross-layer illusion match!';
    if (f.hasLinkedRot) return 'Rotate the interlocked twin spires clockwise to break locks and trigger twin matches!';
    if (f.hasSliderP && f.hasSliderQ) return 'Combine both depth & cross bridges — tap ↗ Fwd first, then Right ↘ for a double match!';
    if (f.hasLinkedSlider) return 'Slide the linked twin bridges to trigger simultaneous illusion matches across both sides!';
    if (f.hasElev && f.hasRot) return 'Raise the vertical pillar and spin the spire to bridge the L-shaped sanctuary!';
    if (f.hasElev) return 'Tap Up ▲ to lift the pillar into mid-air alignment and light the Golden Road!';
    if (f.hasRot) return 'Spin the spire to align matching colors across layers and shoo any crows!';
    return f.revGrav
      ? 'Under Reverse Gravity ↑, new tiles rise from below — slide the bridge to ignite a chain!'
      : 'Slide the golden bridge to line up same-color tiles across depths for a free move refund!';
  }
  if (lang === 'ja') {
    if (f.hasSpecialPair) return '浮橋を動かして2つの聖遺物を並べ、入れ替えて盤面を一気に掃討しよう！';
    if (f.hasLinkedElev) return '「上昇 ▲」で連動天秤柱を動かし、両側同時の錯視マッチを決めよう！';
    if (f.hasLinkedRot) return '歯車連動の双塔を時計回りに回して、鎖解除と同時錯視マッチを狙おう！';
    if (f.hasSliderP && f.hasSliderQ) return '縦横ツイン浮橋を連携！まず「↗ 前進」、続いて「右へ ↘」で連続錯視消去！';
    if (f.hasLinkedSlider) return '連動する双浮橋をスライドし、両側同時に錯視マッチを発生させよう！';
    if (f.hasElev && f.hasRot) return '昇降柱と回転尖塔を連携させ、L字の立体回廊を攻略しよう！';
    if (f.hasElev) return '「上昇 ▲」で石柱を持ち上げ、空中で錯視の階段を繋ごう！';
    if (f.hasRot) return '中央の尖塔を回転させ、多層マッチで鎖や鴉を突破しよう！';
    return f.revGrav
      ? '反転重力↑でタイルが下から舞い上がる！浮橋を動かして連鎖を起こそう！'
      : '金の浮橋をスライドして多層同色マッチを決め、手数還元を狙おう！';
  }
  // ko
  if (f.hasSpecialPair) return '부교를 밀어 두 성유물을 맞대고 교환해 신전 전체를 일소하세요!';
  if (f.hasLinkedElev) return '「상승 ▲」으로 연동 천칭 기둥을 움직여 양쪽 동시 착시 매치를 노리세요!';
  if (f.hasLinkedRot) return '맞물린 톱니 쌍탑을 시계 방향으로 돌려 잠금을 풀고 이중 매치를 발동하세요!';
  if (f.hasSliderP && f.hasSliderQ) return '가로·세로 쌍부교 연계! 먼저 「↗ 전진」 후 「우측 ↘」으로 연속 착시 매치!';
  if (f.hasLinkedSlider) return '연동 쌍부교를 밀어 양쪽에서 동시에 착시 연쇄를 일으키세요!';
  if (f.hasElev && f.hasRot) return '승강 기둥과 회전 첨탑을 연계해 L자 입체 성전을 돌파하세요!';
  if (f.hasElev) return '「상승 ▲」으로 기둥을 공중에 맞춰 L자 착시 계단을 완성하세요!';
  if (f.hasRot) return '첨탑을 회전시켜 다층 매치로 잠금과 까마귀를 돌파하세요!';
  return f.revGrav
    ? '역중력 ↑으로 타일이 아래에서 솟아오릅니다! 부교를 밀어 연쇄를 시작하세요!'
    : '황금 부교를 밀어 층을 넘나드는 동색 매치로 이동 횟수를 반환받으세요!';
}

// --- I18n Singleton Controller ---

class I18nManager {
  constructor() {
    this.lang = this.detectInitialLang();
    this.listeners = new Set();
  }

  detectInitialLang() {
    // 1. URL query param (?lang=en|ja|ko|zh) on Web
    try {
      if (typeof window !== 'undefined' && window.location && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const q = (params.get('lang') || '').toLowerCase().slice(0, 2);
        if (SUPPORTED.has(q)) return q;
      }
    } catch { /* ignore */ }

    // 2. Saved preference (WX or Web localStorage)
    try {
      if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
        const saved = wx.getStorageSync(LANG_STORAGE_KEY);
        if (SUPPORTED.has(saved)) return saved;
      } else if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (SUPPORTED.has(saved)) return saved;
      }
    } catch { /* ignore */ }

    // 3. System / Browser locale
    try {
      let nav = '';
      if (typeof wx !== 'undefined' && wx.getSystemInfoSync) {
        nav = (wx.getSystemInfoSync().language || '').toLowerCase();
      } else if (typeof navigator !== 'undefined') {
        nav = (navigator.language || '').toLowerCase();
      }
      if (nav.startsWith('ja')) return 'ja';
      if (nav.startsWith('ko')) return 'ko';
      if (nav.startsWith('en')) return 'en';
      if (nav.startsWith('zh')) return 'zh';
    } catch { /* ignore */ }

    return 'zh';
  }

  getLang() {
    return this.lang;
  }

  getLangInfo(code = this.lang) {
    return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
  }

  setLang(code) {
    if (!SUPPORTED.has(code) || code === this.lang) return false;
    this.lang = code;
    try {
      if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
        wx.setStorageSync(LANG_STORAGE_KEY, code);
      } else if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LANG_STORAGE_KEY, code);
      }
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.lang = this.getLangInfo(code).htmlLang;
      }
    } catch { /* ignore */ }
    for (const cb of this.listeners) {
      try { cb(code); } catch { /* ignore */ }
    }
    return true;
  }

  cycleLang() {
    const idx = LANGUAGES.findIndex((l) => l.code === this.lang);
    const next = LANGUAGES[(idx + 1) % LANGUAGES.length];
    this.setLang(next.code);
    return next;
  }

  onChange(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  t(key, vars = null) {
    const dict = STRINGS[this.lang] || STRINGS.zh;
    let val = dict[key];
    if (val === undefined) val = STRINGS.zh[key];
    if (typeof val !== 'string') return val;
    if (!vars) return val;
    return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
  }

  getChapter(chapIdx) {
    const meta = CHAPTER_META[chapIdx] || CHAPTER_META[0];
    const [short, title] = meta[this.lang] || meta.zh;
    return { id: chapIdx, short, title, range: meta.range };
  }

  getAllChapters() {
    return CHAPTER_META.map((_, idx) => this.getChapter(idx));
  }

  getLevelTitle(lvl) {
    if (!lvl) return '';
    if (this.lang === 'zh') return lvl.title;
    const entry = STAGE_TITLES[lvl.id];
    return (entry && entry[this.lang]) || lvl.title;
  }

  getLevelSubtitle(lvl) {
    if (!lvl) return '';
    if (this.lang === 'zh') return lvl.subtitle;
    const custom = STAGE_WHISPERS[lvl.id];
    if (custom && custom[this.lang] && custom[this.lang].sub) return custom[this.lang].sub;
    return buildAutoSubtitle(lvl, this.lang);
  }

  getLevelWhisper(lvl) {
    if (!lvl) return '';
    if (this.lang === 'zh') return lvl.whisper;
    const custom = STAGE_WHISPERS[lvl.id];
    if (custom && custom[this.lang] && custom[this.lang].w) return custom[this.lang].w;
    return buildAutoWhisper(lvl, this.lang);
  }

  getPlatformLabel(plat) {
    if (!plat) return '';
    if (this.lang === 'zh') return plat.label;
    const direct = PLATFORM_LABELS[plat.label];
    if (direct && direct[this.lang]) return direct[this.lang];
    // Fallback by platform type
    if (plat.type === 'elevator') {
      return this.lang === 'en' ? (plat.linkedId ? 'Twin Pillars' : 'Lift Pillar')
        : this.lang === 'ja' ? (plat.linkedId ? '天秤双柱' : '昇降柱')
        : (plat.linkedId ? '천칭 쌍주' : '승강주');
    }
    if (plat.type === 'rotator') {
      return this.lang === 'en' ? (plat.linkedId ? 'Twin Gears' : 'Spire')
        : this.lang === 'ja' ? (plat.linkedId ? '歯車双塔' : '回転塔')
        : (plat.linkedId ? '톱니 쌍탑' : '회전탑');
    }
    return this.lang === 'en' ? (plat.axis === 'q' ? 'Depth Bridge' : 'Bridge')
      : this.lang === 'ja' ? (plat.axis === 'q' ? '縦浮橋' : '浮橋')
      : (plat.axis === 'q' ? '세로 부교' : '부교');
  }
}

export const i18n = new I18nManager();
