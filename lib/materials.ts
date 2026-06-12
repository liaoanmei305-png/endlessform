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
    label: '编织布料',
    category: 'fabric',
    description: '米白色编织布料，表面有细密的交叉纹路，质感柔软，光线下呈现轻微的凹凸感，北欧风格，温暖自然',
    keywords: ['布', '织物', '编织', '棉', '亚麻', '柔软', '温暖', 'fabric', 'woven', 'textile', 'soft'],
  },
  {
    id: 'Fabric025_1K-JPG',
    label: '深色布料',
    category: 'fabric',
    description: '深灰色或深蓝色细腻布料，表面纹理均匀细密，哑光质感，低调沉稳，适合现代简约风格',
    keywords: ['深色布', '深灰布', '哑光织物', '沉稳', 'dark fabric', 'matte textile'],
  },
  {
    id: 'Granite002A_2K-JPG',
    label: '花岗岩',
    category: 'stone',
    description: '深灰色花岗岩，表面布满黑白灰三色细密颗粒，哑光粗糙，厚重坚硬，自然矿物感强',
    keywords: ['花岗岩', '石材', '岩石', '粗糙', '深灰', '颗粒', 'granite', 'stone', 'rock', 'rough'],
  },
  {
    id: 'Grass005_2K-JPG',
    label: '草地',
    category: 'nature',
    description: '翠绿色草地纹理，表面由密集细短草茎构成，自然有机，生命力强，户外感十足',
    keywords: ['草', '绿色', '植物', '自然', '户外', 'grass', 'green', 'nature', 'outdoor'],
  },
  {
    id: 'Leather008_2K-JPG',
    label: '棕色皮革',
    category: 'leather',
    description: '中棕色光面皮革，表面细腻光滑，有轻微光泽，皮纹若隐若现，经典优雅，轻奢质感',
    keywords: ['皮革', '棕色', '真皮', '光滑', '皮质', '奢华', 'leather', 'brown', 'smooth', 'luxury'],
  },
  {
    id: 'Leather036D_1K-JPG',
    label: '深色皮革',
    category: 'leather',
    description: '深棕近黑色皮革，表面有明显皮纹，哑光质感，厚实耐用，复古工业风，男性气质强',
    keywords: ['深色皮', '黑皮', '复古皮革', '工业风', '皮纹', 'dark leather', 'vintage', 'industrial'],
  },
  {
    id: 'Leather037_2K-JPG',
    label: '浅色皮革',
    category: 'leather',
    description: '米色或浅棕色皮革，表面柔和细腻，有自然皮纹，光泽温润，简约现代，轻盈精致',
    keywords: ['浅色皮', '米色皮', '白皮', '轻盈', '精致', 'light leather', 'beige', 'cream leather'],
  },
  {
    id: 'Marble012_2K-JPG',
    label: '大理石',
    category: 'stone',
    description: '白色大理石，表面有灰色流线型纹路，光滑细腻，高光反射，高级冷静，奢华建筑感',
    keywords: ['大理石', '白色', '纹路', '光滑', '高级', '冷', 'marble', 'white', 'luxury', 'vein', 'polished'],
  },
  {
    id: 'Metal008_2K-JPG',
    label: '拉丝金属',
    category: 'metal',
    description: '银灰色拉丝金属，表面有细密平行纹路，哑光质感，工业感强，现代科技风，坚硬冷峻',
    keywords: ['拉丝金属', '拉丝钢', '银色', '工业', '科技', '哑光金属', 'brushed metal', 'steel', 'industrial'],
  },
  {
    id: 'Metal009_2K-JPG',
    label: '抛光金属',
    category: 'metal',
    description: '高度抛光的镜面金属，强烈反光，银色光亮，表面几乎无纹理，现代极简，未来感十足',
    keywords: ['镜面', '抛光', '反光', '光亮', '银色', '未来', 'polished metal', 'mirror', 'reflective', 'shiny'],
  },
  {
    id: 'Metal035_2K-JPG',
    label: '生锈金属',
    category: 'metal',
    description: '橙红色锈迹金属，表面粗糙不均，有明显氧化痕迹，斑驳做旧，复古工业感，岁月沧桑',
    keywords: ['锈', '生锈', '做旧', '复古', '旧金属', '氧化', 'rust', 'rusty', 'aged', 'vintage', 'oxidized'],
  },
  {
    id: 'Metal048A_1K-JPG',
    label: '网格金属',
    category: 'metal',
    description: '银色金属网格或穿孔板，表面规则排列圆孔或菱形孔，轻盈透气，现代工业，结构感强',
    keywords: ['网格', '穿孔', '金属网', '孔洞', 'mesh', 'perforated', 'grid', 'metal grid'],
  },
  {
    id: 'Metal058C_2K-JPG',
    label: '深色金属',
    category: 'metal',
    description: '深灰近黑色金属，表面有细微纹理，哑光沉稳，低调高级，科技感与力量感并存',
    keywords: ['黑色金属', '深灰金属', '哑黑', '沉稳', 'dark metal', 'black metal', 'matte black'],
  },
  {
    id: 'Metal063_2K-JPG',
    label: '金色金属',
    category: 'metal',
    description: '金黄色金属，表面有轻微纹理，温暖光泽，奢华优雅，轻奢风格，介于黄金与黄铜之间',
    keywords: ['金色', '黄金', '黄铜', '铜', '奢华', '金属光泽', 'gold', 'golden', 'brass', 'copper', 'luxury'],
  },
  {
    id: 'Tiles012_2K-JPG',
    label: '瓷砖',
    category: 'stone',
    description: '白色或浅灰色方形瓷砖，砖缝清晰，表面光滑反光，干净整洁，现代简约，卫浴或厨房质感',
    keywords: ['瓷砖', '砖', '方格', '白色', '光滑', '整洁', 'tile', 'ceramic', 'grid', 'white', 'clean'],
  },
  {
    id: 'Wood051_2K-JPG',
    label: '深色木材',
    category: 'wood',
    description: '深棕色木材，木纹清晰流畅，纹路较宽，哑光质感，沉稳成熟，中式或北欧高端家具感',
    keywords: ['深木', '胡桃木', '深棕木', '木纹', '沉稳', 'dark wood', 'walnut', 'hardwood'],
  },
  {
    id: 'Wood076_2K-JPG',
    label: '浅色木材',
    category: 'wood',
    description: '浅黄色木材，木纹细腻均匀，清新自然，温暖明亮，北欧风格，橡木或桦木质感',
    keywords: ['浅木', '橡木', '桦木', '原木', '自然', '温暖', 'light wood', 'oak', 'birch', 'natural'],
  },
  {
    id: 'Wood094_2K-JPG',
    label: '中性木材',
    category: 'wood',
    description: '中棕色木材，木纹清晰有力，纹路笔直，质感厚实，经典百搭，温润自然',
    keywords: ['木材', '木头', '实木', '棕色木', '经典', 'wood', 'timber', 'brown wood', 'classic'],
  },
];

export function getMaterialPath(id: string, map: 'Color' | 'Roughness' | 'NormalGL') {
  return `/materials/${id}/${id}_${map}.jpg`;
}
