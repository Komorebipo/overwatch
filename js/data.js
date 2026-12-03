/* =========================================================
   守望先锋影像档案 · 数据层
   所有图像通过文生图接口按需生成，便于部署后直接运行
   ========================================================= */
(function () {
  'use strict';

  /* 官方英雄视觉（暴雪 Akamai CDN）与地图截图（OverFast 公共数据接口） */
  var HERO_ART = {
    dva: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/bltf8e9415141b0ec36/631a8b65e7bdcf0dd996c8e1/1600_Dva.jpg',
    reinhardt: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt8215ad99f856a606/631a8b03636d390da7825ddb/1600_Reinhardt.jpg',
    winston: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/bltf9557fb8c51d1c43/631a8aa4eef3ae0e03c74396/1600_Winston.jpg',
    sigma: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt429c1784d8b446a4/631a8adbf581050de0035de6/1600_Sigma.jpg',
    roadhog: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt39930f17f179a7bd/631a8ae5eef3ae0e03c7439e/1600_Roadhog.jpg',
    ramattra: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt7cedd97f624c058d/637da2d146a48b0e063e4aad/1600_Ramattra.jpg',
    tracer: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/bltb9e273d8483050b8/631a8aab3ab6f40dd2a90699/1600_Tracer.jpg',
    genji: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt22836a6cfd1c3335/631a8b576d5f7a0df8d92798/1600_Genji.jpg',
    widowmaker: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/bltf1291f31fd38e28b/631a8a981613910e6926bfc8/1600_Widowmaker.jpg',
    hanzo: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt94cbaa8364b60dc7/631a8b50eef3ae0e03c743aa/1600_Hanzo.jpg',
    cassidy: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt242e79efb1e27251/631a8b791566e20e82f30288/1600_Cassidy.jpg',
    pharah: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blte7cef1a9a6df49eb/631a8af2a0ff920e11e791b8/1600_Pharah.jpg',
    reaper: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt2c301b09e7e28f15/631a8af9e7bdcf0dd996c8d1/1600_Reaper.jpg',
    mercy: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blta556d4020266a6db/631a8b1eeef3ae0e03c743a2/1600_Mercy.jpg',
    lucio: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt77c5cddf632a67d7/631a8b2bf581050de0035dee/1600_Lucio.jpg',
    ana: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt97ec60cf959e81f3/631a8babe337fa0dc7263beb/1600_Ana.jpg',
    zenyatta: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt31b9997e4476de74/631a8a57eef3ae0e03c7438a/1600_Zenyatta.jpg',
    kiriko: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt74033e83230dc856/631a8b34f581050de0035df2/1600_Kiriko.jpg',
    moira: 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt8188c6691a334d73/631a8b17be2fcf0db5eea4bc/1600_Moira.jpg'
  };

  var MAP_ART = {
    kingsrow: 'https://overfast-api.tekrop.fr/static/maps/kings-row.jpg',
    hollywood: 'https://overfast-api.tekrop.fr/static/maps/hollywood.jpg',
    gibraltar: 'https://overfast-api.tekrop.fr/static/maps/watchpoint-gibraltar.jpg',
    ilios: 'https://overfast-api.tekrop.fr/static/maps/ilios.jpg',
    lijiang: 'https://overfast-api.tekrop.fr/static/maps/lijiang-tower.jpg',
    hanamura: 'https://overfast-api.tekrop.fr/static/maps/hanamura.jpg',
    esperanca: 'https://overfast-api.tekrop.fr/static/maps/esperanca.jpg',
    newqueen: 'https://overfast-api.tekrop.fr/static/maps/new-queen-street.jpg'
  };

  var HOME_ART = 'https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/blt9a87fc6f2249d9c8/631a8aaba633280e74dc25b5/2600_Tracer.jpg';
  var LORE_ART = 'https://overfast-api.tekrop.fr/static/maps/horizon.jpg';

  /* ---------------- 职责 ---------------- */
  var ROLES = [
    { key: 'all', name: '全部', en: 'ALL' },
    { key: 'tank', name: '重装', en: 'TANK' },
    { key: 'damage', name: '输出', en: 'DAMAGE' },
    { key: 'support', name: '支援', en: 'SUPPORT' }
  ];

  /* ---------------- 英雄 ---------------- */
  var heroes = [
    /* ===== 重装 ===== */
    {
      id: 'dva', name: 'D.Va', en: 'D.VA', role: 'tank', origin: '韩国 · 首尔', difficulty: 2,
      tagline: '我来不是玩游戏的，我是来赢的。',
      bio: '前职业电竞冠军，如今驾驶聚变机甲守护首尔。',
      story: '哈娜·宋曾是全球最顶尖的电竞选手。智械入侵后，韩国政府组建机动装甲部队 MEKA，她以明星般的姿态加入。她把战场当作舞台，却在一次次出击里学会了什么叫责任。',
      look: 'a young korean mecha pilot in a sleek pink and blue combat suit standing beside a giant fusion mech, confident pose, dark studio background',
      skills: [
        { name: '聚变机炮', en: 'FUSION CANNONS', desc: '无需换弹的近距离散射机炮，压制力极强。' },
        { name: '推进器', en: 'BOOSTERS', desc: '高速冲刺并撞击敌人，也可用来脱离战场。' },
        { name: '防御矩阵', en: 'DEFENSE MATRIX', desc: '展开能量矩阵，吞噬正前方的飞行物与子弹。' },
        { name: '自毁', en: 'SELF-DESTRUCT', desc: '弹出驾驶舱并引爆机甲，造成范围巨额伤害。' }
      ],
      voice: '“D.Va，1，准备就绪。”',
      palette: ['#ff6fae', '#3d7bd9']
    },
    {
      id: 'reinhardt', name: '莱因哈特', en: 'REINHARDT', role: 'tank', origin: '德国 · 斯图加特', difficulty: 1,
      tagline: '荣誉与荣耀。',
      bio: '十字军老兵，守望先锋创始成员，以重锤与屏障为队友开路。',
      story: '莱因哈特·威尔海姆是守望先锋最早的成员之一。他相信骑士精神，也相信一面举起的盾能保护身后所有人。即使组织解散，他依旧穿着那身动力装甲，继续履行自己的誓言。',
      look: 'a giant armored knight with a rocket hammer and a blue energy barrier, battle-worn silver armor with orange trim, heroic stance',
      skills: [
        { name: '火箭重锤', en: 'ROCKET HAMMER', desc: '大范围近战挥击，每次命中都极具分量。' },
        { name: '屏障力场', en: 'BARRIER FIELD', desc: '举起正面能量护盾，为队伍吸收伤害。' },
        { name: '冲锋', en: 'CHARGE', desc: '向前猛冲，将撞到的敌人钉在墙上。' },
        { name: '烈焰打击', en: 'FIRE STRIKE', desc: '发射穿透性的火焰冲击波，远程消耗。' },
        { name: '裂地猛击', en: 'EARTHSHATTER', desc: '重锤砸地，沿地面释放冲击波，击倒前方所有敌人。' }
      ],
      voice: '“为了荣耀！”',
      palette: ['#c9d4e0', '#e08a1e']
    },
    {
      id: 'winston', name: '温斯顿', en: 'WINSTON', role: 'tank', origin: '月球殖民地', difficulty: 2,
      tagline: '想象力，是科学家的武器。',
      bio: '基因改造的大猩猩科学家，守望先锋的理性与良心。',
      story: '温斯顿在月球殖民地长大，是基因工程的产物。他聪明、温和，却总被当作怪物。加入守望先锋后，他找到了归属。组织解散多年后，正是他按下了召回旧日战友的那枚按钮。',
      look: 'a genetically engineered intelligent gorilla scientist wearing futuristic glasses and light armor, holding a tesla cannon, dark background',
      skills: [
        { name: '特斯拉炮', en: 'TESLA CANNON', desc: '持续电弧伤害，无需精确瞄准，适合贴身缠斗。' },
        { name: '跳跃背包', en: 'JUMP PACK', desc: '跃向空中或敌阵，落地时造成范围伤害。' },
        { name: '屏障发射器', en: 'BARRIER PROJECTOR', desc: '部署球形护罩，切割战场空间。' },
        { name: '原始暴怒', en: 'PRIMAL RAGE', desc: '进入狂暴状态，大幅提升生命并击飞敌人。' }
      ],
      voice: '“抱歉，我总是把东西弄坏。”',
      palette: ['#5b7fa6', '#d9a441']
    },
    {
      id: 'sigma', name: '西格玛', en: 'SIGMA', role: 'tank', origin: '荷兰 · 海牙', difficulty: 3,
      tagline: '引力，不过是另一种旋律。',
      bio: '天体物理学家，在一次实验事故中掌握了引力，精神却在现实与虚空间漂移。',
      story: '西格弗里德·德·科伊珀曾是一位受人尊敬的天体物理学家。实验事故让他获得了操控引力的能力，也让他失去了对现实的确定感。他被塔隆利用，却始终在碎片化的记忆里寻找自己是谁。',
      look: 'an elderly scientist in a floating dark suit manipulating gravity, metallic spheres orbiting around him, ethereal glow',
      skills: [
        { name: '超能球', en: 'HYPER SPHERES', desc: '发射两枚可反弹的能量球，适合狭窄地形。' },
        { name: '实验性屏障', en: 'EXPERIMENTAL BARRIER', desc: '可远程放置并回收的浮动护盾。' },
        { name: '动能俘获', en: 'KINETIC GRASP', desc: '将袭来的飞行物凝滞，再反弹回去。' },
        { name: '质量吸附', en: 'ACCRETION', desc: '汇聚石块砸向敌人，将其击倒。' },
        { name: '引力乱流', en: 'GRAVITIC FLUX', desc: '抬起范围内的敌人并猛砸向地面，造成巨额伤害。' }
      ],
      voice: '“宇宙，在歌唱。”',
      palette: ['#8a93b8', '#c9c4e8']
    },
    {
      id: 'roadhog', name: '路霸', en: 'ROADHOG', role: 'tank', origin: '澳大利亚 · 废土', difficulty: 2,
      tagline: '暴力，是一种语言。',
      bio: '澳大利亚废土拾荒者，与狂鼠搭档，以链钩与废料枪横行。',
      story: '马可·拉特利奇在核爆后的澳大利亚废土上长大。他沉默、凶悍，靠拾荒与暴力生存。与狂鼠的合作让他在废土之外也成了令人闻风丧胆的名字，但他真正的目的，只是活下去。',
      look: 'a massive masked wasteland scavenger with a gas mask and a chain hook, rusted armor, dusty outback atmosphere',
      skills: [
        { name: '废料枪', en: 'SCRAP GUN', desc: '近距离散射，命中稳定，近距离爆发极高。' },
        { name: '呼吸器', en: 'TAKE A BREATHER', desc: '吸入气体恢复生命并减伤，是持续作战的核心。' },
        { name: '链钩', en: 'CHAIN HOOK', desc: '钩中敌人并拉至身前，创造击杀机会。' },
        { name: '鸡飞狗跳', en: 'WHOLE HOG', desc: '持续扫射，将敌人击退并压制在角落。' }
      ],
      voice: '“呼吸，然后动手。”',
      palette: ['#a06a3c', '#6a6f57']
    },
    {
      id: 'ramattra', name: '拉玛刹', en: 'RAMATTRA', role: 'tank', origin: '智械 · 未知', difficulty: 3,
      tagline: '我们的苦难，不该被遗忘。',
      bio: '智械领袖，为同胞的生存而战，可在智械与耐默斯两种形态间切换。',
      story: '拉玛刹曾是一名和平的僧侣，亲眼见证智械在人类社会中遭受的压迫。他创建了「虚无」组织，决定用力量为同胞争取生存空间。他的愤怒并非无源，他的理想也并非没有代价。',
      look: 'a tall robotic omnic leader in dark robes with purple void energy, holding a staff, imposing silhouette',
      skills: [
        { name: '虚空加速器', en: 'VOID ACCELERATOR', desc: '远距离投射能量弹，消耗敌人。' },
        { name: '虚空屏障', en: 'VOID BARRIER', desc: '在指定位置升起一道能量墙，分割战场。' },
        { name: '铁臂', en: 'RAVENOUS VORTEX', desc: '吸引周围敌人并持续造成伤害。' },
        { name: '湮灭', en: 'ANNIHILATION', desc: '切换耐默斯形态，持续吸取敌人生命。' }
      ],
      voice: '“我们，不会再沉默。”',
      palette: ['#6a4b9c', '#2a2a3c']
    },

    /* ===== 输出 ===== */
    {
      id: 'tracer', name: '猎空', en: 'TRACER', role: 'damage', origin: '英国 · 伦敦', difficulty: 2,
      tagline: '时间，由我掌控。',
      bio: '时间加速器实验的产物，英国试飞员，守望先锋的象征。',
      story: '莉娜·奥克斯顿在一次试飞事故中失去了对时间的锚定，也因此获得了穿梭时间的能力。她乐观、话多、永远在动。对她而言，过去可以重来一次，但身边的人不能。',
      look: 'a british speedster hero with short spiky hair, twin pulse pistols, orange and blue tactical armor, glowing chronal accelerator on chest',
      skills: [
        { name: '脉冲手枪', en: 'PULSE PISTOLS', desc: '双持速射手枪，近距离爆发极高。' },
        { name: '闪现', en: 'BLINK', desc: '瞬间向前位移，用于切入或脱离。' },
        { name: '闪回', en: 'RECALL', desc: '回到三秒前的位置并恢复生命。' },
        { name: '脉冲炸弹', en: 'PULSE BOMB', desc: '黏附式炸弹，对单体造成巨额伤害。' }
      ],
      voice: '“Cheers, love! 骑兵来了！”',
      palette: ['#f99e1a', '#4a90c2']
    },
    {
      id: 'genji', name: '源氏', en: 'GENJI', role: 'damage', origin: '日本 · 花村', difficulty: 3,
      tagline: '身虽为械，心仍为人。',
      bio: '岛田家族次子，被半机械改造后走上赎罪之路。',
      story: '岛田源氏曾是家族中最锋利的刀。被兄长半藏击败后，他被守望先锋救起并改造成半机械忍者。多年后，他不再执着于复仇，而是试图在机械与人性之间，找到自己的答案。',
      look: 'a cybernetic ninja in white and green armor with a katana, glowing green visor, dynamic pose',
      skills: [
        { name: '手里剑', en: 'SHURIKEN', desc: '投掷三连或散射飞镖，中距离持续输出。' },
        { name: '迅影袭', en: 'SWIFT STRIKE', desc: '突进斩击，可穿越地形并重置冷却。' },
        { name: '闪', en: 'DEFLECT', desc: '格挡并反弹正面的飞行物。' },
        { name: '斩', en: 'DRAGONBLADE', desc: '拔出龙刃，近战一击必杀。' }
      ],
      voice: '“竜神の剣を喰らえ！”',
      palette: ['#5fd18a', '#e8eef2']
    },
    {
      id: 'widowmaker', name: '黑百合', en: 'WIDOWMAKER', role: 'damage', origin: '法国 · 安纳西', difficulty: 3,
      tagline: '一枪，一个故事。',
      bio: '被训练成毫无情感的刺客，塔隆的狙击手。',
      story: '艾米丽·拉库瓦原本只想过普通的生活。塔隆的洗脑实验抹去了她的情感，也把她变成了最致命的狙击手。她的心跳被刻意放慢，扣下扳机时，世界安静得只剩呼吸。',
      look: 'a cold french sniper assassin with purple skin and long black hair, futuristic sniper rifle, elegant dark suit',
      skills: [
        { name: '黑百合之吻', en: 'WIDOW’S KISS', desc: '狙击模式蓄力一击致命，冲锋枪模式近身自保。' },
        { name: '抓钩', en: 'GRAPPLE HOOK', desc: '快速到达高处，占据视野优势。' },
        { name: '剧毒诡雷', en: 'VENOM MINE', desc: '布置毒雷，预警并削弱绕后的敌人。' },
        { name: '红外侦测', en: 'INFRA-SIGHT', desc: '为全队暴露敌人位置，掌控战场信息。' }
      ],
      voice: '“一枪，一个。”',
      palette: ['#9a6fd6', '#2f2340']
    },
    {
      id: 'hanzo', name: '半藏', en: 'HANZO', role: 'damage', origin: '日本 · 花村', difficulty: 3,
      tagline: '荣誉，是我唯一的路。',
      bio: '岛田家族长子，背负弑弟之罪，以弓与龙寻求救赎。',
      story: '岛田半藏曾以为自己杀死弟弟是维护家族荣誉的唯一方式。当他发现源氏还活着，过去的信念开始崩塌。他踏上旅途，用一支弓重新学习何为荣耀。',
      look: 'a japanese archer with a large bow, dark blue traditional armor, dragon tattoo on arm, serious expression',
      skills: [
        { name: '风暴弓', en: 'STORM BOW', desc: '蓄力射出高伤害箭矢，精准度决定一切。' },
        { name: '音', en: 'SONIC ARROW', desc: '探测一定范围内的敌人，提供情报。' },
        { name: '岚', en: 'STORM ARROWS', desc: '连续速射多支箭矢，压制近距离目标。' },
        { name: '龙', en: 'DRAGONSTRIKE', desc: '释放双龙穿透战场，造成持续巨额伤害。' }
      ],
      voice: '“竜が我が敌を喰らう！”',
      palette: ['#3d6fb8', '#d4c28a']
    },
    {
      id: 'cassidy', name: '卡西迪', en: 'CASSIDY', role: 'damage', origin: '美国 · 新墨西哥', difficulty: 2,
      tagline: '有些债，得亲手还。',
      bio: '前亡命之徒，被守望先锋招安，用维和者左轮维护正义。',
      story: '科尔·卡西迪年轻时是通缉名单上的常客。雷耶斯给了他第二次机会，让他加入暗部。他犯过错，也付出过代价。如今他抽着雪茄，用一把左轮决定自己站在哪一边。',
      look: 'an american gunslinger with a cowboy hat, poncho and revolver, cybernetic arm, desert dusk',
      skills: [
        { name: '维和者', en: 'PEACEKEEPER', desc: '左轮单发精准，点射压制中远距离。' },
        { name: '战术翻滚', en: 'COMBAT ROLL', desc: '翻滚位移并快速装填。' },
        { name: '闪光弹', en: 'FLASHBANG', desc: '短暂致盲并减速附近敌人。' },
        { name: '神枪手', en: 'DEADEYE', desc: '锁定视野内敌人，蓄力后依次命中。' }
      ],
      voice: '“该收工了。”',
      palette: ['#c08a4a', '#5a3b2a']
    },
    {
      id: 'pharah', name: '法老之鹰', en: 'PHARAH', role: 'damage', origin: '埃及 · 开罗', difficulty: 2,
      tagline: '天空，由我守护。',
      bio: '埃及军人世家，身着猛禽六型战斗服掌控制空权。',
      story: '法芮尔·阿玛莉是安娜的女儿，也是埃及军队的精英。她驾驶猛禽六型战斗服翱翔天际，把制空权当作自己的责任。她尊重规则，也渴望证明自己不只是「安娜的女儿」。',
      look: 'an egyptian soldier in a blue armored flight suit with a rocket launcher, hovering with jet pack, sky background',
      skills: [
        { name: '火箭发射器', en: 'ROCKET LAUNCHER', desc: '远程范围伤害，擅长压制高地。' },
        { name: '火箭背包', en: 'JUMP JET', desc: '长时间滞空，获得垂直优势。' },
        { name: '震荡冲击', en: 'CONCUSSIVE BLAST', desc: '击退敌人或位移自己，战术性强。' },
        { name: '弹幕', en: 'BARRAGE', desc: '倾泻火箭弹幕，可瞬间清场。' }
      ],
      voice: '“正义，从天而降。”',
      palette: ['#4a7fc1', '#e0b24a']
    },
    {
      id: 'reaper', name: '死神', en: 'REAPER', role: 'damage', origin: '美国 · 洛杉矶', difficulty: 2,
      tagline: '死亡，如影随形。',
      bio: '守望先锋暗部特工，基因改造后成为不死的收割者。',
      story: '加布里尔·雷耶斯曾是守望先锋暗部的指挥官。一场事故让他拥有了在生死之间徘徊的身体，也让他对昔日的组织充满怨恨。他不再相信正义，只相信清算。',
      look: 'a hooded wraith-like mercenary in black armor with twin shotguns, dark smoke swirling around him',
      skills: [
        { name: '地狱火霰弹枪', en: 'HELLFIRE SHOTGUNS', desc: '双持霰弹枪，近距离伤害极高。' },
        { name: '幽灵形态', en: 'WRATH FORM', desc: '化为无敌幽灵，用于脱战或追击。' },
        { name: '暗影步', en: 'SHADOW STEP', desc: '瞬移到目标位置，绕后突袭。' },
        { name: '死亡绽放', en: 'DEATH BLOSSOM', desc: '原地旋转扫射，对周围敌人造成巨额伤害。' }
      ],
      voice: '“死亡，降临。”',
      palette: ['#8c2338', '#15151b']
    },

    /* ===== 支援 ===== */
    {
      id: 'mercy', name: '天使', en: 'MERCY', role: 'support', origin: '瑞士 · 苏黎世', difficulty: 1,
      tagline: '英雄不朽。',
      bio: '瑞士战地医师，女武神作战服的发明者，以复活与治疗守护生命。',
      story: '安吉拉·齐格勒是守望先锋的首席医疗官，也是女武神作战服的设计者。她相信每一个生命都值得被挽回，即使这意味着把战友从死亡边缘拉回来。她的羽翼，是战场上最温柔的光。',
      look: 'a swiss angelic combat medic with white and gold armor, glowing staff and mechanical wings, soft divine light',
      skills: [
        { name: '天使之杖', en: 'CADUCEUS STAFF', desc: '持续治疗或强化队友的伤害输出。' },
        { name: '守护天使', en: 'GUARDIAN ANGEL', desc: '飞向队友，快速救援或脱离危险。' },
        { name: '复活', en: 'RESURRECT', desc: '将倒下的队友重新带回战场。' },
        { name: '女武神', en: 'VALKYRIE', desc: '展开羽翼自由飞行，强化治疗与光束。' }
      ],
      voice: '“英雄不朽。”',
      palette: ['#f2e8d0', '#d9b45a']
    },
    {
      id: 'lucio', name: '卢西奥', en: 'LÚCIO', role: 'support', origin: '巴西 · 里约', difficulty: 1,
      tagline: '音乐，就是力量。',
      bio: '巴西 DJ，用音乐与音波科技鼓舞里约的民众。',
      story: '卢西奥·科雷亚·多斯桑托斯用音乐点燃了里约的街头。当费斯卡集团压迫民众时，他把音波科技改造成武器，带领人们夺回自己的城市。他的节奏，就是希望的节拍。',
      look: 'a brazilian dj support hero with dreadlocks, rollerblades, sonic amplifier gun, green and yellow gear, vibrant energy',
      skills: [
        { name: '音波扩音器', en: 'SONIC AMPLIFIER', desc: '发射音波弹，击退并消耗敌人。' },
        { name: '切歌', en: 'CROSSFADE', desc: '在治疗与加速两种光环之间切换。' },
        { name: '增幅', en: 'AMP IT UP', desc: '短时间大幅强化当前光环效果。' },
        { name: '音障', en: 'SOUND BARRIER', desc: '为周围队友提供大量临时护盾。' }
      ],
      voice: '“让我们一起摇滚！”',
      palette: ['#66d16a', '#f2d23c']
    },
    {
      id: 'ana', name: '安娜', en: 'ANA', role: 'support', origin: '埃及 · 开罗', difficulty: 3,
      tagline: '老兵，从不退场。',
      bio: '守望先锋创始成员，传奇狙击手，用生物步枪在远处支援。',
      story: '安娜·阿玛莉曾是守望先锋最可靠的狙击手。一次任务中她失去了右眼，也选择隐姓埋名。多年后，她再次戴上兜帽，为了保护女儿和这个世界，重新举起了枪。',
      look: 'an egyptian veteran sniper with white hair, eyepatch, blue hood, biotic rifle, weathered face',
      skills: [
        { name: '生物步枪', en: 'BIOTIC RIFLE', desc: '治疗队友或伤害敌人，一枪两用。' },
        { name: '麻醉镖', en: 'SLEEP DART', desc: '使敌人陷入沉睡，打断关键技能。' },
        { name: '生物手雷', en: 'BIOTIC GRENADE', desc: '治疗队友并禁疗敌人，攻守兼备。' },
        { name: '纳米激素', en: 'NANO BOOST', desc: '强化队友的伤害与减伤，团战核心。' }
      ],
      voice: '“老兵不死。”',
      palette: ['#3c6ea8', '#e5d8b8']
    },
    {
      id: 'zenyatta', name: '禅雅塔', en: 'ZENYATTA', role: 'support', origin: '尼泊尔 · 香巴里', difficulty: 2,
      tagline: '平衡，存在于每一次呼吸。',
      bio: '游历世界的智械僧侣，以谐与乱平衡战局。',
      story: '禅雅塔是香巴里寺院的智械僧侣，也是源氏的精神导师。他相信人类与机械可以共存，也相信苦难是理解世界的入口。他漂浮于战场之上，用谐音治愈，用毁灭回应。',
      look: 'a floating robotic monk with golden orbs orbiting around him, orange robes, serene meditative pose',
      skills: [
        { name: '灭', en: 'ORB OF DESTRUCTION', desc: '发射能量球，稳定的中远程输出。' },
        { name: '谐', en: 'ORB OF HARMONY', desc: '持续治疗一名队友，无需照看。' },
        { name: '乱', en: 'ORB OF DISCORD', desc: '标记敌人，使其承受更多伤害。' },
        { name: '圣', en: 'TRANSCENDENCE', desc: '进入无敌状态，为周围队友持续治疗。' }
      ],
      voice: '“苦难，是通往真理的路。”',
      palette: ['#e0a83c', '#b85a2a']
    },
    {
      id: 'kiriko', name: '雾子', en: 'KIRIKO', role: 'support', origin: '日本 · 东京', difficulty: 2,
      tagline: '灵狐，与我同行。',
      bio: '神社巫女兼忍者，继承母亲的治疗术与父亲的刀法。',
      story: '雾子·铃木在东京的神社长大，同时接受巫女与忍者的训练。她能召唤灵狐之力治愈同伴，也能用苦无精准制敌。她守护的不只是城市，还有那些被遗忘的传统。',
      look: 'a japanese shrine maiden ninja with a fox spirit, white and red outfit, kunai in hand, torii gate background',
      skills: [
        { name: '苦无', en: 'KUNAI', desc: '投掷苦无，精准命中造成高额伤害。' },
        { name: '治疗符', en: 'HEALING OFUDA', desc: '抛出符纸，为队友持续恢复生命。' },
        { name: '瞬', en: 'SWIFT STEP', desc: '穿墙瞬移至队友身边，快速支援。' },
        { name: '狐', en: 'KITSUNE RUSH', desc: '召唤灵狐，为队伍提供加速与增益。' }
      ],
      voice: '“灵狐，请借我力量。”',
      palette: ['#e04a4a', '#f0e6dc']
    },
    {
      id: 'moira', name: '莫伊拉', en: 'MOIRA', role: 'support', origin: '爱尔兰 · 都柏林', difficulty: 2,
      tagline: '知识，值得一切代价。',
      bio: '争议不断的天才科学家，以生化能量汲取与治愈。',
      story: '莫伊拉·奥德莱恩是基因学领域的天才，也是守望先锋伦理委员会最头疼的名字。她不在乎规则，只在乎答案。她可以救人，也可以夺走生命，而这两者对她而言，只是同一场实验的两面。',
      look: 'an irish scientist with asymmetric dark purple outfit, glowing biotic energy in hands, sharp gaze',
      skills: [
        { name: '生化能量', en: 'BIOTIC GRASP', desc: '吸取敌人生命，同时为自己回复能量。' },
        { name: '生化之球', en: 'BIOTIC ORB', desc: '抛出治疗或伤害球，在空间中持续作用。' },
        { name: '消散', en: 'FADE', desc: '化为虚影瞬移，期间免疫伤害。' },
        { name: '聚合射线', en: 'COALESCENCE', desc: '同时治疗队友并伤害敌人的长距离光束。' }
      ],
      voice: '“科学，需要牺牲。”',
      palette: ['#8a5ad6', '#e0c04a']
    }
  ];

  /* ---------------- 地图 ---------------- */
  var MAP_TYPES = [
    { key: 'all', name: '全部', en: 'ALL' },
    { key: 'escort', name: '推车', en: 'ESCORT' },
    { key: 'control', name: '占点', en: 'CONTROL' },
    { key: 'assault', name: '攻防', en: 'ASSAULT' },
    { key: 'hybrid', name: '混合', en: 'HYBRID' },
    { key: 'push', name: '机动推进', en: 'PUSH' },
    { key: 'flashpoint', name: '闪点', en: 'FLASHPOINT' },
    { key: 'clash', name: '交锋', en: 'CLASH' }
  ];

  var maps = [
    {
      id: 'kingsrow', name: '国王大道', en: 'KING’S ROW', type: 'hybrid', location: '英国 · 伦敦',
      desc: '雨夜中的伦敦街头，维多利亚建筑与地下车站交织，是守望先锋最具代表性的战场之一。',
      tips: ['第一阶段巷战密集，注意侧翼绕后', '终点前的长直道适合远程压制', '利用二层平台争夺高台视野'],
      look: 'a rainy london street at night with victorian buildings and a futuristic underground station, wet cobblestone reflections'
    },
    {
      id: 'hollywood', name: '好莱坞', en: 'HOLLYWOOD', type: 'hybrid', location: '美国 · 洛杉矶',
      desc: '电影片场与阳光街道的组合，从制片厂到终点的推车路段充满高低差与掩体。',
      tips: ['开局高台是必争之地', '片场内部狭窄，适合近距离英雄', '终点前注意二楼窗口的狙击'],
      look: 'a hollywood film studio backlot at golden hour with palm trees and movie sets, cinematic haze'
    },
    {
      id: 'gibraltar', name: '直布罗陀', en: 'WATCHPOINT: GIBRALTAR', type: 'escort', location: '直布罗陀 · 岩石要塞',
      desc: '建在悬崖上的守望先锋监测站，海风、机库与发射台构成层次分明的推车路线。',
      tips: ['第一段可利用机库高台', '中段开阔，注意空中威胁', '终点前的地形适合拖延与反打'],
      look: 'a cliffside watchpoint base on the rock of gibraltar overlooking the sea at dusk, futuristic hangar'
    },
    {
      id: 'ilios', name: '伊利奥斯', en: 'ILIÔS', type: 'control', location: '希腊 · 爱琴海',
      desc: '白色房屋与蓝色圆顶的海岛小镇，三处控制点风格各异，深井与灯塔是经典地标。',
      tips: ['深井点位注意被推下悬崖', '灯塔高低差大，优先占高', '废墟点位掩体多，适合近距离'],
      look: 'a greek island town with white buildings and blue domes by the aegean sea, sunset, cliffs'
    },
    {
      id: 'lijiang', name: '漓江塔', en: 'LIJIANG TOWER', type: 'control', location: '中国 · 漓江',
      desc: '夜色中的江畔塔楼与庭院，从控制中心到花园，融合了现代都市与东方园林。',
      tips: ['控制中心中央柱子可绕后', '花园点位开阔，注意远程', '夜市狭窄，适合近战爆发'],
      look: 'a chinese riverside tower district at night with lanterns and a modern skyline, misty river'
    },
    {
      id: 'hanamura', name: '花村', en: 'HANAMURA', type: 'assault', location: '日本 · 花村',
      desc: '樱花与神社环绕的岛田家族领地，经典的双点攻防地图，庭院与城堡层层递进。',
      tips: ['A 点大门是主要交火线', 'B 点内部通道复杂，注意绕后', '樱花庭院适合远程消耗'],
      look: 'a japanese temple town with cherry blossoms and a traditional castle at dusk, torii gates'
    },
    {
      id: 'esperanca', name: '埃斯佩兰萨', en: 'ESPERANÇA', type: 'push', location: '葡萄牙 · 里斯本',
      desc: '色彩斑斓的海岸小镇，机动推进模式下的长线拉锯，高低差与狭窄巷道并存。',
      tips: ['机器人行进路线两侧都有高台', '狭窄巷道适合控制型英雄', '终点前注意防守方复活点优势'],
      look: 'a colorful portuguese coastal town with tiled buildings and a futuristic train, steep streets'
    },
    {
      id: 'newqueen', name: '新皇后街', en: 'NEW QUEEN STREET', type: 'push', location: '加拿大 · 多伦多',
      desc: '雪夜中的现代城市街道，电车与商铺构成推进路线，是机动推进模式的代表地图。',
      tips: ['中央广场是争夺焦点', '利用商铺内部通道绕后', '雪夜低能见度下注意信息获取'],
      look: 'a snow-covered canadian city street with modern buildings and streetcars at night, winter lights'
    }
  ];

  /* ---------------- 模式 ---------------- */
  var modes = [
    {
      idx: '01', name: '快速游戏', en: 'QUICK PLAY', tag: '休闲',
      desc: '最直接的进入方式，随机地图与模式，无需等待太久。',
      detail: '适合熟悉英雄与地图。胜负不影响段位，节奏轻快，是新手了解守望先锋的第一站。'
    },
    {
      idx: '02', name: '竞技比赛', en: 'COMPETITIVE', tag: '排位',
      desc: '以段位衡量实力，从青铜到宗师，每一局都关乎排名。',
      detail: '需要达到一定等级后解锁。胜负会改变段位分数，赛季结束后根据段位发放竞技奖励。'
    },
    {
      idx: '03', name: '街机先锋', en: 'ARCADE', tag: '轮换',
      desc: '规则不断变化的实验场，从 1v1 到随机英雄，每周都有新玩法。',
      detail: '包含多种限时规则与特殊模式，完成街机比赛可获得额外的战利品奖励。'
    },
    {
      idx: '04', name: '自定义游戏', en: 'CUSTOM GAME', tag: '自由',
      desc: '自定义规则、地图与参数，练枪、跑图或与朋友整活。',
      detail: '可调整英雄属性、技能冷却、重力等参数，也是社区创作与训练地图的入口。'
    },
    {
      idx: '05', name: '活动限时模式', en: 'SEASONAL EVENTS', tag: '限时',
      desc: '随节日与版本上线的限时玩法，通常伴随限定皮肤与奖励。',
      detail: '如夏季运动会、万圣夜惊魂、雪国仙境等，活动结束后玩法会暂时下线。'
    }
  ];

  /* ---------------- 竞技段位 ---------------- */
  var ranks = [
    { name: '青铜', en: 'BRONZE', color: '#b07b4a' },
    { name: '白银', en: 'SILVER', color: '#9aa7b4' },
    { name: '黄金', en: 'GOLD', color: '#d4a12a' },
    { name: '白金', en: 'PLATINUM', color: '#4fb3c4' },
    { name: '钻石', en: 'DIAMOND', color: '#4a7fe0' },
    { name: '大师', en: 'MASTER', color: '#9a6fd6' },
    { name: '宗师', en: 'GRANDMASTER', color: '#e05a4a' },
    { name: '冠军', en: 'CHAMPION', color: '#f99e1a' }
  ];

  /* ---------------- 阵营 ---------------- */
  var factions = [
    { name: '守望先锋', en: 'OVERWATCH', imgKey: 'winston', desc: '由各国精英组成的维和力量，在智械危机中集结，也在争议与分裂中解散，又被一封召回信号重新唤醒。' },
    { name: '黑爪', en: 'TALON', imgKey: 'reaper', desc: '在暗处操纵世界的组织，相信冲突与进化。它渗透政商与军事网络，把每一场危机都当作筹码。' },
    { name: '智械 / 虚无', en: 'OMNIC', imgKey: 'ramattra', desc: '为机械生命争取生存空间的阵营。和平与复仇的路线之争，让智械的立场始终在摇摆。' },
    { name: 'MEKA / 各国防卫', en: 'LOCAL FORCES', imgKey: 'dva', desc: '韩国的 MEKA、埃及的军部、巴西的民众力量——没有加入守望先锋的人，也在用自己的方式守护家园。' }
  ];

  /* ---------------- 时间线 ---------------- */
  var timeline = [
    { year: '2046', title: '智械危机爆发', desc: '智械中枢发动全球叛乱，人类文明在钢铁洪流前节节败退。' },
    { year: '2047', title: '守望先锋成立', desc: '联合国集结全球精英，守望先锋作为维和力量登上历史舞台。' },
    { year: '2050s', title: '黄金年代', desc: '英雄们成为一代人的偶像，战争结束，世界迎来短暂的和平。' },
    { year: '2060s', title: '阴影与质疑', desc: '暗部行动曝光，组织内部裂痕加深，公众的信任开始瓦解。' },
    { year: '2070s', title: '佩特拉斯法案', desc: '守望先锋被裁定为非法组织，英雄们四散，基地被封存。' },
    { year: '2076', title: '召回信号', desc: '温斯顿按下召回按钮，向散落世界各地的旧日战友发出呼唤。' },
    { year: '2077', title: '归来', desc: '守望先锋 2 时代开启，新的威胁与旧的恩怨一同苏醒。' }
  ];

  /* ---------------- 资讯 ---------------- */
  var news = [
    { date: '2026-11-18', cat: '版本', title: '第 18 赛季「无界」正式上线', excerpt: '全新英雄平衡调整、地图轮换与赛季通行证同步开放。', body: '第 18 赛季以「无界」为主题，对多名重装与支援英雄进行了数值调整，并加入全新赛季通行证与限定外观。同时，竞技模式将启用新的段位衰减规则。' },
    { date: '2026-10-30', cat: '英雄', title: '新支援英雄「雾子」加入战场', excerpt: '灵狐之力登场，兼具治疗、位移与爆发能力。', body: '雾子以神社巫女与忍者的双重身份加入战斗。她的治疗符与瞬移能力为支援位带来了全新的机动思路，灵狐大招则可在团战中提供强力的推进增益。' },
    { date: '2026-10-02', cat: '竞技', title: '竞技段位与奖励机制更新', excerpt: '段位重置、奖励结算与匹配规则同步调整。', body: '本赛季竞技模式将依据上赛季表现进行软重置，并优化高分段匹配质量。赛季结束时，玩家可根据最终段位领取竞技点数与专属头像。' },
    { date: '2026-08-15', cat: '活动', title: '夏季运动会限时回归', excerpt: '卢西奥球、限定皮肤与夏日主题地图再度开放。', body: '一年一度的夏季运动会回归，包含卢西奥球与动感斗球等经典玩法。活动期间完成挑战可解锁限定外观与喷漆。' },
    { date: '2026-07-08', cat: '版本', title: '周年庆典与经典地图轮换', excerpt: '多张经典地图回归，周年限定奖励开放领取。', body: '为庆祝上线周年，花村、国王大道等经典地图限时回归轮换池，登录即可领取周年纪念头像与喷漆。' },
    { date: '2026-06-20', cat: '地图', title: '机动推进地图池扩充', excerpt: '新皇后街与埃斯佩兰萨加入常规轮换。', body: '两张机动推进地图正式加入快速游戏与竞技轮换池，开发团队同时调整了机器人行进速度与终点判定范围。' }
  ];

  window.OW = {
    roles: ROLES,
    heroes: heroes,
    mapTypes: MAP_TYPES,
    maps: maps,
    modes: modes,
    ranks: ranks,
    factions: factions,
    timeline: timeline,
    news: news,
    art: { heroes: HERO_ART, maps: MAP_ART, home: HOME_ART, lore: LORE_ART }
  };
})();
