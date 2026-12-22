export type Lang = 'en' | 'zh';

export interface ProjectCase {
  id: 'red-hill' | 'mosman' | 'bondi';
  image: string;
  /** Optional 5-8 transparent PNG slices generated via ZoeDepth/SAM (threejs-parallax-skill) */
  parallaxLayers?: string[];
  /** Drop compressed Draco .glb into public/models/ to override procedural 3D automatically */
  glbUrl: string;
  en: {
    suburb: string;
    location: string;
    title: string;
    desc: string;
    budget: string;
    duration: string;
    area: string;
    hotspots: Array<{ pos: [number, number, number]; label: string; detail: string }>;
  };
  zh: {
    suburb: string;
    location: string;
    title: string;
    desc: string;
    budget: string;
    duration: string;
    area: string;
    hotspots: Array<{ pos: [number, number, number]; label: string; detail: string }>;
  };
}

export interface ExplodedLayerSpec {
  id: number;
  color: string;
  heightOffset: number;
  /** Declarative explode direction vector [x, y, z] (exploded-view JSON pattern) */
  explodeVector: [number, number, number];
  /** Anchor offset on the layer edge where the 3D annotation leader line attaches */
  calloutOffset: [number, number, number];
  en: {
    short: string;
    title: string;
    standard: string;
    depth: string;
    desc: string;
    material: string;
    warranty: string;
  };
  zh: {
    short: string;
    title: string;
    standard: string;
    depth: string;
    desc: string;
    material: string;
    warranty: string;
  };
}

export interface LightingMode {
  id: string;
  filterClass: string;
  envPreset: 'night' | 'city' | 'sunset' | 'dawn' | 'forest' | 'studio';
  bgHex: string;
  keyColor: string;
  keyIntensity: number;
  warmth: number;
  en: string;
  zh: string;
}

export const SITE_CONFIG = {
  brand: {
    name: 'Eucalyptus & Stone',
    licence: 'NSW Structural Licence #394812C',
    suburbs: {
      en: 'Mosman · Bondi · Paddington · Byron Bay · Red Hill',
      zh: '莫斯曼 · 邦迪 · 帕丁顿 · 拜伦湾 · 红山',
    },
    copyright: '© 2026 Eucalyptus & Stone Pty Ltd',
  },
  stripeAllowedPrefixes: ['https://buy.stripe.com/', 'https://checkout.stripe.com/'],
  stripeLinks: {
    owner4kPack: 'https://buy.stripe.com/test_eucalyptus_4k_bom',
    tier1Site: 'https://buy.stripe.com/test_eucalyptus_tier1',
    tier2AiAddon: 'https://buy.stripe.com/test_eucalyptus_tier2',
  },
  lightingModes: [
    { id: 'dusk', filterClass: 'filter-dusk', envPreset: 'night', bgHex: '#0b100e', keyColor: '#ffc27a', keyIntensity: 1.5, warmth: 1.0, en: 'Twilight 2700K', zh: '暮色 2700K' },
    { id: 'day', filterClass: 'filter-day', envPreset: 'city', bgHex: '#4f6d82', keyColor: '#fff9ee', keyIntensity: 2.2, warmth: 0.15, en: 'Sydney Daylight', zh: '悉尼日光' },
    { id: 'golden', filterClass: 'filter-golden', envPreset: 'sunset', bgHex: '#4a3121', keyColor: '#ffaa55', keyIntensity: 2.0, warmth: 0.85, en: 'Golden Hour', zh: '黄金时刻' },
    { id: 'blue', filterClass: 'filter-blue', envPreset: 'dawn', bgHex: '#0c182c', keyColor: '#8ebbff', keyIntensity: 1.3, warmth: 0.35, en: 'Blue Hour', zh: '蓝调时刻' },
    { id: 'mist', filterClass: 'filter-mist', envPreset: 'forest', bgHex: '#2f3b38', keyColor: '#e4efe9', keyIntensity: 1.25, warmth: 0.25, en: 'Misty Morning', zh: '晨雾微光' },
    { id: 'mono', filterClass: 'filter-mono', envPreset: 'studio', bgHex: '#141414', keyColor: '#ffffff', keyIntensity: 1.8, warmth: 0.0, en: 'Editorial B&W', zh: '建筑黑白' },
  ] as LightingMode[],
  projects: [
    {
      id: 'red-hill',
      image: '/images/red-hill.jpg',
      glbUrl: '/models/red-hill.glb',
      en: {
        suburb: 'Red Hill',
        location: 'Red Hill, VIC · 680 m²',
        title: 'Charred Timber Pavilion & Firepit',
        desc: 'Charred Shou Sugi Ban pavilion, sunken basalt hearth, dark reflection pool, and 2700K canopy lighting.',
        budget: '$165k–$230k',
        duration: '14 Weeks',
        area: '680 m²',
        hotspots: [
          { pos: [-1.2, 3.6, -1.6], label: 'Shou Sugi Ban Pavilion', detail: 'Charred Blackbutt louvers + concealed gutters' },
          { pos: [0.6, 1.4, 1.85], label: 'Sunken Basalt Hearth', detail: 'Custom architectural gas/wood hearth · 2700K' },
          { pos: [4.1, 0.7, 0.0], label: 'Dark Reflection Pool', detail: 'Basalt coping + concealed wet-edge balance tank' },
        ],
      },
      zh: {
        suburb: '红山',
        location: '莫宁顿红山 · 680 m²',
        title: '炭烧木凉亭与下沉式火塘',
        desc: '炭烧黑木凉亭衔接下沉式玄武岩火塘、深色倒影泳池与 2700K 树冠洗墙照明。',
        budget: '$165k–$230k',
        duration: '14 周',
        area: '680 m²',
        hotspots: [
          { pos: [-1.2, 3.6, -1.6], label: '炭烧黑木凉亭', detail: 'Shou Sugi Ban 格栅 + 隐藏式落水系统' },
          { pos: [0.6, 1.4, 1.85], label: '下沉玄武岩火塘', detail: '定制建筑火塘 + 2700K 暖光灯带' },
          { pos: [4.1, 0.7, 0.0], label: '深色玄武岩倒影池', detail: '镜面水景 + 隐藏平衡水箱' },
        ],
      },
    },
    {
      id: 'mosman',
      image: '/images/mosman.jpg',
      glbUrl: '/models/mosman.glb',
      en: {
        suburb: 'Mosman',
        location: 'Mosman, NSW · 610 m²',
        title: 'Monolithic Concrete & Corten Slope',
        desc: 'Steep harbourside slope tiered with 6mm weathered Corten retaining walls, raw concrete ledges, and grass trees.',
        budget: '$180k–$260k',
        duration: '16 Weeks',
        area: '610 m²',
        hotspots: [
          { pos: [-2.2, 1.4, 2.5], label: '6mm Corten Retaining', detail: 'Structural weathered steel anchored into bedrock' },
          { pos: [0.0, 2.5, 0.6], label: 'Off-Form Concrete Terrace', detail: 'Cantilevered architectural steps with 12V LEDs' },
          { pos: [2.6, 3.4, -1.4], label: 'Xanthorrhoea & Natives', detail: 'Salt-hardy coastal slope planting + subsurface drip' },
        ],
      },
      zh: {
        suburb: '莫斯曼',
        location: '悉尼莫斯曼 · 610 m²',
        title: '清水混凝土与耐候钢坡地庭院',
        desc: '以 6mm 耐候钢阶梯挡土墙、清水混凝土平台与澳洲草树驯服陡峭海景坡地。',
        budget: '$180k–$260k',
        duration: '16 周',
        area: '610 m²',
        hotspots: [
          { pos: [-2.2, 1.4, 2.5], label: '6mm 耐候钢挡土墙', detail: '锚固岩层的结构级锈蚀耐候钢' },
          { pos: [0.0, 2.5, 0.6], label: '悬挑清水混凝土台阶', detail: '现浇踏步内置 12V 暖光踏步灯' },
          { pos: [2.6, 3.4, -1.4], label: '澳洲草树原生坡地', detail: '耐盐雾海岸群落 + 地下滴灌' },
        ],
      },
    },
    {
      id: 'bondi',
      image: '/images/bondi.jpg',
      glbUrl: '/models/bondi.glb',
      en: {
        suburb: 'Bondi',
        location: 'Bondi Beach, NSW · 420 m²',
        title: 'Curved Sandstone & Infinity Plunge',
        desc: 'Barefoot-cool honed Sydney sandstone flowing from coastal living rooms into a curved wet-edge plunge pool.',
        budget: '$145k–$190k',
        duration: '14 Weeks',
        area: '420 m²',
        hotspots: [
          { pos: [-3.2, 0.8, -1.5], label: '40mm Sydney Sandstone', detail: 'P5 slip-rated honed finish — stays cool barefoot' },
          { pos: [0.0, 0.9, 0.9], label: 'Wet-Edge Plunge Pool', detail: 'Curved architectural shell + GLSL caustics shader' },
          { pos: [3.2, 1.0, -2.0], label: 'Salt-Tolerant Border', detail: 'Coastal rosemary & silver eucalyptus screen' },
        ],
      },
      zh: {
        suburb: '邦迪',
        location: '悉尼邦迪海滩 · 420 m²',
        title: '悉尼砂岩与曲线无边泳池',
        desc: '赤脚清凉的哑光悉尼砂岩从客厅无缝延伸至曲线溢水泳池与耐盐雾原生植栽。',
        budget: '$145k–$190k',
        duration: '14 周',
        area: '420 m²',
        hotspots: [
          { pos: [-3.2, 0.8, -1.5], label: '40mm 哑光悉尼砂岩', detail: 'P5 防滑等级，夏日赤脚不烫脚' },
          { pos: [0.0, 0.9, 0.9], label: '曲线无边溢水泳池', detail: '一体浇筑弧形池体 + 动态水波焦散' },
          { pos: [3.2, 1.0, -2.0], label: '耐盐雾海岸绿篱', detail: '海岸迷迭香与银叶桉私密围合' },
        ],
      },
    },
  ] as ProjectCase[],
  explodedLayers: [
    {
      id: 0,
      color: '#5C5A52',
      heightOffset: -1.8,
      explodeVector: [0, -1.8, 0],
      calloutOffset: [2.7, 0.0, 0.9],
      en: {
        short: 'Earthworks',
        title: 'Earthworks Layer',
        standard: 'AS 3798 Compaction',
        depth: '-600 mm – -350 mm',
        desc: 'Laser-graded excavation over Sydney clay or sandy coastal beds, stabilized with 20mm DGB20 roadbase compacted in 150mm lifts.',
        material: '20mm DGB20 Roadbase + Geotextile',
        warranty: '10-Year Structural Warranty',
      },
      zh: {
        short: '土方层',
        title: '土方层（激光整平与级配压实）',
        standard: 'AS 3798 压实标准',
        depth: '-600 mm – -350 mm',
        desc: '针对悉尼黏土或海岸沙层进行激光放坡开挖，分层摊铺压实 20mm DGB20 碎石级配基层并满铺土工布。',
        material: '20mm DGB20 级配碎石 + 土工布',
        warranty: '10 年结构主体质保',
      },
    },
    {
      id: 1,
      color: '#4F84B0',
      heightOffset: -0.9,
      explodeVector: [0, -0.9, 0],
      calloutOffset: [2.6, 0.06, 0.6],
      en: {
        short: 'Drainage',
        title: 'Drainage Network Layer',
        standard: 'NSW Stormwater Spec',
        depth: '-350 mm – -40 mm',
        desc: 'Continuous 100mm slotted Ag-pipe wrapped in geofabric and bedded inside washed 20mm Blue Metal gravel, discharging cleanly to council stormwater points.',
        material: '100mm Ag-Pipe + 20mm Blue Metal',
        warranty: 'Pressure-tested prior to slab pour',
      },
      zh: {
        short: '排水管网层',
        title: '排水管网层（NSW 隐蔽暴雨矩阵）',
        standard: 'NSW 暴雨导流规范',
        depth: '-350 mm – -40 mm',
        desc: '沿挡土墙与低洼处埋设包裹土工布的 100mm Ag-Pipe 穿孔盲管，回填 20mm Blue Metal 碎石滤层并接入市政排水点。',
        material: '100mm Ag-Pipe + 20mm Blue Metal',
        warranty: '覆层前全段水压疏通验收',
      },
    },
    {
      id: 2,
      color: '#C9B796',
      heightOffset: 0.0,
      explodeVector: [0, 0.0, 0],
      calloutOffset: [2.6, 0.08, 0.4],
      en: {
        short: 'Sandstone',
        title: 'Sandstone Paving Layer',
        standard: 'P5 Coastal Slip Rating',
        depth: '-40 mm – 0 mm',
        desc: 'Quarried 40mm honed Sydney sandstone or dark basalt laid on full wet mortar beds with breathable mineral sealers suited to salt spray.',
        material: '40mm Honed Sandstone + Pool Basin',
        warranty: '2-Year Sealant & Joint Care',
      },
      zh: {
        short: '砂岩铺装层',
        title: '砂岩铺装层（40mm 哑光悉尼砂岩）',
        standard: 'P5 海岸防滑等级',
        depth: '-40 mm – 0 mm',
        desc: '本土开采 40mm 哑光悉尼砂岩全湿浆铺贴（夏日赤脚不烫脚），一体衔接下沉式深色玄武岩倒影泳池。',
        material: '40mm 哑光悉尼砂岩 + 泳池基层',
        warranty: '2 年密封与勾缝养护',
      },
    },
    {
      id: 3,
      color: '#D49B54',
      heightOffset: 0.95,
      explodeVector: [0, 0.95, 0],
      calloutOffset: [2.3, 0.55, 0.2],
      en: {
        short: 'Outdoor Furniture',
        title: 'Outdoor Furniture & Pavilion',
        standard: 'AS/NZS 3000 12V IP67',
        depth: '0 mm – +3.0 m',
        desc: 'Charred Shou Sugi Ban blackbutt pavilion paired with weatherproof outdoor lounge seating, basalt coffee table, firepit hearth, and 2700K brass lighting.',
        material: 'Charred Pavilion + Lounge + Firepit',
        warranty: '5-Year Timber & Fixture Check',
      },
      zh: {
        short: '户外家具层',
        title: '户外家具层（炭烧木凉亭与软装）',
        standard: 'AS/NZS 3000 12V IP67',
        depth: '0 mm – +3.0 m',
        desc: '炭烧黑木凉亭衔接户外防潮布艺沙发组、玄武岩茶几与下沉火塘，檐下内嵌 2700K 船用级黄铜低压灯具。',
        material: '炭烧硬木凉亭 + 户外沙发 + 火塘',
        warranty: '5 年灯具与木材回访检查',
      },
    },
    {
      id: 4,
      color: '#466852',
      heightOffset: 1.9,
      explodeVector: [0, 1.9, 0],
      calloutOffset: [2.2, 0.72, -0.3],
      en: {
        short: 'Planting',
        title: 'Native Planting & Smart Drip',
        standard: 'Salt & Drought Tolerant',
        depth: '+150 mm – +4.5 m',
        desc: 'Mature Australian canopy species including Eucalyptus, Xanthorrhoea grass trees, and Banksia watered via weather-sensing subsurface drip lines.',
        material: 'Native Specimens + Subsurface Drip',
        warranty: '12-Month Establishment Check',
      },
      zh: {
        short: '植物配置层',
        title: '植物配置层（澳洲原生林冠与滴灌）',
        standard: '耐盐雾与低耗水配植',
        depth: '+150 mm – +4.5 m',
        desc: '甄选澳洲银叶桉、草树（Xanthorrhoea）与山菅兰等成型原生大苗，搭配湿度感应地下滴灌管网降低养护耗水。',
        material: '澳洲原生苗木 + 地下智能滴灌',
        warranty: '12 个月定植存活率跟踪',
      },
    },
  ] as ExplodedLayerSpec[],
};
