import type { DraftImage, DraftRecord } from "@/lib/types";

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const NIGHT_STREET_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#141821"/>
      <stop offset="55%" stop-color="#222938"/>
      <stop offset="100%" stop-color="#353139"/>
    </linearGradient>
    <radialGradient id="lamp" cx="68%" cy="38%" r="36%">
      <stop offset="0%" stop-color="#FFCF86" stop-opacity="0.95"/>
      <stop offset="35%" stop-color="#E79E52" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#E79E52" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1A1D24"/>
      <stop offset="100%" stop-color="#0E1015"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#sky)"/>
  <rect x="40" y="130" width="130" height="270" fill="#171C26"/>
  <rect x="190" y="95" width="150" height="305" fill="#131720"/>
  <rect x="460" y="140" width="170" height="260" fill="#181D27"/>
  <rect x="650" y="170" width="120" height="230" fill="#151923"/>
  <g fill="#F4C77D" opacity="0.55">
    <rect x="218" y="135" width="18" height="26"/><rect x="252" y="135" width="18" height="26"/>
    <rect x="218" y="185" width="18" height="26"/><rect x="510" y="190" width="22" height="18"/>
    <rect x="548" y="190" width="22" height="18"/><rect x="548" y="230" width="22" height="18"/>
  </g>
  <rect y="390" width="800" height="210" fill="url(#road)"/>
  <circle cx="545" cy="228" r="210" fill="url(#lamp)"/>
  <rect x="540" y="228" width="8" height="190" fill="#101218"/>
  <circle cx="544" cy="228" r="10" fill="#FFF1CF"/>
  <ellipse cx="544" cy="468" rx="95" ry="18" fill="#E8A257" opacity="0.28"/>
  <ellipse cx="290" cy="510" rx="140" ry="12" fill="#D57359" opacity="0.18"/>
  <line x1="0" y1="455" x2="800" y2="455" stroke="#FFFFFF" stroke-opacity="0.08" stroke-dasharray="32 28" stroke-width="3"/>
  <text x="36" y="564" fill="#E7DFD1" fill-opacity="0.58" font-family="monospace" font-size="16">23:18 · RAINY STREET SAMPLE</text>
</svg>
`);

const WORK_DESK_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#1F2227"/>
  <rect x="0" y="380" width="800" height="220" fill="#2D2926"/>
  <rect x="130" y="110" width="380" height="240" rx="12" fill="#0F131A" stroke="#454B57" stroke-width="6"/>
  <rect x="155" y="138" width="160" height="14" rx="4" fill="#5D7EA3" opacity="0.7"/>
  <rect x="155" y="166" width="280" height="10" rx="4" fill="#7D8594" opacity="0.45"/>
  <rect x="155" y="188" width="230" height="10" rx="4" fill="#7D8594" opacity="0.35"/>
  <rect x="155" y="218" width="190" height="72" rx="6" fill="#243040"/>
  <rect x="295" y="350" width="50" height="45" fill="#3B3E46"/>
  <rect x="235" y="392" width="170" height="12" rx="6" fill="#464A54"/>
  <rect x="570" y="295" width="95" height="115" rx="10" fill="#E9E3D8"/>
  <path d="M665 320 C705 320 705 385 665 385" fill="none" stroke="#E9E3D8" stroke-width="14"/>
  <rect x="590" y="438" width="125" height="72" rx="8" fill="#D4C7B4"/>
  <rect x="605" y="454" width="60" height="10" rx="3" fill="#8C4838" opacity="0.7"/>
  <rect x="605" y="472" width="90" height="8" rx="3" fill="#5E574E" opacity="0.5"/>
  <text x="36" y="564" fill="#E7DFD1" fill-opacity="0.55" font-family="monospace" font-size="16">OFFICE DESK + BADGE SAMPLE</text>
</svg>
`);

const COFFEE_GEAR_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#EAE2D6"/>
  <rect x="0" y="410" width="800" height="190" fill="#D7C7B2"/>
  <polygon points="0,0 380,0 170,600 0,600" fill="#FFF9EE" opacity="0.35"/>
  <ellipse cx="410" cy="455" rx="165" ry="26" fill="#B5A189" opacity="0.5"/>
  <rect x="295" y="170" width="210" height="270" rx="22" fill="#2C2A27"/>
  <rect x="315" y="192" width="170" height="76" rx="10" fill="#C7BEB0"/>
  <circle cx="400" cy="230" r="22" fill="#F5F1E9" stroke="#2C2A27" stroke-width="4"/>
  <line x1="400" y1="230" x2="414" y2="218" stroke="#C4492D" stroke-width="3"/>
  <rect x="355" y="340" width="90" height="78" rx="10" fill="#F6F2EA"/>
  <path d="M445 356 C470 356 470 398 445 398" fill="none" stroke="#F6F2EA" stroke-width="9"/>
  <rect x="385" y="295" width="30" height="45" fill="#473429" opacity="0.75"/>
  <text x="36" y="564" fill="#5F5A52" fill-opacity="0.65" font-family="monospace" font-size="16">MORNING SUNLIGHT CORNER SAMPLE</text>
</svg>
`);

function makeDemoImage(
  id: string,
  name: string,
  dataUrl: string
): DraftImage {
  return {
    id,
    name,
    mimeType: "image/svg+xml",
    dataUrl,
    width: 800,
    height: 600,
    sizeBytes: dataUrl.length,
  };
}

export const DEMO_SCENARIOS: DraftRecord[] = [
  {
    id: "demo-late-night-overtime",
    createdAt: Date.now() - 1000 * 60 * 35,
    updatedAt: Date.now() - 1000 * 60 * 35,
    isDemo: true,
    demoTitle: "深夜加班后想发空街，怕像卖惨",
    rawText:
      "十一点多终于把这周最难缠的方案改完了，下楼风吹得挺舒服，路灯底下空荡荡的突然觉得今天没白过。本来想发个朋友圈说一下最近真的快熬干了但也算扛住了，写完又觉得好苦情好矫情，而且老板和组里同事都在朋友圈，发这个会不会像在阴阳怪气表功啊……",
    images: [
      makeDemoImage("demo-img-1", "23点楼下路灯.svg", NIGHT_STREET_SVG),
      makeDemoImage("demo-img-2", "工位电脑和工牌.svg", WORK_DESK_SVG),
    ],
    worries: ["work_boss", "dramatic", "misunderstood"],
    targetPlatforms: ["auto"],
    socialContext: "mixed_acquaintances",
    status: "deciding",
    modelUsed: "Demo 示范报告",
    report: {
      verdict: "tweak",
      verdictLabel: "改改发",
      verdictHeadline: "深夜下班的松弛感值得留，但把「熬干了」和工位照拿掉，瞬间就体面了。",
      untangle: {
        realNeed:
          "你不是在卖惨，你是在享受高压任务落地后，吹到夜风那一刻难得的轻盈感。",
        overthinkingTrap:
          "你把「交代辛苦过程」和「记录此刻放松」混在了一起——前者在有老板的朋友圈确实容易别扭，但后者完全不会。",
        calmVerdict:
          "只留图 1 路灯街景，把所有关于加班、扛住、熬干了的词全删掉，发完你甚至不用屏蔽同事。",
      },
      metrics: {
        cringeRisk: {
          score: 38,
          reason: "原文如果直接发会偏苦情，精简后几乎零尬点。",
        },
        showoffIndex: {
          score: 22,
          reason: "没有刻意炫耀，主要是容易被误读成“隐晦表功”。",
        },
        socialFriction: {
          score: 74,
          reason: "图 2 带电脑和工牌，加上“熬干了”，在有领导的朋友圈敏感度偏高。",
        },
        resonanceValue: {
          score: 78,
          reason: "深夜收工后路灯与晚风的切片，打工人路人看会很有共鸣。",
        },
      },
      photoTriage: {
        overallSummary: "两张图气质完全分裂：图 1 松弛有呼吸感，图 2 班味太重且有隐私隐患。",
        textImageFit: "配图 1 适合 10 字以内的轻句子；千万别配长段情绪总结，会压垮画面的轻盈感。",
        privacyTip: "图 2 桌面疑似有屏幕界面与工牌信息，强烈建议直接删掉，不要发任何公私域。",
        items: [
          {
            index: 1,
            verdict: "cover",
            label: "推荐单发首图",
            reason: "暖色路灯和空街构图克制，不写加班两个字，大家也能感受到安静收工的氛围。",
          },
          {
            index: 2,
            verdict: "drop",
            label: "建议删掉",
            reason: "黑夜工位照+电脑屏最容易被读成“加班打卡给老板看”，且存在信息泄露风险。",
          },
        ],
      },
      platformMatrix: [
        {
          platform: "moments",
          score: 84,
          tag: "best",
          reason: "只发图 1 + 极短一句写晚风，不提工作，熟人和同事都会觉得你状态很稳。",
          antiCringeTip: "别带公司定位，也别在评论区补一句“终于下班了”。",
        },
        {
          platform: "instagram",
          score: 82,
          tag: "best",
          reason: "夜景单图非常适合 Ins，几乎不用解释背景，写个时间点就能直接发。",
          antiCringeTip: "正文留白到 3~5 个词即可，把话交给照片说。",
        },
        {
          platform: "x",
          score: 71,
          tag: "ok",
          reason: "如果想保留一点真实吐槽欲，X 上用一句冷幽默带过反而很自然。",
          antiCringeTip: "别写具体项目细节，把疲惫转成轻描淡写的观察。",
        },
        {
          platform: "xiaohongshu",
          score: 48,
          tag: "caution",
          reason: "纯个人收工瞬间在小红书容易淹没，如果没有情绪金句或同城夜景角度，互动会偏冷。",
          antiCringeTip: "要发就当深夜城市切片发，不要写私人加班情绪流水账。",
        },
        {
          platform: "private_vault",
          score: 65,
          tag: "ok",
          reason: "如果你其实很想完整吐槽这周有多累，那就把长段话存在这里，对外只发轻版本。",
          antiCringeTip: "情绪留树洞，体面留外面，两全其美。",
        },
      ],
      bestPlatform: "moments",
      copyVariants: {
        moments: {
          minimal: {
            body: "23:18，晚风不错。",
            note: "完全去除了班味和苦情，同事看到不尴尬，懂的人自然懂。",
          },
          relaxed: {
            body: "忙完下楼刚好起风，这会儿的路灯比白天好看很多。",
            note: "像活人随口一说，保留了收工的松弛感，没有任何讨表扬的痕迹。",
          },
          expressive: {
            body: "磨了一周的事今晚总算落地。下楼时街上已经没人了，吹了两分钟风，觉得今天还是值得记一笔。",
            note: "如果你想给最近的状态留个完整注脚，这样写克制、体面、不卖惨。",
          },
        },
        xiaohongshu: {
          minimal: {
            title: "23点的风",
            body: "下楼那一刻，突然觉得今天没白过。",
            tags: ["深夜切片", "下班瞬间"],
            note: "安静的城市夜景风，拒绝强行灌鸡汤。",
          },
          relaxed: {
            title: "收工晚一点，反而捡到一整条空街",
            body: "原本满脑子都是改稿和疲惫，推开大楼门吹到风的那三秒，脑子突然安静下来了。成年人的重启键有时候就这么便宜。",
            tags: ["深夜下班", "城市夜归人"],
            note: "从个人经历升出一句克制共鸣，陌生人刷到会点头。",
          },
          expressive: {
            title: "23:18，和一整周的紧绷正式和解",
            body: "这周几乎每天都在和同一个方案死磕，刚才发完最后一版下楼，街上只剩暖黄路灯和一点湿润的晚风。\n\n没急着打车，慢慢走了两百米。原来累到极点之后，真正能接住自己的不是大餐，而是什么都不用再想的这十分钟。",
            tags: ["下班时刻", "打工人日常", "深夜漫步"],
            note: "节奏柔和有画面感，适合想在公域找同频共振的时候。",
          },
        },
        instagram: {
          minimal: {
            body: "23:18.",
            note: "最经典的 Ins 低负担写法，零解释成本。",
          },
          relaxed: {
            body: "late wind, quiet street, finally done.",
            note: "淡淡的收工感，和夜景光线非常搭。",
          },
          expressive: {
            body: "a long week wrapped up at 23:18. walked two blocks just for the cold air.",
            tags: ["nightwalk", "afterhours"],
            note: "简洁自然，没有刻意凹文艺腔。",
          },
        },
        x: {
          minimal: {
            body: "十一点半的晚风居然比咖啡管用。",
            note: "轻快、零包袱，像随手发的一条微观察。",
          },
          relaxed: {
            body: "改完方案下楼那一刻差点原谅了这周一到周五。晚风是真的会骗人。",
            note: "带一点克制自嘲，很有活人感。",
          },
          expressive: {
            body: "发现自己每周最平静的时间既不是周末早上，也不是发薪日，而是把最难缠的活干完、深夜一个人走出办公楼吹到风的前五分钟。",
            note: "结构清晰有洞察，适合在 X 引发轻量共鸣。",
          },
        },
      },
      audienceTheater: {
        realityCheck:
          "你在楼下纠结了十五分钟，朋友圈里 90% 的人划过去只会停 1.5 秒，顺手点个赞就去睡了。",
        reactions: [
          {
            persona: "普通微信好友",
            roleTag: "熟人圈",
            dwellSeconds: "1.6 秒",
            thought: "夜景挺好看的，这会儿还没睡啊，顺手点个赞。",
            emotionalImpact: "chill",
          },
          {
            persona: "同事 / 领导",
            roleTag: "职场视角",
            dwellSeconds: "1.9 秒",
            thought: "（删掉图2和抱怨后）哦，下班挺晚，但看着情绪挺平和，没啥可多想的。",
            emotionalImpact: "neutral",
          },
          {
            persona: "小红书 / 公域路人",
            roleTag: "陌生人流",
            dwellSeconds: "2.4 秒",
            thought: "这路灯色调挺安静的，我昨天也是这个点下的班。",
            emotionalImpact: "positive",
          },
          {
            persona: "挑刺杠精（提前脱敏）",
            roleTag: "最坏脑补",
            dwellSeconds: "2.8 秒",
            thought: "“又一个深夜晒加班的”——但只要你不提加班也不拍电脑，他连吐槽的抓手都没有。",
            emotionalImpact: "spicy",
          },
        ],
      },
    },
  },
  {
    id: "demo-coffee-machine-flex",
    createdAt: Date.now() - 1000 * 60 * 120,
    updatedAt: Date.now() - 1000 * 60 * 120,
    isDemo: true,
    demoTitle: "买了小贵咖啡机想晒，怕像凡尔赛",
    rawText:
      "攒了半年预算终于把心心念念的家用半自动咖啡机搬回家了，今天早上第一次拉出勉强能看的一杯，阳光照在台面上真的巨开心！很想发朋友圈纪念一下，但机器确实不便宜，发出来会不会让人觉得我在显摆生活品质或者很装啊？",
    images: [
      makeDemoImage("demo-img-3", "清晨阳光咖啡角.svg", COFFEE_GEAR_SVG),
    ],
    worries: ["showoff", "no_likes"],
    targetPlatforms: ["moments", "xiaohongshu"],
    socialContext: "mixed_acquaintances",
    status: "deciding",
    modelUsed: "Demo 示范报告",
    report: {
      verdict: "post",
      verdictLabel: "直接发",
      verdictHeadline: "把焦点放在「第一次做成功的小开心」上，不仅不装，还挺可爱。",
      untangle: {
        realNeed:
          "你为一件喜欢很久的东西认真存钱并学会使用它，这份踏实的满足感很想被记录下来。",
        overthinkingTrap:
          "你把「展示价格」和「展示开心」画了等号——只要你不刻意给 Logo 和价格特写，大家看到的只是清晨一杯热咖啡。",
        calmVerdict:
          "完全可以发！在朋友圈把视角落到「翻车/手忙脚乱/终于喝上」的自嘲细节，在小红书则可以大大方方分享选机和首杯体验。",
      },
      metrics: {
        cringeRisk: {
          score: 18,
          reason: "真实且有生活温度，几乎没有社死风险。",
        },
        showoffIndex: {
          score: 34,
          reason: "不露价格标签、不摆拍精致哲学句，就没有凡尔赛感。",
        },
        socialFriction: {
          score: 15,
          reason: "极安全的日常兴趣话题，老少皆宜，无职场敏感度。",
        },
        resonanceValue: {
          score: 86,
          reason: "晨光、咖啡角、新手上手是天然高好感度的生活切片。",
        },
      },
      photoTriage: {
        overallSummary: "清晨斜射光很有层次感，色调克制，没有任何生硬的“摆拍广告味”。",
        textImageFit: "画面本身已经足够舒服，文案切忌写“提升生活幸福感”这类大道理，越具体越自然。",
        privacyTip: "无需特别打码，避开快递单或明显价签即可。",
        items: [
          {
            index: 1,
            verdict: "cover",
            label: "推荐首图",
            reason: "光线干净、构图稳重，一眼看去是温暖日常，而不是炫耀器材参数。",
          },
        ],
      },
      platformMatrix: [
        {
          platform: "xiaohongshu",
          score: 92,
          tag: "best",
          reason: "小红书极吃「攒钱拿下心头好 + 新手第一杯真实记录」，陌生人不仅不会觉得装，还会来问型号和磨豆参数。",
          antiCringeTip: "大大方方写选机纠结过程或第一杯的小失误，真实感最加分。",
        },
        {
          platform: "moments",
          score: 85,
          tag: "best",
          reason: "作为生活喜悦分享完全过关，用一句带点自嘲的短句就能把炫耀感降到零。",
          antiCringeTip: "不写型号不写价格，如果朋友感兴趣评论来问再自然回复。",
        },
        {
          platform: "instagram",
          score: 83,
          tag: "ok",
          reason: "晨光+咖啡角是 Ins 最经典的低压力题材，配三个词就完事。",
          antiCringeTip: "不用加满屏咖啡 hashtag，保持清清爽爽。",
        },
        {
          platform: "x",
          score: 60,
          tag: "ok",
          reason: "适合用轻吐槽口吻发（比如“为了省咖啡钱花了三千块”），反差幽默很吃香。",
          antiCringeTip: "走自嘲经济学路线，比单纯晒图更有意思。",
        },
        {
          platform: "private_vault",
          score: 40,
          tag: "ok",
          reason: "这么纯粹的开心完全没必要藏起来，发出去吧。",
          antiCringeTip: "偶尔允许自己大方高兴一次。",
        },
      ],
      bestPlatform: "xiaohongshu",
      copyVariants: {
        moments: {
          minimal: {
            body: "早，家庭咖啡馆试营业第一天。",
            note: "轻松幽默，完全没有炫耀压力。",
          },
          relaxed: {
            body: "纠结了半年还是搬回来了，今早手忙脚乱半小时，总算喝上一杯像样的。",
            note: "用“手忙脚乱”天然消解精致装腔感，读起来像老朋友聊天。",
          },
          expressive: {
            body: "为了这杯早安咖啡，先是攒了半年预算，今早又浪费了三份豆子。阳光照在台面上的时候觉得，偶尔纵容一下自己的小执念挺好。",
            note: "真诚坦荡，有来龙去脉，完全不端着。",
          },
        },
        xiaohongshu: {
          minimal: {
            title: "家庭咖啡角试营业",
            body: "观望半年终于落地，今天的第一杯虽然奶泡有点粗，但开心是真的。",
            tags: ["家庭咖啡角", "咖啡日常"],
            note: "自然好入口，不营销不浮夸。",
          },
          relaxed: {
            title: "攒了半年预算拿下咖啡机，新手第一杯实录",
            body: "买之前反复劝退自己“会不会吃灰”，今天早上第一次听见萃取声、阳光刚好斜照在桌角的时候，觉得这半年的纠结值了。\n\n拉花目前还是抽象派，打算每天练一杯看看一个月后长啥样。",
            tags: ["家用咖啡机", "早C日常", "新手拉花"],
            note: "既有真实心情又有后续互动钩子，非常贴合小红书语境。",
          },
          expressive: {
            title: "犹豫半年还是把半自动搬回家了｜第一杯真实体验",
            body: "一直担心买回来变成大型摆件，纠结了大半年终于在预算攒够那天直接下单。\n\n今早实际操作下来：\n1. 预热和清理确实比速溶麻烦，但清晨安静做一杯的过程很解压；\n2. 前两杯流速全翻车，第三杯才算勉强能喝；\n3. 如果你也是每天必喝一杯的人，早买早享受是真的。\n\n有同款新手练拉花的建议欢迎丢给我。",
            tags: ["咖啡机开箱", "家庭咖啡角", "居家日常"],
            note: "信息结构干净利落，无半句营销腔，容易吸引同好交流。",
          },
        },
        instagram: {
          minimal: {
            body: "day 1, home brew.",
            note: "极简自然，光影本身就够好看。",
          },
          relaxed: {
            body: "waited six months for this corner. still terrible at latte art.",
            note: "带一点轻自嘲，完全不装。",
          },
          expressive: {
            body: "morning light hit the counter just right. first drinkable cup after three failed shots.",
            tags: ["homecafe"],
            note: "细节真实，读感松弛。",
          },
        },
        x: {
          minimal: {
            body: "为了每天省 25 块咖啡钱，我成功花掉了一大笔钱。但真香。",
            note: "X 平台最受欢迎的冷幽默句式。",
          },
          relaxed: {
            body: "攒半年预算买咖啡机，今早浪费三份豆子终于拉出一杯勉强能喝的。快乐是真的，账是不能细算的。",
            note: "松弛、坦诚，毫无凡尔赛感。",
          },
          expressive: {
            body: "成年人买一件观望了半年的贵东西，最爽的不是拆快递那一刻，而是第二天早上阳光照在桌上、你亲手用它做出第一杯勉强及格的咖啡。",
            note: "精准戳中生活心理，克制又有余味。",
          },
        },
      },
      audienceTheater: {
        realityCheck:
          "真正会因为你买台咖啡机就酸你的人几乎不存在；大家刷到晨光和咖啡，第一反应大多是“看着挺舒服”。",
        reactions: [
          {
            persona: "普通微信好友",
            roleTag: "熟人圈",
            dwellSeconds: "2.3 秒",
            thought: "哇这角落光线不错，下次去你家蹭咖啡。",
            emotionalImpact: "positive",
          },
          {
            persona: "同事 / 领导",
            roleTag: "职场视角",
            dwellSeconds: "1.4 秒",
            thought: "挺会过日子的，点赞划走。",
            emotionalImpact: "chill",
          },
          {
            persona: "小红书 / 公域路人",
            roleTag: "陌生人流",
            dwellSeconds: "3.2 秒",
            thought: "请问这是哪款机器呀，新手容易上手吗？",
            emotionalImpact: "positive",
          },
          {
            persona: "挑刺杠精（提前脱敏）",
            roleTag: "最坏脑补",
            dwellSeconds: "2.0 秒",
            thought: "“过两个月肯定吃灰”——一句玩笑话而已，自己提前自嘲过就完全免疫。",
            emotionalImpact: "spicy",
          },
        ],
      },
    },
  },
  {
    id: "demo-workplace-vent",
    createdAt: Date.now() - 1000 * 60 * 300,
    updatedAt: Date.now() - 1000 * 60 * 300,
    isDemo: true,
    demoTitle: "对职场奇葩流程想开麦，纠结要不要发",
    rawText:
      "受不了了，今天开会为了一个两分钟就能定下来的按钮文案，五个部门拉着开了两小时会，最后结论是“再拉一个对齐会”。我现在气得想在朋友圈发一句“有些会议存在的唯一意义就是证明参会的人今天没闲着”，但万一被同组或者其他部门同事截图就完了，不发又憋得难受。",
    images: [],
    worries: ["work_boss", "misunderstood", "dramatic"],
    targetPlatforms: ["moments", "x"],
    socialContext: "mixed_acquaintances",
    status: "deciding",
    modelUsed: "Demo 示范报告",
    report: {
      verdict: "hold",
      verdictLabel: "先别发",
      verdictHeadline: "朋友圈千万别发，气头上的金句杀伤力最大，也最容易明天醒来后悔。",
      untangle: {
        realNeed:
          "你刚刚经历了两小时毫无产出的精力消耗，现在极度需要把那股荒谬感和憋屈倒出来。",
        overthinkingTrap:
          "你其实不是“过度担心”——在有同事的朋友圈发这种精准扫射，就算分组也有漏网或截图风险，这回你的直觉救了你。",
        calmVerdict:
          "朋友圈直接劝退！建议二选一：要么彻底匿名化发去 X 当一条脱离具体公司的通用冷笑话；要么原封不动存进本地树洞骂痛快，明天早上你会感谢今天没发出去的自己。",
      },
      metrics: {
        cringeRisk: {
          score: 42,
          reason: "句子本身挺好笑，不算尬，但场景一旦对号入座会很社死。",
        },
        showoffIndex: {
          score: 10,
          reason: "纯属情绪宣泄，没有炫耀成分。",
        },
        socialFriction: {
          score: 94,
          reason: "极高风险！刚开完五部门会就发会议讽刺，极易被精准截图对号入座。",
        },
        resonanceValue: {
          score: 88,
          reason: "脱离具体人物后，是全网打工人共通的荒诞幽默。",
        },
      },
      platformMatrix: [
        {
          platform: "private_vault",
          score: 95,
          tag: "best",
          reason: "先存进树洞把火气完整留下来，零职场风险，过 24 小时如果还想发，情绪也已经降温到安全区。",
          antiCringeTip: "允许自己在这里骂得更直白，发泄完就把手机放下喝口水。",
        },
        {
          platform: "x",
          score: 80,
          tag: "ok",
          reason: "如果你的 X 账号和现实同事完全隔离，把“五个部门/按钮文案”模糊掉，写成一句通用职场冷观察非常合适。",
          antiCringeTip: "延迟到明天再发，彻底切断和今天这场会的时间关联。",
        },
        {
          platform: "xiaohongshu",
          score: 52,
          tag: "caution",
          reason: "纯发泄吐槽在小红书容易引来互相输出负能量或被同行认出细节。",
          antiCringeTip: "若真要发，改写成纯客观的“低效会议观察”，别带具体人数和项目元素。",
        },
        {
          platform: "instagram",
          score: 20,
          tag: "avoid",
          reason: "纯文字职场吐槽与 Ins 视觉语境格格不入。",
          antiCringeTip: "完全不建议发这里。",
        },
        {
          platform: "moments",
          score: 12,
          tag: "avoid",
          reason: "强烈劝退！即使开了分组，微信好友列表里也总有你忘了分进去的半熟同事。",
          antiCringeTip: "真想吐槽请私聊最铁的 1 个朋友语音骂三分钟，绝不要发朋友圈。",
        },
      ],
      bestPlatform: "private_vault",
      copyVariants: {
        moments: {
          minimal: {
            body: "（建议不发朋友圈；若实在想留痕迹）今天电量耗尽，提前关机。",
            note: "只表达疲惫，不攻击任何人或任何会，百分百安全。",
          },
          relaxed: {
            body: "（真要发请务必仅好友分组）开了半天会，现在最想做的事是找个没人说话的地方发呆十分钟。",
            note: "把矛头从“讽刺开会的人”收回到“自己累了”，安全系数立刻拉满。",
          },
          expressive: {
            body: "（强烈建议改存树洞）有时候觉得现代办公最消耗人的不是难题本身，而是把一件简单的事反复包装成复杂流程的过程。",
            note: "即使这样写更克制，仍然不建议在刚散会的当天发朋友圈。",
          },
        },
        xiaohongshu: {
          minimal: {
            title: "今日份职场荒诞",
            body: "花两小时开会，只为决定下次再开一个会。",
            tags: ["职场日常"],
            note: "去掉所有可定位到具体团队的细节，只留通用幽默。",
          },
          relaxed: {
            title: "有没有一种会，开完唯一的产出是预约下一次会",
            body: "今天又见识到了经典套娃流程：为了一个其实十分钟就能拍板的小细节，拉了一堆人反复对齐，最后散会结论是“明天再拉个对齐会”。\n\n感觉大脑电量被吸干了，但事情进度条停在 0%。",
            tags: ["打工人吐槽", "职场观察"],
            note: "脱敏彻底，陌生人评论区会陪你一起笑，顺便帮你把气消了。",
          },
          expressive: {
            title: "为什么越小的决定，越容易开成两小时马拉松",
            body: "今天切身体会到帕金森琐碎定理：真正复杂的大架构大家往往不敢乱插话，反而是人人都能看懂的细节，每个人都会忍不住发表十分钟意见。\n\n结果就是消耗了两小时集体精力，产出了一个“下次再对齐”的待办。下次遇到这种会，真得提前准备二选一投票。",
            tags: ["职场思维", "高效沟通", "打工人"],
            note: "把情绪升维成冷静观察，既释放了憋屈，又完全不显失态。",
          },
        },
        instagram: {
          minimal: {
            body: "meetings about scheduling another meeting.",
            note: "如果非要在 Story 发一句，英文短句更抽离，不容易被熟人过度代入。",
          },
          relaxed: {
            body: "social battery: 0%. brain cells lost in a two-hour sync.",
            note: "偏轻量调侃，不针对具体人。",
          },
          expressive: {
            body: "two hours just to agree that we need another alignment call. logging off early for my sanity.",
            note: "只建议发给非工作圈小号。",
          },
        },
        x: {
          minimal: {
            body: "开两小时会，唯一共识是明天再开一个对齐会。",
            note: "极短冷笑话，匿名公域账号发起来最爽。",
          },
          relaxed: {
            body: "人类发明的最奇妙闭环：拉一个会，专门用来决定下周要拉什么会。",
            note: "完全脱敏成通用吐槽，明天发最稳妥。",
          },
          expressive: {
            body: "帕金森琐碎定理诚不我欺：两分钟能拍板的小改动，拉满五个角色能讨论两小时，最后以“会后再拉个对齐会”优雅收场。消耗全员精力，推进进度 0%。",
            note: "有观点有节奏，适合非实名 X 账号输出。",
          },
        },
      },
      audienceTheater: {
        realityCheck:
          "这条不同于日常分享——职场抱怨在朋友圈里确实会被放大镜看，所以这次不是你拧巴，是你真的需要刹车。",
        reactions: [
          {
            persona: "普通微信好友",
            roleTag: "熟人圈",
            dwellSeconds: "2.2 秒",
            thought: "哈哈哈哈太真实了，你今天这是被哪个会气着了？",
            emotionalImpact: "positive",
          },
          {
            persona: "同事 / 领导",
            roleTag: "职场视角",
            dwellSeconds: "6.5 秒",
            thought: "刚散会就发这个，这是在点刚才提意见的那个部门吧……（开始脑补甚至截图）",
            emotionalImpact: "spicy",
          },
          {
            persona: "小红书 / 公域路人",
            roleTag: "陌生人流",
            dwellSeconds: "2.5 秒",
            thought: "笑死，我们公司也这样，世另我。",
            emotionalImpact: "positive",
          },
          {
            persona: "明早九点的你自己",
            roleTag: "冷静复盘",
            dwellSeconds: "4.0 秒",
            thought: "幸好昨晚没发朋友圈，不然今天在茶水间碰见刚才参会的同事也太脚趾抠地了。",
            emotionalImpact: "chill",
          },
        ],
      },
    },
  },
];
