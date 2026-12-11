import { RoleplayScenario } from '../types';

export const NEGOTIATION_STAGES = [
  { id: 0, label: '破冰摸底', en: 'Discovery' },
  { id: 1, label: '规格确认', en: 'Tech Spec' },
  { id: 2, label: '报价MOQ', en: 'Price & MOQ' },
  { id: 3, label: '打样交期', en: 'Sample & TNA' },
  { id: 4, label: '验货风控', en: 'QC & Terms' },
  { id: 5, label: '成交收口', en: 'Closing' },
];

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'sc-price-moq',
    title: '买手压价 15% 与 MOQ 博弈',
    buyerRole: '美国潮牌采购总监 (Streetwear Buyer)',
    category: '核价谈判',
    difficulty: '进阶',
    openingBuyerEn:
      'Hi, thanks for sending the FOB quote for the 420GSM heavyweight boxy hoodie. Honestly, $18.50 is about 15% above our target price of $15.80, and we can only start with 300 pcs across 3 colors for the first drop. Can you match our target?',
    openingBuyerZh:
      '你好，谢谢发来 420克重磅廓形卫衣的 FOB 报价。坦白说，18.50 美元比我们 15.80 的目标价高了约 15%，而且首单 3 个颜色总共只能下 300 件。你们能按目标价做吗？',
    buyerPersona: '精明务实的美国独立潮牌买手，重视版型和克重，但首单预算紧、颜色多。',
    goal: '不盲目降价，通过面料替代、颜色合并或阶梯价守住合理利润。',
    defaultSuggestions: [
      {
        label: '拆解成本 + 合并颜色换价',
        tone: '专业稳健',
        en: 'Thanks for sharing your target openly. With 300 pcs split into 3 colors, we hit a dyeing surcharge per color. If we consolidate to 2 stock-dyed colors or adjust to 380GSM CVC French terry, we can bring FOB down to $16.40.',
        zh: '感谢坦诚分享目标价。300件分3色会产生染缸附加费。如果合并为2个现货色，或调整为380克CVC毛圈，我们可以把FOB降到16.40美元。',
      },
      {
        label: '阶梯价换取返单承诺',
        tone: '以量换价',
        en: 'For 420GSM 100% combed cotton, $15.80 only works at 1,000+ pcs per color. For your 300-piece trial drop, the best we can support is $17.20, and we can credit $0.80/pc back once your repeat order reaches 1,000 pcs.',
        zh: '420克全棉精梳面料在单色1000件以上才能做到15.80。首单300件试单我们最低支持17.20，若返单满1000件每件可返还0.80美元。',
      },
      {
        label: '先反问目标规格与贸易条款',
        tone: '摸底风控',
        en: 'Before we rework the costing, could you confirm if $15.80 is based on FOB Shanghai and whether the heavy enzyme wash and puff print are still mandatory?',
        zh: '在重新核算前，能否确认15.80是基于FOB上海吗？重酵洗和发泡印花是否仍为必选项？',
      },
    ],
  },
  {
    id: 'sc-fabric-sub',
    title: '缺货面料替代与克重沟通',
    buyerRole: '英国高街品牌面料采购 (Fabric Sourcer)',
    category: '面料开发',
    difficulty: '基础',
    openingBuyerEn:
      'We noticed the 280GSM organic cotton interlock has a 45-day greige lead time, which is too tight for our autumn launch. Do you have any ready-stock alternatives with a similar crisp handfeel?',
    openingBuyerZh:
      '我们注意到 280克有机棉双面布的坯布交期要 45 天，赶不上秋季上新。你们有手感同样挺括的现货替代面料吗？',
    buyerPersona: '注重交期与手感的英国品牌采购，接受合规替代但关注缩水与起球。',
    goal: '给出 2 套具体现货替代方案（克重、成分、交期、成本差），促成寄样。',
    defaultSuggestions: [
      {
        label: '提供两套现货坯布对比',
        tone: '解决方案型',
        en: 'Yes, we have 270GSM BCI combed cotton interlock in greige stock, cutting fabric lead time to 15 days and saving $0.45/pc. We also have 290GSM cotton-modal interlock if you want a softer drape. Shall I courier both swatches today?',
        zh: '有的，我们有270克BCI精梳棉双面布现货坯布，交期可缩至15天且每件省0.45美元；如果想要更垂顺手感，也有290克棉莫代尔。我今天把两块布样寄给您？',
      },
      {
        label: '锁定物测标准再确认',
        tone: '严谨稳妥',
        en: 'We can switch to our in-stock 280GSM ring-spun cotton interlock with Grade 4 pilling resistance and shrinkage within ±3%. Would BCI cotton work instead of GOTS organic for this drop?',
        zh: '我们可以换用现货280克环锭纺双面布，抗起球4级、缩率±3%以内。这一波上新用BCI棉替代GOTS有机棉可以吗？',
      },
      {
        label: '分批锁定面料交期',
        tone: '灵活保档期',
        en: 'If GOTS organic is strictly required for your hangtag, we can book 300kg air-shipped yarn to cut greige time to 25 days, or run the first drop on ready-stock cotton. Which route do you prefer?',
        zh: '如果吊牌必须标GOTS有机，我们可以空运纱线把坯布交期压到25天，或者首波用现货棉。您倾向哪种？',
      },
    ],
  },
  {
    id: 'sc-outdoor-3l',
    title: '3L 硬壳冲锋衣防水压胶谈判',
    buyerRole: '德国户外品牌技术买手 (Technical Apparel PM)',
    category: '户外冲锋衣',
    difficulty: '高压',
    openingBuyerEn:
      'For our Alpine 3L shell jacket, we require 20,000mm hydrostatic head, 15,000g MVTR, PFC-free C0 DWR, and 13mm micro seam tape throughout. Can your factory pass the 5-wash waterproof test without delamination?',
    openingBuyerZh:
      '我们这款高山 3L 硬壳冲锋衣要求 20,000mm 静水压、15,000g 透湿、C0 无氟防泼水以及全衣 13mm 窄压胶条。你们工厂能通过 5 次水洗后不脱胶且防水达标吗？',
    buyerPersona: '极度严谨的德国户外技术经理，熟悉 ISO 811、压胶温度与剥离强度。',
    goal: '展示工厂压胶品控实力，同时合理明确 C0 防泼水洗后衰减标准与测试费归属。',
    defaultSuggestions: [
      {
        label: '专业回应测试标准与压胶工艺',
        tone: '专家级',
        en: 'Yes, we regularly produce 20K/15K 3L shells using Japanese tricot backing and 13mm 3-layer seam tape. Every seam tape machine is calibrated every 2 hours for heat and pressure, and we run hydrostatic tests after 5 domestic washes before bulk sewing.',
        zh: '可以，我们常年做20K/15K三层压胶冲锋衣，采用日系针织底布配13mm三层胶条。压胶机每2小时校准温压，投产前会做5次水洗后的静水压实测。',
      },
      {
        label: '提前界定 C0 DWR 洗后衰减预期',
        tone: '大货避坑',
        en: 'For 20,000mm waterproofness after 5 washes, we can guarantee zero delamination. Please note PFC-free C0 DWR typically grades 80 points after 5 washes rather than 90 like C6—could you confirm if ISO 4920 Grade 3 (80 pts) meets your manual?',
        zh: '5次水洗后20000mm静水压和不脱胶我们可保证。但请注意C0无氟防泼水5洗后通常在80分左右（低于C6的90分），能否确认ISO 4920 3级（80分）符合贵司手册？',
      },
      {
        label: '确认压胶部位与防水拉链',
        tone: '核价控风险',
        en: 'We can meet 20K/15K with YKK AquaGuard zippers and 13mm tape. Could you confirm if the pocket bags also need seam sealing, and whether third-party SGS testing is on buyer account?',
        zh: '我们可以配YKK防水拉链和13mm窄胶条达到20K/15K。请问口袋布是否也需压胶？第三方SGS测试费是否由贵司承担？',
      },
    ],
  },
  {
    id: 'sc-down-rds',
    title: '羽绒服蓬松度与 RDS 认证核实',
    buyerRole: '北欧冬装品牌合规经理 (Compliance & Sourcing)',
    category: '户外羽绒',
    difficulty: '进阶',
    openingBuyerEn:
      'We are ordering 2,000 pcs of 90/10 goose down parkas with 700+ fill power. We need full RDS Transaction Certificates (TC) and zero down leakage after tumbling. How do you control down-proof performance?',
    openingBuyerZh:
      '我们准备下 2000 件 90/10 鹅绒派克大衣，要求 700+ 蓬松度。我们需要完整的 RDS 交易证书（TC）且滚筒测试后不钻绒。你们怎么管控防钻绒性能？',
    buyerPersona: '重视动物福利合规（RDS）和IDFB羽绒检测报告的北欧买家。',
    goal: '确认 RDS 全链路资质、胆布/四层结构防钻绒工艺及羽绒价格锁定窗口。',
    defaultSuggestions: [
      {
        label: '展示 RDS 全链路 + 防钻绒工艺',
        tone: '专业合规',
        en: 'Both our down mill and sewing factory hold valid RDS Scope Certificates, so we issue full TCs upon shipment. For down-proofness, we use 400T high-density nylon with calendared finish plus German 9# ballpoint needles to prevent feather leakage.',
        zh: '我们的羽绒厂和成衣厂均持有有效RDS认证，出货即可开具完整TC。防钻绒方面我们用400T高密压光尼龙配德国9号圆头针，有效杜绝钻绒。',
      },
      {
        label: '提醒羽绒行情波动与锁定定金',
        tone: '核价风控',
        en: 'We can supply IDFB-tested 700FP 90/10 white goose down with RDS TC. Since raw down prices fluctuate weekly, our quote is valid for 7 days and we recommend locking the down lot right after deposit.',
        zh: '我们可以提供IDFB检测的700蓬90/10白鹅绒及RDS TC。由于原绒价格每周波动，报价有效期7天，建议付定金后第一时间锁绒。',
      },
      {
        label: '确认测试标准（IDFB vs EN12934）',
        tone: '细节核对',
        en: 'Could you confirm whether 700FP is tested under IDFB or EN 12934 standard, and if a 4-layer down-bag construction is required for the matte shell fabric?',
        zh: '请问700蓬松度按IDFB还是欧标EN 12934检测？哑光面料是否需要做四层充绒胆布结构？',
      },
    ],
  },
  {
    id: 'sc-denim-eco',
    title: '牛仔环保水洗替代高锰酸钾',
    buyerRole: '荷兰可持续牛仔品牌买手 (Sustainable Denim Buyer)',
    category: '牛仔水洗',
    difficulty: '进阶',
    openingBuyerEn:
      'We love the vintage whiskering on your reference jeans, but our brand strictly bans potassium permanganate (PP spray) and sandblasting. Can you achieve a similar high-low fade with an EIM Green score under 33?',
    openingBuyerZh:
      '我们很喜欢你们参考牛仔裤的复古猫须，但我们品牌严禁高锰酸钾喷马骝和人工喷砂。你们能做到类似复古磨白，同时 EIM 环保评分低于 33 分（绿标）吗？',
    buyerPersona: '对环保水洗（Jeanologia Laser/Ozone/E-flow）非常内行的欧洲牛仔买手。',
    goal: '提出激光+臭氧环保水洗组合方案，同时说明大货水洗色档控制。',
    defaultSuggestions: [
      {
        label: '激光 + 臭氧替代方案',
        tone: '环保专家',
        en: 'Absolutely. We will replace PP spray and hand sanding with Jeanologia laser whiskering plus ozone bleaching and enzyme wash. That brings water usage down by 65% and keeps the EIM score around 24–28 (Green).',
        zh: '完全可以。我们会用Jeanologia激光猫须配合臭氧漂白和生物酶洗替代高锰酸钾与手擦，节水65%，EIM评分可稳控在24-28分（绿标）。',
      },
      {
        label: '提前锁定水洗色档卡（Shade Band）',
        tone: '大货避坑',
        en: 'Laser + ozone can match 90%+ of that vintage look with zero PP chemicals. Since eco-washed indigo still has natural tonal variance, we will submit an A/B/C shade band during PP approval for your sign-off.',
        zh: '激光加臭氧可还原90%以上复古效果且零高锰酸钾。因环保靛蓝水洗仍有天然色差，产前样阶段我们会提供A/B/C三档色卡请您签封。',
      },
      {
        label: '核对面料靛蓝类型与成本差',
        tone: '务实核价',
        en: 'To get crisp laser contrast, we recommend a laser-friendly 12.5oz indigo rope-dyed denim. The eco-wash adds roughly $0.65/pc compared to conventional wash—shall we proceed with a wash leg panel first?',
        zh: '为了激光对比度更清晰，建议使用激光友好型12.5盎司绳染靛蓝牛仔布。环保水洗比常规洗大约增加0.65美元/件，我们先打裤腿洗水样板可以吗？',
      },
    ],
  },
  {
    id: 'sc-yoga-seamless',
    title: '瑜伽裤防透与莱卡回弹争议',
    buyerRole: '澳洲运动品牌产品经理 (Activewear PM)',
    category: '运动无缝',
    difficulty: '进阶',
    openingBuyerEn:
      'We tested your butter-soft leggings sample in pastel lilac, and it became slightly see-through during squats. Also, our customers complain about knees bagging out after 3 wears. How can we fix both without making it feel heavy?',
    openingBuyerZh:
      '我们试穿了你们寄来的浅丁香紫裸感瑜伽裤，深蹲时有点透底。另外老款客户反馈穿三次膝盖就鼓包。怎么在不显厚重的前提下同时解决这两个问题？',
    buyerPersona: '注重上身体验和社媒口碑的澳洲 DTC 瑜伽品牌 PM。',
    goal: '从纱线结构、莱卡比例、克重与缝制工艺给出专业改进方案。',
    defaultSuggestions: [
      {
        label: '升级双面高密织法 + 25% 莱卡',
        tone: '技术专业',
        en: 'Great catch. Pastel shades need higher opacity—we can upgrade from 220GSM to 255GSM high-gauge Nylon 66 interlock with 25% genuine LYCRA® Sport. It stays ultra-buttery while passing 100% squat-proof and 95% recovery tests.',
        zh: '抓得很准。浅色系需要更高遮蔽度——我们可以从220克升级到255克高针密锦纶66双面布配25%正品运动莱卡，保持裸感的同时100%防透且回弹达95%。',
      },
      {
        label: '调整氨纶包覆方式防鼓包',
        tone: '工艺降本',
        en: 'Knee bagging is usually caused by lower-grade spandex elongation. Switching to 70D matte nylon with 40D LYCRA double-covered yarn fixes recovery completely and adds only $0.55/pc.',
        zh: '膝盖鼓包通常是氨纶回弹不足导致的。改用70D全消光锦纶配40D莱卡双包纱就能彻底解决回弹，单价仅增加0.55美元。',
      },
      {
        label: '提出暗光实测与色卡验证',
        tone: '稳妥闭环',
        en: 'We will knit a 250GSM full-dull nylon/spandex lab sample in pastel lilac and send you a squat-test video under studio lighting before cutting the new fit sample.',
        zh: '我们用250克全消光锦氨面料打一块浅丁香紫布样，在影棚强光下拍下蹲防透视频给您确认后再裁新样衣。',
      },
    ],
  },
  {
    id: 'sc-pp-fit',
    title: '产前样 PP Sample 改版与公差争议',
    buyerRole: '美国品牌技术版师 (Technical Designer)',
    category: '版型打样',
    difficulty: '进阶',
    openingBuyerEn:
      'We reviewed the PP sample: the armhole feels tight by 1.5cm, the front placket ripples slightly after washing, and the sleeve length is 1cm under spec. We cannot approve bulk cutting until these are fixed.',
    openingBuyerZh:
      '我们审核了产前样：袖窿紧了 1.5cm，洗后前门襟轻微起皱，袖长比尺寸表短了 1cm。这些问题改好前我们不能批准大货裁剪。',
    buyerPersona: '逐毫米核对 POM 尺寸表的专业版师，重视改版根因。',
    goal: '逐条给出明确纸样/工艺修正方案，并争取同步备料避免耽误交期。',
    defaultSuggestions: [
      {
        label: '逐条响应 + 申请预排辅料',
        tone: '高效跟单',
        en: 'Understood, we will: 1) drop the armhole by 1.5cm and re-true the sleeve cap; 2) switch to lower-shrinkage interlining on the placket; 3) add 1.2cm to sleeve length to allow for wash shrinkage. Revised PP will ship in 4 days—may we keep bulk fabric cutting on hold while pre-booking trims?',
        zh: '收到，我们立刻调整：1)袖窿落低1.5cm并顺修袖山；2)门襟换低缩率粘合衬；3)袖长加放1.2cm抵消水洗缩率。4天内寄修正产前样——大货暂缓裁剪，但可否先锁定辅料？',
      },
      {
        label: '确认量法差异与公差标准',
        tone: '专业核实',
        en: 'Thanks for the detailed comments. Just to double-check, did you measure armhole straight or curved along the seam? Our QC recorded -0.5cm within the ±1cm tolerance, so we want to align measurement methods before revising the pattern.',
        zh: '感谢详细评语。想核对一下，袖窿是直量还是沿弧线量？我们QC实测偏小0.5cm在±1cm公差内，想先对齐量法再改版。',
      },
      {
        label: '给出口头确认加速方案',
        tone: '保交期',
        en: 'We will correct all three points immediately and send photos with measuring tape plus a wash-test clip tomorrow so you can pre-approve cutting while the physical PP is in transit.',
        zh: '我们马上修改这三点，明天先拍带软尺的量体照和水洗测试视频给您，方便您先预批裁剪，实体样衣同步快递。',
      },
    ],
  },
  {
    id: 'sc-labdip-shade',
    title: '色样 Lab Dip 跳灯与缸差沟通',
    buyerRole: '法国女装品牌色彩经理 (Colorist)',
    category: '染色品控',
    difficulty: '基础',
    openingBuyerEn:
      'Option B of your Sage Green lab dip looks great under D65 daylight, but it shifts too yellowish under TL84 store lighting. We need a cleaner neutral undertone before approving bulk dyeing.',
    openingBuyerZh:
      '你们鼠尾草绿的 B 样在 D65 自然光下很好看，但在 TL84 门店灯光下偏黄太明显了。大货染色前我们需要更干净的中性底色。',
    buyerPersona: '对色彩和同色异谱（Metamerism）要求极高的法国女装色彩师。',
    goal: '准确理解调色方向，确认主副光源并给出复打周期。',
    defaultSuggestions: [
      {
        label: '精准复述调色方向与交期',
        tone: '专业高效',
        en: 'Got it—we will adjust the dye recipe to reduce the yellow component and add a slight cool-blue cast so it stays consistent across both D65 and TL84. Resubmission A/B/C will ship in 4 days.',
        zh: '明白——我们会调整染料配方，减少黄光并微加冷蓝底，确保在D65和TL84下表现一致。4天内寄出复打A/B/C色样。',
      },
      {
        label: '确认大货批色主次光源',
        tone: '风控前置',
        en: 'To avoid further rounds, could you confirm whether D65 is the primary light source and TL84 is secondary, and if Delta E ≤ 1.0 under spectrophotometer is acceptable for bulk?',
        zh: '为避免反复打色，能否确认D65为主光源、TL84为副光源？大货分光测色仪Delta E ≤ 1.0是否可接受？',
      },
      {
        label: '建议同步确认拉链/缝线配色',
        tone: '主动跟单',
        en: 'While we re-dye the fabric lab dip with less yellow cast under TL84, shall we hold the DTM zipper tape and sewing thread dyeing until you sign off the revised fabric shade?',
        zh: '在我们复打减少TL84黄光的面料色样期间，顺色拉链布带和缝纫线是否等您批复新面料色后再同步染？',
      },
    ],
  },
  {
    id: 'sc-late-airfreight',
    title: '交期延误 10 天：空运费分摊谈判',
    buyerRole: '加拿大零售集团供应链总监 (Supply Chain Director)',
    category: '交期危机',
    difficulty: '高压',
    openingBuyerEn:
      'Your factory is now 10 days behind the original ETD of Oct 15. Our winter catalog launches Nov 20, and missing the vessel means empty stores. We expect you to cover 100% of the air freight for the entire 3,000 pcs.',
    openingBuyerZh:
      '你们工厂现在比原定 10 月 15 日的开船期晚了 10 天。我们冬季目录 11 月 20 日上线，赶不上船期门店就断货。我们要求你们全额承担这 3000 件的空运费。',
    buyerPersona: '面临门店断货压力的零售供应链总监，态度强硬但本质上需要货按时上架。',
    goal: '拒绝全额空运（否则巨额亏损），提出「首波部分空运保上架 + 其余走快船 + 分摊费用」方案。',
    defaultSuggestions: [
      {
        label: '部分空运保上架 + 其余走美森快船',
        tone: '危机拆弹',
        en: 'We completely understand how critical your Nov 20 launch is. Air-freighting all 3,000 pcs exceeds the total order margin, so we propose air-shipping the first 600 pcs (20% core sizes) at our shared 50/50 cost to cover launch week, and upgrading the remaining 2,400 pcs to express sea freight.',
        zh: '完全理解11月20日上新有多关键。3000件全空运远超整单利润，我们建议首批600件核心码走空运（双方50/50分摊）保首周上架，其余2400件升级快船。',
      },
      {
        label: '客观摆出批样延迟时间轴',
        tone: '有理有据',
        en: 'Looking at our TNA log, the PP sample approval came 6 days after the scheduled cutoff, which directly pushed bulk cutting. We take responsibility for our 4-day sewing delay and are willing to absorb 50% of the air freight on 800 priority units.',
        zh: '对照TNA进度表，产前样批复比计划晚了6天，直接顺延了裁剪。我们愿意承担我方4天车缝延误的责任，对800件急需货承担50%空运费。',
      },
      {
        label: '加班赶船期 + 提供每日出货追踪',
        tone: '诚意兜底',
        en: 'We have added a second sewing line to pull ex-factory forward by 4 days to Oct 21, which catches the fast vessel arriving Nov 14. I will send daily output photos at 6 PM—could we hold off on air freight if we lock this vessel?',
        zh: '我们已加开一条车缝线，把出厂日提前4天至10月21日，正好赶上11月14日到港的快船。我每天下午6点发产量实拍——如果锁定这班快船，可否免除空运？',
      },
    ],
  },
  {
    id: 'sc-aql-fail',
    title: '尾查 AQL 2.5 失败：返工与复检谈判',
    buyerRole: '欧洲快时尚质检主管 (QA Manager)',
    category: '大货品控',
    difficulty: '高压',
    openingBuyerEn:
      'SGS just sent us the FRI report: out of 200 inspected units, they found 14 major defects—mostly skipped stitches on the hem and untrimmed threads—exceeding the AQL 2.5 limit of 10. The shipment is on HOLD. What is your corrective plan?',
    openingBuyerZh:
      'SGS 刚发来尾查报告：抽检 200 件中发现 14 个严重疵点——主要是下摆跳针和未剪线头——超出了 AQL 2.5 允许上限 10 个。这批货已暂停出运，你们的整改方案是什么？',
    buyerPersona: '严格执行 AQL 数据的质检主管，要求 100% 返工记录和明确复检安排。',
    goal: '快速承责、拿出 100% 全检返工时间表，争取最小化船期延误并明确复检费。',
    defaultSuggestions: [
      {
        label: '立即 100% 全检返工 + 48小时复检',
        tone: '雷厉风行',
        en: 'We sincerely apologize for this miss. We have already pulled the entire lot back for 100% rework—re-stitching all hems and running a double thread-trimming check. Rework finishes within 36 hours, and we will cover the SGS re-inspection fee on Thursday.',
        zh: '对此失误我们深表歉意。整批货已全部拉回做100%返工——下摆全数复查重车并增加双道剪线。36小时内完成，周四的SGS复检费由我方承担。',
      },
      {
        label: '提交 CAPA 根因分析保长期信任',
        tone: '体系化专业',
        en: 'We traced the skipped stitches to a needle tension issue on Line 2. Along with 100% sorting and re-inspection at our expense, we will send a formal CAPA report today showing the preventive checks added to our inline QC.',
        zh: '我们已查明跳针系2号产线针距张力异常所致。除自费100%全检与复检外，今天会提交正式CAPA报告，说明中查新增的预防措施。',
      },
      {
        label: '区分 Minor 与 Major 争取合理复判',
        tone: '据理力争',
        en: 'We will immediately rework all skipped stitches (6 pcs) across 100% of the lot. For the 8 untrimmed threads under 1cm inside the seam, those are typically Minor under your QA manual—after full trimming today, could SGS conduct a targeted re-check tomorrow to catch the vessel?',
        zh: '6件跳针问题我们立即全批100%返工。至于缝内小于1cm的8处线头，按贵司手册通常属轻微疵点——今天全部修剪完毕后，能否安排SGS明天定向复检以赶上船期？',
      },
    ],
  },
  {
    id: 'sc-payment-lc',
    title: '新客户要求 OA 60 天账期与付款谈判',
    buyerRole: '美国百货集团财务采购 (VP of Merchandising)',
    category: '单证收款',
    difficulty: '高压',
    openingBuyerEn:
      'We are ready to place a $120,000 trial order with your factory, provided you accept our standard payment term of OA 60 days after B/L date. All our approved vendors work on these terms.',
    openingBuyerZh:
      '我们准备给你们下 12 万美元的试单，前提是你们接受我们标准的提单后 60 天账期（OA 60）。我们所有合格供应商都是这个条款。',
    buyerPersona: '手握大额订单的强势渠道买手，习惯用大单压付款条件。',
    goal: '坚决守住首单风控底线，引导至 T/T 30/70 或即期不可撤销信用证（Irrevocable L/C at Sight）。',
    defaultSuggestions: [
      {
        label: '首单 T/T 或即期 L/C，二单起评估账期',
        tone: '不卑不亢',
        en: 'We truly value this $120,000 opportunity. Because fabric mills require upfront cash for new accounts, our company policy requires 30% T/T deposit + 70% against B/L copy—or an Irrevocable L/C at Sight—for the first two orders. Once we build a smooth track record and secure Sinosure coverage, we are happy to move to OA.',
        zh: '我们非常珍视这笔12万美元的合作机会。因新户面料厂需现款锁料，公司规定前两单需做30%定金+70%见提单复印件，或即期不可撤销信用证。合作顺畅并获中信保授信后，我们非常乐意切换OA账期。',
      },
      {
        label: '用 L/C 60 Days 贴现折中方案',
        tone: '金融方案',
        en: 'Pure OA 60 without credit insurance is difficult for a first order. As a middle ground, would you consider a 60-day Usance L/C issued by a top-tier bank? That preserves your 60-day cash flow while meeting our bank risk control.',
        zh: '首单无信保做纯OA 60确实风险过高。作为折中，贵司可否开立一流银行的60天远期信用证？既保障贵司60天现金流，也满足我方银行风控。',
      },
      {
        label: '给现金折扣换取安全付款',
        tone: '利益引导',
        en: 'If we work on 30% deposit + 70% against B/L copy for this trial order, we can offer a 1.5% early-payment discount, saving you $1,800 immediately while speeding up fabric booking.',
        zh: '如果这笔试单采用30%定金+70%见提单复印件，我们可以额外给到1.5%的现金折扣，立省1800美元，同时立刻启动备料。',
      },
    ],
  },
];
