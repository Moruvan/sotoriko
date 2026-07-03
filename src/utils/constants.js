export const API_URL = 'https://sotoriko-api.qzaqxswcde.workers.dev';

export const DEFAULT_CONFIG = {
    username: 'sotoriko',
    description: '',

    // 🎬 Стартовый экран
    entranceText: 'sup',
    entranceBackgroundUrl: '',
    entranceOpacity: 60,
    entranceBlur: 10,

    backgroundUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1920&auto=format&fit=crop',

    // 🎵 Аудио
    audioUrl: '',
    audioVolume: 50,

    // 🖼 Медиа
    avatarUrl: 'https://ui-avatars.com/api/?name=Sotoriko&background=a855f7&color=fff&size=256',
    cursorUrl: '',
    cursorEffect: 'none',
    cursorEffectColor: '#8f1818',

    customFontUrl: '',
    avatarDecorationUrl: '',

    fontFamily: 'font-sans',
    opacity: 20,
    blur: 24,
    accentColor: '#a855f7',
    backgroundColor: '#0f0f11',
    textColor: '#ffffff',
    iconColor: '#ffffff',
    effect: 'none',

    parallax: false,

    // 🌟 НОВОЕ: Настройки свечения
    nicknameGlow: false,
    socialsGlow: false,
    badgesGlow: false,

    // 📍 НОВОЕ: Локация и Discord
    location: '',
    discordPresence: false,

    // ⌨️ Умная печатная машинка
    typewriter: true,
    typewriterTexts: ["Welcome to my digital space.", "Sotoriko project"],
    typewriterSpeed: 50,
    typewriterDeleteSpeed: 30,

    socialsAlign: 'center',

    // 📐 Макеты и анимации
    profileLayout: 'modern',
    profileAnimation: 'pop',

    cardAlignment: 'center',
    cardLayout: 'vertical',
    cardBorderRadius: 24,

    // 🎨 НОВОЕ: Детальная рамка
    cardBorderWidth: 1,
    cardBorderColor: '#ffffff',
    cardBorderOpacity: 10, // 0-100

    // ⚙️ НОВОЕ: Другие настройки
    hideViews: false,
    showVolumeControl: false,
    monochromeIcons: false,
    animatedTitle: false,

    avatarBorderWidth: 0,
    avatarBorderColor: '#a855f7',
    avatarBorderRadius: 50,

    badges: [],
    blocks: [
        { id: '2', type: 'socials', links: { telegram: 'https://t.me/', discord: '#', vk: '#' } },
        { id: '3', type: 'link', label: 'My GitHub', url: 'https://github.com' }
    ]
};