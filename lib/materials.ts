export interface MaterialDef {
  id: string;
  label: string;
  category: string;
  description: string;
  keywords: string[];
}

export const MATERIALS: MaterialDef[] = [
  {
    id: 'Fabric004_1K-JPG',
    label: '深色编织布',
    category: 'fabric',
    description: '深炭灰近黑色编织布料，表面呈立体的篮纹交叉编织结构，哑光柔软，规律的凹凸纹理，现代沉稳低调',
    keywords: ['深色布', '黑色布', '炭灰布', '编织布', '篮纹', '哑光', '柔软', '厚实', '沉稳', 'dark fabric', 'black fabric', 'woven', 'basketweave', 'charcoal', 'matte'],
  },
  {
    id: 'Fabric025_1K-JPG',
    label: '橄榄绿布料',
    category: 'fabric',
    description: '橄榄绿与黄褐色相间的罗纹布料，表面有细密竖向条纹，呈方块拼接的编织排列，质感粗犷自然，复古田园风',
    keywords: ['橄榄绿', '黄褐布', '罗纹布', '灯芯绒', '条纹布', '粗布', '麻布', '复古', '自然', '田园', 'olive', 'khaki', 'ribbed', 'corduroy', 'woven', 'rustic', 'green fabric'],
  },
  {
    id: 'Granite002A_2K-JPG',
    label: '花岗岩',
    category: 'stone',
    description: '浅灰至中灰色花岗岩，表面布满黑白灰三色细密颗粒斑点，哑光粗糙，厚重坚硬，自然矿物质感强',
    keywords: ['花岗岩', '麻石', '石材', '岩石', '浅灰', '颗粒', '斑点', '粗糙', '坚硬', 'granite', 'stone', 'rock', 'speckled', 'gray', 'rough'],
  },
  {
    id: 'Grass005_2K-JPG',
    label: '草地',
    category: 'nature',
    description: '草绿色草坪纹理，表面由密集细短草叶构成，自然有机，柔软蓬松，充满户外生命力',
    keywords: ['草', '草地', '草坪', '绿色', '植物', '自然', '户外', '蓬松', 'grass', 'lawn', 'green', 'nature', 'outdoor', 'turf'],
  },
  {
    id: 'Leather008_2K-JPG',
    label: '黑色鳄纹皮革',
    category: 'leather',
    description: '黑色鳄鱼纹压花皮革，表面布满立体的鳞片状裂纹格纹，哑光中带轻微高光，硬朗奢华，异域而高级',
    keywords: ['鳄鱼纹', '鳄纹皮', '黑色皮革', '黑皮', '压花皮', '鳞片', '爬虫纹', '蛇纹', '奢华', '硬朗', 'black leather', 'crocodile', 'alligator', 'embossed', 'scales', 'exotic', 'reptile'],
  },
  {
    id: 'Leather036D_1K-JPG',
    label: '红色皮革',
    category: 'leather',
    description: '鲜艳的正红色皮革，表面有细微斑驳的绒面/磨砂质感，哑光柔和，热情张扬，复古而醒目',
    keywords: ['红色', '正红', '大红', '红皮革', '红皮', '绒面', '麂皮', '鲜艳', '热情', '醒目', 'red leather', 'scarlet', 'crimson', 'suede', 'vibrant', 'bold'],
  },
  {
    id: 'Leather037_2K-JPG',
    label: '棕色皮革',
    category: 'leather',
    description: '栗棕色（干邑色）光面皮革，表面平滑细腻，色泽饱满温暖，有轻微自然皮纹，经典优雅，轻奢质感',
    keywords: ['棕色皮革', '栗色', '干邑色', '红棕皮', '焦糖色', '真皮', '光滑', '经典', '优雅', '奢华', 'brown leather', 'cognac', 'chestnut', 'tan leather', 'smooth', 'luxury'],
  },
  {
    id: 'Marble012_2K-JPG',
    label: '大理石',
    category: 'stone',
    description: '浅灰蓝色大理石，表面有淡灰色云雾状纹路与细微裂纹，质感细腻略带哑光，冷静高级，自然石材感',
    keywords: ['大理石', '灰色大理石', '云石', '纹路', '灰蓝', '冷色', '高级', '石材', 'marble', 'gray marble', 'veined', 'stone', 'cool', 'luxury'],
  },
  {
    id: 'Metal008_2K-JPG',
    label: '做旧金属',
    category: 'metal',
    description: '暖棕褐色做旧金属板，表面布满细密划痕与磨损斑点，哑光陈旧，复古工业感，岁月痕迹明显',
    keywords: ['做旧金属', '磨损金属', '划痕', '旧铜板', '棕褐金属', '复古', '工业', '陈旧', 'worn metal', 'scratched metal', 'aged metal', 'distressed', 'industrial', 'tan metal'],
  },
  {
    id: 'Metal009_2K-JPG',
    label: '拉丝金属',
    category: 'metal',
    description: '银灰色拉丝金属，表面有细密水平方向的拉丝纹理，哑光柔和反光，现代简约，冷峻工业科技感',
    keywords: ['拉丝金属', '拉丝钢', '拉丝铝', '银色', '银灰', '哑光金属', '工业', '现代', '科技', 'brushed metal', 'brushed steel', 'silver', 'satin metal', 'industrial', 'modern'],
  },
  {
    id: 'Metal035_2K-JPG',
    label: '红铜',
    category: 'metal',
    description: '暖橙红色紫铜（红铜）金属，表面平滑均匀带极轻微划痕，柔和金属光泽，温暖奢华，复古而典雅',
    keywords: ['红铜', '紫铜', '铜', '橙红金属', '暖铜', '光滑铜', '奢华', '温暖', 'copper', 'reddish copper', 'warm metal', 'orange metal', 'smooth copper', 'polished copper'],
  },
  {
    id: 'Metal048A_1K-JPG',
    label: '浅金金属',
    category: 'metal',
    description: '浅鹅黄色金属表面，质感平滑细腻略带哑光，色调柔和温暖，轻盈明亮，简约淡雅',
    keywords: ['浅金', '鹅黄', '淡黄金属', '香槟金', '浅黄', '柔和金属', '明亮', '淡雅', 'pale gold', 'light gold', 'champagne', 'soft yellow metal', 'cream metal'],
  },
  {
    id: 'Metal058C_2K-JPG',
    label: '青铜绿锈',
    category: 'metal',
    description: '青绿色铜绿锈蚀金属，表面布满斑驳的青绿与灰褐氧化痕迹，做旧粗糙，古朴沧桑，仿佛历经千年的青铜器',
    keywords: ['青铜', '青铜器', '铜绿', '绿锈', '铜锈', '做旧铜', '古铜', '氧化', '沧桑', '复古', '斑驳', 'bronze', 'verdigris', 'patina', 'oxidized copper', 'teal', 'aged bronze', 'antique', 'weathered copper'],
  },
  {
    id: 'Metal063_2K-JPG',
    label: '风化钢',
    category: 'metal',
    description: '灰蓝色风化钢板，表面哑光，散布橙褐色锈斑与氧化痕迹，沉稳冷峻，硬朗工业，饱经风霜',
    keywords: ['风化钢', '钢板', '灰钢', '旧钢', '锈斑', '灰蓝金属', '哑光金属', '工业', '冷峻', '硬朗', 'weathered steel', 'gray steel', 'rusted steel', 'rust spots', 'industrial', 'matte metal'],
  },
  {
    id: 'Tiles012_2K-JPG',
    label: '黑白棋盘砖',
    category: 'stone',
    description: '黑白相间的方形大理石棋盘地砖，黑白格交替排列，表面有大理石纹路与柔和反光，经典复古，强烈对比',
    keywords: ['棋盘砖', '黑白格', '方砖', '瓷砖', '大理石砖', '国际象棋格', '复古', '对比', '格子', 'checkerboard', 'black and white tiles', 'marble tile', 'chessboard', 'classic', 'grid'],
  },
  {
    id: 'Wood051_2K-JPG',
    label: '深色木材',
    category: 'wood',
    description: '深棕色木材（近黑檀/胡桃色），木纹清晰流畅，纹路较宽呈波浪状，哑光质感，沉稳成熟，高端家具感',
    keywords: ['深色木', '黑檀', '胡桃木', '深棕木', '波浪木纹', '沉稳', '高端', 'dark wood', 'walnut', 'espresso wood', 'wenge', 'hardwood', 'wavy grain'],
  },
  {
    id: 'Wood076_2K-JPG',
    label: '胡桃木',
    category: 'wood',
    description: '中深红棕色胡桃木，木纹细腻笔直呈竖向排列，质感温润厚实，沉稳典雅，经典实木家具感',
    keywords: ['胡桃木', '红棕木', '中棕木', '实木', '直木纹', '温润', '典雅', '经典', 'walnut', 'reddish brown wood', 'medium wood', 'straight grain', 'timber'],
  },
  {
    id: 'Wood094_2K-JPG',
    label: '浅色木材',
    category: 'wood',
    description: '浅米黄色原木（桦木/榉木），木纹细腻自然，色泽清新明亮，温暖柔和，北欧简约风格',
    keywords: ['浅木', '原木', '桦木', '榉木', '白橡', '米黄木', '自然', '明亮', '北欧', '清新', 'light wood', 'birch', 'beech', 'pale wood', 'blonde wood', 'natural', 'scandinavian'],
  },
  {
    id: 'ChristmasTreeOrnament002_1K-JPG',
    label: '绿色星星图案',
    category: 'fabric',
    description: '翠绿色背景上点缀白色横条纹，条纹中整齐排列着绿色五角星，圣诞节日气氛浓郁，活泼喜庆，装饰图案感强',
    keywords: ['绿色', '星星', '五角星', '圣诞', '节日', '条纹', '喜庆', '装饰', '图案', '可爱', 'green', 'stars', 'christmas', 'festive', 'pattern', 'holiday', 'decorative', 'cute'],
  },
  {
    id: 'ChristmasTreeOrnament019_1K-JPG',
    label: '镭射全息',
    category: 'metal',
    description: '蓝紫色调的镭射全息材质，表面有青色与品红色的斜向渐变条纹，闪烁炫彩，未来科技感，迷幻潮流，赛博朋克',
    keywords: ['镭射', '全息', '炫彩', '幻彩', '彩虹色', '紫色', '蓝紫', '斜纹', '未来', '科技', '潮流', '赛博朋克', 'holographic', 'iridescent', 'laser', 'rainbow', 'futuristic', 'purple', 'neon', 'cyberpunk'],
  },
  {
    id: 'CorrugatedSteel008A_1K-JPG',
    label: '黄绿波纹钢',
    category: 'metal',
    description: '亮黄绿色（荧光黄）喷漆波纹钢板，表面有横向波纹起伏和成排的小螺钉铆点，工业明快，醒目活力，年轻张扬',
    keywords: ['波纹钢', '瓦楞钢', '波纹板', '黄绿', '荧光黄', '亮黄', '螺钉', '铆钉', '工业', '醒目', '活力', 'corrugated steel', 'ribbed metal', 'yellow green', 'lime', 'rivets', 'industrial', 'bright'],
  },
  {
    id: 'Fabric048_1K-JPG',
    label: '白色绗缝布',
    category: 'fabric',
    description: '纯白色绗缝/夹棉布料，表面呈方格状鼓起的填充结构，柔软蓬松，温暖舒适，羽绒被或软包沙发质感',
    keywords: ['绗缝', '夹棉', '白色布', '软包', '方格填充', '羽绒', '蓬松', '柔软', '舒适', '温暖', 'quilted', 'padded', 'white fabric', 'puffy', 'down', 'soft', 'cushioned', 'cozy'],
  },
  {
    id: 'Lava004_1K-JPG',
    label: '熔岩',
    category: 'default',
    description: '炽热流动的熔岩，橙红与金黄交织，间布暗色裂纹和波浪状流纹，灼热发光，火山岩浆质感，强烈而危险，充满能量',
    keywords: ['熔岩', '岩浆', '火山', '橙红', '火焰', '炽热', '流动', '裂纹', '发光', '能量', '危险', 'lava', 'magma', 'volcanic', 'molten', 'fiery', 'orange', 'glowing', 'hot', 'fire'],
  },
  {
    id: 'PaintedMetal004_1K-JPG',
    label: '红色做旧漆面',
    category: 'metal',
    description: '鲜红色喷漆金属，表面布满银灰色划痕、刮蹭和掉漆斑块，做旧磨损严重，复古工业，斑驳沧桑，街头粗犷',
    keywords: ['红色漆面', '喷漆金属', '划痕', '掉漆', '做旧', '磨损', '斑驳', '红色金属', '工业', '街头', 'red paint', 'painted metal', 'scratched', 'distressed', 'worn', 'peeling', 'industrial', 'grunge'],
  },
  {
    id: 'PaintedMetal017_1K-JPG',
    label: '警示标牌',
    category: 'metal',
    description: '做旧的白色金属警示牌，表面布满锈斑，印有红色椭圆和"DANGER DO NOT ENTER"黑色警示文字，复古工业警告标识，粗犷硬核',
    keywords: ['警示牌', '标牌', '警告', '危险', '标志', '锈迹', '工业标牌', '复古标志', '硬核', 'danger', 'warning sign', 'danger sign', 'do not enter', 'rusty sign', 'industrial', 'signage'],
  },
  {
    id: 'Rock064_1K-JPG',
    label: '青苔石墙',
    category: 'stone',
    description: '灰色石块砌成的古墙，石缝间生长着青绿色苔藓，斑驳粗糙，自然野趣，古朴沧桑，历经岁月，废墟感',
    keywords: ['石墙', '石块', '苔藓', '青苔', '砌石', '灰石', '粗糙', '古朴', '自然', '废墟', 'mossy', 'stone wall', 'cobblestone', 'moss', 'rock', 'weathered', 'rustic', 'gray stone', 'ruins'],
  },
  {
    id: 'Tiles077_1K-JPG',
    label: '波浪纹瓷砖',
    category: 'stone',
    description: '米白与墨绿色相间的竖向波浪纹瓷砖，蜿蜒起伏呈连续S形曲线，复古摩登，对比鲜明，大理石质感，艺术装饰',
    keywords: ['波浪砖', '波浪纹', '曲线砖', '米白', '墨绿', '竖纹', '复古砖', '摩登', '大理石砖', '艺术', 'wavy tiles', 'serpentine', 'cream', 'dark green', 'retro', 'marble tile', 'curved pattern', 'art deco'],
  },
  {
    id: 'Tiles081_1K-JPG',
    label: '几何圆弧瓷砖',
    category: 'stone',
    description: '米白与墨绿色拼接的几何瓷砖，由四分之一圆弧组成圆形与四角星图案，中世纪现代风，规整对称，复古摩登，大理石质感',
    keywords: ['几何砖', '圆弧砖', '圆形图案', '四角星', '米白', '墨绿', '拼花砖', '复古', '中世纪现代', '对称', 'geometric tiles', 'circles', 'mid-century', 'cream', 'dark green', 'mosaic', 'retro'],
  },
];

export function getMaterialPath(id: string, map: 'Color' | 'Roughness' | 'NormalGL') {
  return `/materials/${id}/${id}_${map}.jpg`;
}
