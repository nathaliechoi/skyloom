import { GlossaryCategoryId, TermCard } from '../types';
import { GLOSSARY_PART_1 } from './glossaryPart1';
import { GLOSSARY_PART_2 } from './glossaryPart2';

export interface GlossaryCategoryMeta {
  id: GlossaryCategoryId;
  label: string;
  shortLabel: string;
  desc: string;
}

export const GLOSSARY_CATEGORIES: GlossaryCategoryMeta[] = [
  { id: 'all', label: '全部分类', shortLabel: '全部', desc: '全品类 95+ 核心外贸词卡' },
  { id: 'styles', label: '全品类款式', shortLabel: '款式', desc: '卫衣/外套/裤装/针梭织款式名' },
  { id: 'fabrics', label: '面料与测试', shortLabel: '面料测试', desc: 'GSM/纱支/成分/色牢度/缩水' },
  { id: 'fit_parts', label: '成衣部位版型', shortLabel: '部位版型', desc: 'HPS/POM/袖窿/浪长/推码公差' },
  { id: 'sewing_craft', label: '车缝特种工艺', shortLabel: '车缝工艺', desc: '四针六线/打枣/SPI/印花烫标' },
  { id: 'outdoor_down', label: '户外冲锋衣/羽绒', shortLabel: '户外羽绒', desc: '3L压胶/静水压/C0无氟/蓬松度RDS' },
  { id: 'denim_wash', label: '牛仔环保水洗', shortLabel: '牛仔水洗', desc: '赤耳/激光/臭氧/EIM评分/扭骨' },
  { id: 'active_seamless', label: '运动瑜伽无缝', shortLabel: '运动无缝', desc: '四面弹/防透/Santoni/热熔贴合' },
  { id: 'costing_docs', label: '打样核价单证', shortLabel: '核价单证', desc: 'BOM/FOB/DDP/PP样/Lab Dip/LC' },
  { id: 'bulk_aql', label: '大货AQL品控', shortLabel: '大货AQL', desc: 'AQL 2.5/TNA/四分制/缸差/CAPA' },
];

export const QUICK_TAGS: string[] = [
  'GSM',
  'FOB',
  'DDP',
  'MOQ',
  'PP Sample',
  'Lab Dip',
  'AQL',
  '3L',
  'DWR',
  'Fill Power',
  'Ozone',
  'Squat-Proof',
  'Flatlock',
  'Shade Band',
];

export const BUILTIN_TERMS: TermCard[] = [...GLOSSARY_PART_1, ...GLOSSARY_PART_2];
