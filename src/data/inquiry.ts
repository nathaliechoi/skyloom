import { InquiryAnalysisResult } from '../types';

export interface DemoInquirySample {
  id: string;
  label: string;
  badge: string;
  rawText: string;
  fallbackAnalysis: InquiryAnalysisResult;
}

export const DEMO_INQUIRIES: DemoInquirySample[] = [
  {
    id: 'demo-hardshell',
    label: '德国户外 3L 硬壳冲锋衣询盘',
    badge: '户外/高客单',
    rawText: `Subject: RFQ - Men's 3L Alpine Shell Jacket (AW26)
Hi Team,
We are looking for a reliable technical outerwear factory for our AW26 collection.
Style: Men's 3L waterproof hardshell jacket with helmet-compatible hood & underarm pit zips.
Fabric: 70D 3-layer recycled nylon ripstop, 20,000mm / 15,000g, PFC-free DWR.
Construction: Fully seam-taped (13mm tape), YKK AquaGuard center front zipper.
Qty: 1,200 pcs across 3 colors (Black, Forest Green, Burnt Orange), sizes S-XXL.
Target price: FOB $46.00/pc.
Delivery: Ex-factory Aug 15.
Please advise your best quote, fabric lead time, and whether you have BSCI/GRS certificates.
Best regards,
Lukas | Senior Buyer, Munich`,
    fallbackAnalysis: {
      id: 'demo-res-1',
      title: '德国户外 3L 硬壳冲锋衣 RFQ（AW26）',
      rawText: 'Subject: RFQ - Men\'s 3L Alpine Shell Jacket (AW26)',
      summary: '高客单专业户外单，3色合计1200件（单色400件），面料与辅料要求高，目标价 FOB $46 偏紧需核实压胶工艺与回收料认证。',
      specs: [
        { item: '款式与结构', enDetail: 'Men’s 3L hardshell, helmet hood, pit zips', zhDetail: '男款三层压胶冲锋衣，兼容头盔风帽 + 腋下透气拉链', needsConfirm: false },
        { item: '主面料规格', enDetail: '70D 3L recycled nylon ripstop, 20K/15K, PFC-free DWR', zhDetail: '70D三层再生尼龙格子布，静水压20000/透湿15000，无氟防泼水', needsConfirm: true, note: '需确认膜类型（PU/ePTFE/TPU）、底布针织克重及是否强制要求 GRS TC 交易证' },
        { item: '压胶与拉链', enDetail: '13mm full seam tape, YKK AquaGuard CF zip', zhDetail: '全衣13mm窄压胶条 + YKK防水门襟拉链', needsConfirm: true, note: '需确认腋下和口袋拉链是否同样用 YKK AquaGuard，拉链差价约 $3.5-$5/件' },
        { item: '订单量与分色', enDetail: '1,200 pcs / 3 colors (avg 400/color), S-XXL', zhDetail: '总计1200件分3色（均色400件），S-XXL五码', needsConfirm: true, note: '3L再生贴合面料单色染整起订量常为1000米，400件约用680米，可能产生小缸费' },
        { item: '目标价与条款', enDetail: 'FOB $46.00 / Ex-factory Aug 15', zhDetail: '目标FOB 46美元，8月15日出厂', needsConfirm: true, note: '未注明起运港（FOB上海/宁波/厦门）及第三方测试费归属' },
      ],
      risks: [
        '400件/色做定制70D再生3L面料容易触发贴合厂/染厂 MCQ 小缸附加费，核价必须计入或建议选现货坯布。',
        'FOB $46 对真 YKK AquaGuard 全防水拉链 + 20K/15K 3L 属于偏紧目标价，务必先确认口袋/腋下拉链是否用普通防水拉链替代。',
        '客户提到 GRS 证书，需提前确认是仅看工厂 Scope Certificate 还是出货必须开具 GRS TC。',
      ],
      replyDraftEn: `Dear Lukas,

Thank you for your inquiry on the AW26 3L Alpine Shell Jacket. We specialize in technical seam-sealed outerwear and hold valid BSCI and GRS certifications.

Before we finalize our sharpest FOB quote and fabric timeline, could you kindly clarify 4 quick details?
1. Zippers: Are YKK AquaGuard zippers required only on the Center Front, or also on the chest/hand pockets and pit zips?
2. 3L Membrane & GRS TC: Do you prefer a PU or TPU membrane with 20D tricot backing, and will you require a GRS Transaction Certificate (TC) per shipment?
3. DWR Wash Standard: Could you confirm the required spray rating after 5 washes for PFC-free C0 DWR (e.g., ISO 4920 Grade 3 / 80 pts)?
4. Tech Pack & Port: Could you share the tech pack/size spec and confirm your preferred FOB port (Shanghai/Ningbo)?

Note on MOQ: For 400 pcs per color (~680m fabric), custom-dyed recycled 3L may carry a small-lot dyeing surcharge unless we use stock greige. We will show both options transparently in our quote.

Looking forward to your reply!

Best regards,
[Your Name]`,
      replyDraftZh: `亲爱的 Lukas：

感谢您的 AW26 3L 高山硬壳冲锋衣询盘。我们专精户外压胶功能服，并持有有效 BSCI 及 GRS 认证。

在为您核算最优 FOB 报价与面料交期前，麻烦确认以下 4 个细节：
1. 拉链配置：YKK AquaGuard 防水拉链是仅用于前门襟，还是胸袋/插袋及腋下透气拉链均需配置？
2. 膜材与 GRS TC：三层贴合您倾向 PU 还是 TPU 膜（配 20D 针织底布）？出货是否需要开具 GRS 交易证（TC）？
3. 无氟防泼水标准：请确认 C0 DWR 五次水洗后的防泼水等级要求（例如 ISO 4920 3级/80分）？
4. 工艺单与港口：麻烦发一下 Tech Pack 尺寸表，并确认期望的 FOB 起运港（上海/宁波）？

小单提示：单色 400 件（约 680 米布）定制染整再生 3L 可能产生小缸附加费，报价单中我们会透明列出现货坯布与定制染两种方案。

期待您的回复！`,
      createdAt: Date.now(),
    },
  },
  {
    id: 'demo-hoodie-ddp',
    label: '美国潮牌重磅卫衣 DDP 询盘',
    badge: '针织/小单快反',
    rawText: `Hey! We are a Los Angeles streetwear brand launching our Fall drop.
Looking for 500gsm heavyweight oversized boxy hoodies, 100% cotton French terry, pigment dyed with subtle sun-fade vintage wash, puff screen print on back + woven neck label.
Qty: 400 pcs total (200 Washed Charcoal, 200 Vintage Sage).
Can you quote DDP Los Angeles including custom polybags? Need samples in 10 days and bulk within 35 days.`,
    fallbackAnalysis: {
      id: 'demo-res-2',
      title: '美国洛杉矶潮牌 500GSM 炒色卫衣 DDP 询盘',
      rawText: 'Los Angeles streetwear brand 500gsm heavyweight oversized boxy hoodies DDP',
      summary: '典型欧美 DTC 潮牌小单快反：超重磅 500GSM 炒色做旧 + 发泡印花 + DDP 门到门，利润空间好但关税/水洗缸差/快交期风险高。',
      specs: [
        { item: '面料与克重', enDetail: '500GSM 100% Cotton French Terry', zhDetail: '500克全棉超重磅毛圈布', needsConfirm: true, note: '需确认 500GSM 是洗前还是洗后克重，以及是否配套同缸高克重罗纹（600G+）' },
        { item: '染整与水洗', enDetail: 'Pigment dyed + subtle sun-fade vintage wash', zhDetail: '涂料成衣染（炒色）+ 轻度日晒做旧洗', needsConfirm: true, note: '涂料染耐湿摩擦色牢度偏低且批次色差大，必须提前约定洗水公差与色牢度免责' },
        { item: '印花与辅料', enDetail: 'Puff screen print on back + woven neck label', zhDetail: '后背发泡丝印 + 织唛领标', needsConfirm: true, note: '需发 AI 矢量图确认印版色数及尺寸，发泡印耐高温烘干易开裂需注明洗护标' },
        { item: '贸易条款与包装', enDetail: 'DDP Los Angeles + custom polybags', zhDetail: 'DDP 洛杉矶门到门 + 定制胶袋', needsConfirm: true, note: '需确认精确邮编（ZIP Code）及走海派还是空派，美国纺织品关税变动快' },
      ],
      risks: [
        'DDP 洛杉矶包含美国高额服装进口关税及尾程派送，未拿邮编与运输方式（空派 vs 美森海派）前绝不能一口报死价。',
        '500GSM 全棉涂料炒色（Pigment Dye）天然存在车缝骨位泛白和缸差，必须提前发大货实拍让客户书面认可。',
        '35天含涂料染+发泡印+跨洋DDP海运极紧，海运本身就要 18-25 天，务必明确 35 天是指“出厂 Ex-Factory”还是“到门”。',
      ],
      replyDraftEn: `Hi there,

Thanks for reaching out! We make heavyweight 450–520GSM pigment-dyed hoodies for several US streetwear labels and would love to support your Fall drop.

To give you an accurate DDP Los Angeles quote and realistic timeline, could you please confirm:
1. Delivery Definition: Does the 35-day timeline mean Ex-Factory production time, or door-to-door arrival in LA? (Production takes ~22–25 days; express sea-DDP takes ~18 days, air-DDP ~7 days.)
2. Artwork & Print: Could you share the back puff-print artwork (size & color count) plus your custom polybag & woven label specs?
3. Pigment Dye Note: Pigment-dyed vintage wash naturally creates high-low seam fades and slight shade variation. Please confirm this authentic distressed effect is what you want.
4. Shipping Address: Please share your LA ZIP code and whether it's a commercial warehouse or residential address for exact DDP calculation.

We can turn around a proto sample in 10 days using our in-stock 500GSM 100% cotton French terry. Looking forward to your artwork!

Best,
[Your Name]`,
      replyDraftZh: `你好！

感谢联系！我们长期为多个美国潮牌生产 450–520 克重磅炒色卫衣，非常乐意支持你们的秋季上新。

为了给出准确的 DDP 洛杉矶报价和可靠交期，麻烦确认以下 4 点：
1. 交期定义：35 天是指工厂生产出货期，还是到洛杉矶仓库门到门时间？（生产约需 22–25 天；美森海派约 18 天，空派约 7 天。）
2. 图稿与辅料：麻烦发一下后背发泡印图稿（尺寸与颜色数），以及定制胶袋和织唛规格。
3. 炒色效果确认：涂料成衣染天然会呈现骨位磨白与轻微缸差，请确认这正是贵品牌想要的复古质感。
4. 收货地址：请提供洛杉矶邮编，以及是否为商业仓库地址，以便精准核算 DDP 运费与关税。

我们有 500 克全棉毛圈现货坯布，10 天内即可完成首版打样。期待您的图稿！`,
      createdAt: Date.now(),
    },
  },
  {
    id: 'demo-yoga-set',
    label: '澳洲 DTC 品牌无缝瑜伽套装询盘',
    badge: '运动/无缝瑜伽',
    rawText: `Hello,
We're an activewear startup in Sydney looking to produce a 2-piece seamless ribbed yoga set (sports bra + high-waisted leggings).
Fabric: Recycled nylon / spandex, buttery soft, 100% squat-proof, removable bra cups.
Colors: Espresso, Butter Yellow, Sage, Black.
Qty: 150 sets per color (600 sets total), sizes XS-XL.
Please quote FOB price, Santoni machine MOQ, and let us know if you offer custom heat-transfer care labels and logo.`,
    fallbackAnalysis: {
      id: 'demo-res-3',
      title: '澳洲悉尼品牌无缝坑条瑜伽两件套询盘',
      rawText: 'Sydney activewear startup 2-piece seamless ribbed yoga set Santoni',
      summary: '典型运动初创品牌 4 色 600 套无缝订单，需重点核对 Santoni 针筒分码 MOQ、浅黄（Butter Yellow）防透及再生锦纶染缸量。',
      specs: [
        { item: '款式配置', enDetail: 'Seamless ribbed sports bra + high-waisted leggings', zhDetail: '无缝坑条运动内衣 + 高腰瑜伽裤两件套，含可拆胸垫', needsConfirm: false },
        { item: '面料与功能', enDetail: 'Recycled nylon/spandex, buttery soft, squat-proof', zhDetail: '再生锦纶/氨纶，裸感柔软，100%防透', needsConfirm: true, note: '奶油黄（Butter Yellow）做无缝坑条撑开后极易透底，需实测克重与消光纱' },
        { item: '分色与分码MOQ', enDetail: '4 colors x 150 sets (XS-XL, 5 sizes)', zhDetail: '4色每色150套，5个尺码均摊每码仅30件', needsConfirm: true, note: 'Santoni 无缝机不同码需换针筒，单色单码30件通常低于无缝厂常规起订量' },
        { item: '热转印标与Logo', enDetail: 'Custom heat-transfer care labels & logo', zhDetail: '定制烫标洗水标与反光/硅胶Logo', needsConfirm: true, note: '高弹无缝面料必须用高弹耐拉伸烫标，否则一拉就裂' },
      ],
      risks: [
        '每色 150 套分 5 个码（XS-XL），等于每码仅 30 套，Santoni 调机损耗大，需确认是否收开机费或建议合并为 S/M/L 三码。',
        'Butter Yellow 浅黄色无缝坑条在深蹲拉伸后透底风险极高，必须先打色纱/白坯实测再接单。',
        '再生锦纶（Recycled Nylon）色纱订纺量高，150 套/色建议改为白坯成衣染（Garment Dyed），色差与起订量更可控。',
      ],
      replyDraftEn: `Hi there,

Thank you for your inquiry! We operate Santoni seamless knitting machines and produce ribbed yoga sets for several Australian activewear brands.

We can definitely support custom high-stretch heat-transfer logos and care labels (crack-resistant on 4-way stretch fabric). Before quoting exact FOB pricing, here are 3 practical points to align on:
1. Size Range & Machine MOQ: At 150 sets/color across 5 sizes (XS–XL), each size averages 30 pcs. To avoid machine-changeover surcharges on Santoni cylinders, would you consider starting with 3 core sizes (S, M, L) or 200 sets/color?
2. Butter Yellow Opacity: Light shades in ribbed seamless can thin out when stretched. We recommend using full-dull high-density nylon yarn (260–280GSM) and testing squat-proofness on the first strike-off.
3. Recycled Nylon Route: For 150 sets/color, garment-dyeing recycled nylon greige is much faster and lower MOQ than yarn-dyed. Could you confirm if garment-dyed seamless works for your brand?

Please share any reference photos or size charts so we can send a tailored quote within 24 hours.

Warm regards,
[Your Name]`,
      replyDraftZh: `你好！

感谢询盘！我们自有 Santoni 无缝圆机，长期为多家澳洲运动品牌生产无缝坑条瑜伽套装。

我们可以提供专用于高弹无缝面料的抗拉伸热转印 Logo 和洗水烫标。在为您提供精准 FOB 报价前，有 3 个实操细节先对齐：
1. 尺码与机器 MOQ：每色 150 套分 5 码（XS–XL）平均每码仅 30 件，无缝机换针筒损耗较高。为避免开机附加费，首单可否缩减为 3 个核心码（S/M/L）或调整为 200 套/色？
2. 奶油黄防透测试：浅色坑条在深蹲拉伸时易透，我们建议采用 260–280 克全消光高密锦纶纱，并在首样阶段实测防透。
3. 再生锦纶工艺：单色 150 套更适合用再生锦纶白坯成衣染（Garment-dyed），交期更快且起订量低，请确认是否可行？

麻烦发一下参考款图或尺码表，我们 24 小时内给您发详细报价。`,
      createdAt: Date.now(),
    },
  },
];

export interface ChecklistCategory {
  id: string;
  name: string;
  badge: string;
  items: Array<{
    id: string;
    zh: string;
    en: string;
    critical?: boolean;
  }>;
}

export const CATEGORY_CHECKLISTS: ChecklistCategory[] = [
  {
    id: 'chk-knit',
    name: '针织卫衣 / T恤',
    badge: 'Knitwear',
    items: [
      { id: 'k1', zh: '确认克重（GSM）是洗前还是洗后，约定 ±5% 公差', en: 'Confirm pre-wash vs. post-wash GSM (±5% tolerance)', critical: true },
      { id: 'k2', zh: '确认纱支工艺：精梳棉（Combed）还是普梳棉（Carded）', en: 'Confirm Combed vs. Carded yarn quality' },
      { id: 'k3', zh: '确认配套罗纹（Ribbing）是否同缸染、是否含氨纶防松垮', en: 'Confirm DTM rib with Spandex for neck/cuff recovery', critical: true },
      { id: 'k4', zh: '确认水洗缩水率与扭度（Spirality ≤ 3%）标准', en: 'Confirm shrinkage & spirality standard (≤ 3%)' },
      { id: 'k5', zh: '深浅拼色或重酵洗前确认防串色与色牢度等级', en: 'Verify color staining & wet rubbing fastness for contrast/washed styles', critical: true },
      { id: 'k6', zh: '印花图稿确认丝印/发泡/数码印尺寸、色数及耐水洗要求', en: 'Confirm print technique, Pantone colors & wash durability' },
    ],
  },
  {
    id: 'chk-woven',
    name: '梭织衬衫 / 外套',
    badge: 'Woven',
    items: [
      { id: 'w1', zh: '确认经纬密度（Yarn Count & Density）与缩水预缩处理', en: 'Confirm yarn count, thread density & pre-shrunk finish', critical: true },
      { id: 'w2', zh: '确认领子、门襟粘合衬（Interlining）克重及洗后不起泡', en: 'Verify fusible interlining bond strength after wash', critical: true },
      { id: 'w3', zh: '确认接缝滑移（Seam Slippage）与撕裂强力测试', en: 'Check seam slippage & tear strength on lightweight wovens' },
      { id: 'w4', zh: '格纹/条纹面料确认是否需要门襟、侧缝、口袋全对格（Plaid Matching）', en: 'Confirm plaid/stripe matching requirement (affects consumption +10-15%)', critical: true },
      { id: 'w5', zh: '确认纽扣拉力测试（Button Pull Test）及备扣（Spare Button）数量', en: 'Confirm button pull test & spare button placement' },
      { id: 'w6', zh: '里布（Lining）确认防静电与透气要求，避免滑丝', en: 'Confirm anti-static lining & seam allowance overlock' },
    ],
  },
  {
    id: 'chk-outdoor',
    name: '户外冲锋衣 / 羽绒服',
    badge: 'Outdoor & Down',
    items: [
      { id: 'o1', zh: '确认静水压（mm）与透湿率（g/m²/24h）为洗前还是 5 洗后指标', en: 'Confirm Hydrostatic Head & MVTR before/after 5 washes', critical: true },
      { id: 'o2', zh: '确认 DWR 是否强制要求无氟 C0（PFC-free）及洗后防泼水等级', en: 'Confirm PFC-free C0 DWR & spray rating after wash', critical: true },
      { id: 'o3', zh: '确认压胶条宽度（13mm/15mm/20mm）及压胶范围（全压/关键部位）', en: 'Confirm seam tape width & full vs. critical seam sealing' },
      { id: 'o4', zh: '确认拉链品牌（YKK AquaGuard / SBS）及防水拉链覆盖位置', en: 'Confirm waterproof zipper brand & exact pocket/pit-zip scope', critical: true },
      { id: 'o5', zh: '羽绒服确认绒种、含绒量、蓬松度（IDFB/EN标准）及每码充绒克重表', en: 'Confirm down ratio, fill power test standard & fill weight by size', critical: true },
      { id: 'o6', zh: '确认是否需要 RDS 交易证书（TC）及滚筒防钻绒测试', en: 'Verify RDS TC requirement & down-proof tumbling test' },
    ],
  },
  {
    id: 'chk-denim',
    name: '牛仔环保水洗',
    badge: 'Denim & Wash',
    items: [
      { id: 'd1', zh: '确认牛仔盎司（oz）、弹力回复率及洗前/洗后门幅缩率', en: 'Confirm denim oz weight, stretch recovery & shrinkage', critical: true },
      { id: 'd2', zh: '确认是否禁用高锰酸钾（PP Spray）与喷砂，是否需 EIM 环保评分', en: 'Confirm PP-spray/sandblasting ban & target EIM score', critical: true },
      { id: 'd3', zh: '确认大货水洗色档卡（A/B/C Shade Band）接受范围', en: 'Lock A/B/C wash shade band tolerance prior to bulk', critical: true },
      { id: 'd4', zh: '确认撞钉、工字扣是否需无镍（Nickel-free）过检针防锈', en: 'Verify nickel-free, rust-proof & needle-detector-safe trims' },
      { id: 'd5', zh: '确认洗后扭骨（Leg Twist）公差及口袋布沾色控制', en: 'Check leg twist tolerance & pocket bag indigo staining' },
      { id: 'd6', zh: '确认皮牌（Leather/Jacron Patch）耐水洗不变形不掉色', en: 'Confirm washable patch durability through enzyme/stone wash' },
    ],
  },
  {
    id: 'chk-active',
    name: '运动瑜伽 / 无缝',
    badge: 'Active & Seamless',
    items: [
      { id: 'a1', zh: '浅色瑜伽裤强制实测强光下深蹲防透（Squat-proof）', en: 'Conduct studio-light squat-proof test on light shades', critical: true },
      { id: 'a2', zh: '确认氨纶品质（正品莱卡/高弹氨纶）及拉伸回弹率', en: 'Confirm spandex grade (LYCRA®/equivalent) & recovery rate', critical: true },
      { id: 'a3', zh: '确认四针六线（Flatlock）或超声波无痕贴合（Bonding）部位', en: 'Confirm Flatlock vs. Faux Flatlock or Ultrasonic Bonding seams' },
      { id: 'a4', zh: '无缝圆机确认按针筒尺码核算的 MOQ 及开机费', en: 'Verify Santoni seamless MOQ per cylinder size & setup fee', critical: true },
      { id: 'a5', zh: '确认高弹防裂热转印标、胸垫（Bra Cup）厚薄与防跑杯结构', en: 'Verify stretch-resistant heat transfers & bra cup spec' },
      { id: 'a6', zh: '确认吸湿排汗、防晒 UPF50+ 或抗菌助剂是否需挂吊牌认证', en: 'Confirm functional finish test reports (wicking/UPF/anti-odor)' },
    ],
  },
  {
    id: 'chk-general',
    name: '通用核价与出货风控',
    badge: 'Costing & QC',
    items: [
      { id: 'g1', zh: '确认贸易术语（FOB 起运港 / EXW / DDP 邮编与关税归属）', en: 'Lock Incoterms (FOB port / DDP ZIP & duty liability)', critical: true },
      { id: 'g2', zh: '确认付款方式（30/70 T/T、即期 L/C）及报价有效期', en: 'Confirm payment terms & quote validity window', critical: true },
      { id: 'g3', zh: '确认验货标准（AQL 2.5 Major / 4.0 Minor）及第三方验货费归属', en: 'Align AQL 2.5/4.0 standard & inspection fee responsibility', critical: true },
      { id: 'g4', zh: '确认包装方式（单色单码 Solid vs 混色混码 Assorted）与箱规限重', en: 'Confirm Solid vs. Assorted packing ratio & carton weight cap' },
      { id: 'g5', zh: '确认水洗标、成分标、原产国标（Made in China）符合目的国法规', en: 'Verify care/content/COO label compliance for destination market' },
      { id: 'g6', zh: '确认大货前必须签字封存 PP Sample 与 Lab Dip 才启动裁剪', en: 'Hold bulk cutting until written PP sample & Lab Dip approval', critical: true },
    ],
  },
];
