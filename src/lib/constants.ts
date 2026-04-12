// 常量配置

export const GAME_TYPES = [
  { value: 'Mobile Game', label: 'Mobile Game', emoji: '📱' },
  { value: 'PC Game', label: 'PC/Client Game', emoji: '🖥' },
  { value: 'Console Game', label: 'Console Game', emoji: '🎮' },
]

// 新采购品类体系（按iwiki定义）
export const SERVICE_CATEGORIES = [
  { value: 'Media Buy',                   label: 'Media Buy',                   labelCN: '媒介投放',   desc: 'SEM/效果广告/曝光类/线下广告投放' },
  { value: 'Influencer Marketing',        label: 'Influencer Marketing',        labelCN: '内容营销',   desc: 'KOL内容策划与采买、直播事件策划、主播商单' },
  { value: 'Social Media & Community',    label: 'Social Media & Community',    labelCN: '社区运营',   desc: '官号运营、MCN孵化、UGC内容生态' },
  { value: 'Branding Strategy',           label: 'Branding Strategy',           labelCN: '品牌策略',   desc: '推广定位、营销主题、品牌创意方案' },
  { value: 'Public Relations',            label: 'Public Relations',            labelCN: '公关传播',   desc: '媒体关系、口碑管理、危机公关' },
  { value: 'Events',                      label: 'Events',                      labelCN: '品牌活动',   desc: '展会、发布会、玩家活动、线下体验' },
  { value: 'Esports',                     label: 'Esports',                     labelCN: '电竞赛事',   desc: '赛事组织、电竞内容制作、选手管理' },
  { value: 'Video Production',            label: 'Video Production',            labelCN: '视频制作',   desc: '实拍/2D动画/3D动画/宣传片/剪辑包装' },
  { value: '2D Art',                      label: '2D Art',                      labelCN: '2D美术',     desc: '插画/角色/场景/UI设计/漫画/海报' },
  { value: '3D Art',                      label: '3D Art',                      labelCN: '3D美术',     desc: '3D模型/动画/特效/动捕扫描' },
  { value: 'Translation & Localization',  label: 'Translation & Localization',  labelCN: '翻译本地化', desc: '文本翻译/LQA测试/字幕/口译服务' },
  { value: 'Market Research',             label: 'Market Research',             labelCN: '市场研究',   desc: '定性/定量研究/用户洞察/大数据分析' },
  { value: 'Customer Services',           label: 'Customer Services',           labelCN: '客服外包',   desc: '游戏客服管理/玩家支持' },
]

export const REGIONS = [
  { value: 'GL',     label: 'GL',     fullLabel: 'Global' },
  { value: 'NA',     label: 'NA',     fullLabel: 'North America' },
  { value: 'WEU',    label: 'WEU',    fullLabel: 'Western Europe' },
  { value: 'MENA',   label: 'MENA',   fullLabel: 'Middle East & North Africa' },
  { value: 'LATAM',  label: 'LATAM',  fullLabel: 'Latin America' },
  { value: 'SEA',    label: 'SEA',    fullLabel: 'Southeast Asia' },
  { value: 'JP',     label: 'JP',     fullLabel: 'Japan' },
  { value: 'CIS',    label: 'CIS',    fullLabel: 'CIS / Russia' },
  { value: 'SA',     label: 'SA',     fullLabel: 'South Asia' },
  { value: 'TR',     label: 'TR',     fullLabel: 'Turkey' },
  { value: 'KR',     label: 'KR',     fullLabel: 'Korea' },
  { value: 'HMT',    label: 'HMT',    fullLabel: 'HK / Macau / Taiwan' },
  { value: 'AFRICA', label: 'AFRICA', fullLabel: 'Africa' },
  { value: 'ANZ',    label: 'ANZ',    fullLabel: 'Australia & New Zealand' },
]

export const PLATFORMS = [
  'YouTube', 'TikTok', 'Twitch', 'Instagram',
  'Twitter/X', 'Facebook', 'Naver', 'LINE',
  'VK', 'Discord', 'Telegram', 'Bilibili',
]

export const COMPANY_SIZES = [
  { value: '1-20',    label: '1-20人' },
  { value: '21-100',  label: '21-100人' },
  { value: '101-500', label: '101-500人' },
  { value: '500+',    label: '500+人' },
]

export const DATA_SOURCES = [
  'Clutch', 'GoodFirms', 'Sortlist', 'BusinessOfApps',
  'SuperbCompanies', 'GameInfluencer', 'MMA Global',
  'Google', 'Bing', 'Yahoo JP', 'Naver', 'Yandex',
]

export const FAVORITE_TAGS = [
  { value: '待评估', color: 'bg-yellow-100 text-yellow-800' },
  { value: '已联系', color: 'bg-blue-100 text-blue-800' },
  { value: '已合作', color: 'bg-green-100 text-green-800' },
  { value: '不符合', color: 'bg-red-100 text-red-800' },
]

export const SORT_OPTIONS = [
  { value: 'newest', label: '最新收录' },
  { value: 'rating', label: '评分最高' },
  { value: 'size',   label: '规模最大' },
  { value: 'oldest', label: '成立最早' },
]

// 品类颜色映射
export const CATEGORY_COLORS: Record<string, string> = {
  'Media Buy':                  'bg-blue-50 text-blue-700 border-blue-200',
  'Influencer Marketing':       'bg-pink-50 text-pink-700 border-pink-200',
  'Social Media & Community':   'bg-green-50 text-green-700 border-green-200',
  'Branding Strategy':          'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Public Relations':           'bg-teal-50 text-teal-700 border-teal-200',
  'Events':                     'bg-orange-50 text-orange-700 border-orange-200',
  'Esports':                    'bg-purple-50 text-purple-700 border-purple-200',
  'Video Production':           'bg-rose-50 text-rose-700 border-rose-200',
  '2D Art':                     'bg-yellow-50 text-yellow-700 border-yellow-200',
  '3D Art':                     'bg-cyan-50 text-cyan-700 border-cyan-200',
  'Translation & Localization': 'bg-violet-50 text-violet-700 border-violet-200',
  'Market Research':            'bg-slate-50 text-slate-700 border-slate-200',
  'Customer Services':          'bg-emerald-50 text-emerald-700 border-emerald-200',
  // 旧标签兼容
  'Media Buying':     'bg-blue-50 text-blue-700 border-blue-200',
  'Influencer':       'bg-pink-50 text-pink-700 border-pink-200',
  'Esports':          'bg-purple-50 text-purple-700 border-purple-200',
  'Community':        'bg-green-50 text-green-700 border-green-200',
  'Brand Strategy':   'bg-indigo-50 text-indigo-700 border-indigo-200',
  'PR':               'bg-teal-50 text-teal-700 border-teal-200',
}

export const PAGE_SIZE = 30
