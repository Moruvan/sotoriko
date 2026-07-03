import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageSquare, Gamepad2, Loader2, Link as LinkIcon, MapPin, Eye, Volume2 } from 'lucide-react';
import { useProfileConfig } from '../../hooks/useProfileConfig';
import CustomCursor from './CustomCursor';
import Typewriter from './Typewriter';
import { SnowEffect, MatrixEffect, CRTEffect } from './Effects';

const MultiTextTypewriter = ({ texts = [], typeSpeed = 50, deleteSpeed = 30, cursorColor = '#a855f7' }) => {
    const [currentText, setCurrentText] = useState('');
    const [textIndex, setTextIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (!texts || texts.length === 0) return;
        const fullText = texts[textIndex] || '';

        let timeout;
        if (!isDeleting && currentText === fullText) {
            timeout = setTimeout(() => setIsDeleting(true), 2000);
        } else if (isDeleting && currentText === '') {
            setIsDeleting(false);
            setTextIndex((prev) => (prev + 1) % texts.length);
            timeout = setTimeout(() => { }, 500);
        } else {
            const speed = isDeleting ? deleteSpeed : typeSpeed;
            timeout = setTimeout(() => {
                setCurrentText(fullText.substring(0, currentText.length + (isDeleting ? -1 : 1)));
            }, speed);
        }
        return () => clearTimeout(timeout);
    }, [currentText, isDeleting, textIndex, texts, typeSpeed, deleteSpeed]);

    return (
        <span className="inline-block">
            {currentText}
            <span className="animate-pulse ml-[1px] font-bold" style={{ color: cursorColor }}>|</span>
        </span>
    );
};

export default function Profile({ customConfig = null, isPreview = false }) {
    const { config: fetchedConfig, loading } = useProfileConfig('sotoriko');
    const [entered, setEntered] = useState(isPreview);
    const audioRef = useRef(null);
    const [volume, setVolume] = useState(50);

    const [rotateX, setRotateX] = useState(0);
    const [rotateY, setRotateY] = useState(0);

    const config = customConfig || fetchedConfig;

    useEffect(() => {
        if (config?.audioVolume !== undefined) {
            setVolume(config.audioVolume);
        }
    }, [config?.audioVolume]);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume / 100;
        }
    }, [volume, entered]);

    const handleEnter = () => {
        setEntered(true);
        if (audioRef.current && config.audioUrl) {
            audioRef.current.play().catch(e => console.log("Autoplay blocked:", e));
        }
    };

    const handleMouseMove = (e) => {
        if (!config.parallax) return;
        const x = (window.innerWidth / 2 - e.clientX) / 30;
        const y = (window.innerHeight / 2 - e.clientY) / 30;
        setRotateX(y);
        setRotateY(-x);
    };

    const resetParallax = () => {
        setRotateX(0);
        setRotateY(0);
    };

    if (!customConfig && loading) {
        return <div className="min-h-screen bg-[#0f0f11] flex items-center justify-center text-white"><Loader2 className="animate-spin text-purple-500 w-10 h-10" /></div>;
    }
    if (!config) return null;

    const isVideoBg = config?.backgroundUrl?.match(/\.(mp4|webm)$/i);
    const isEntranceVideoBg = config?.entranceBackgroundUrl?.match(/\.(mp4|webm)$/i);

    // Вспомогательная функция для перевода HEX в RGB для рамки карточки
    const hexToRgb = (hex) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#ffffff');
        return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '255, 255, 255';
    };

    const renderBlock = (block) => {
        switch (block.type) {
            case 'socials':
                const glowStyle = config.socialsGlow ? { filter: `drop-shadow(0 0 10px ${config.accentColor})` } : {};
                const colorStyle = config.monochromeIcons ? { color: '#ffffff', filter: 'grayscale(100%) opacity(80%)' } : { color: config.iconColor };

                return (
                    <div key={block.id} className={`flex items-center gap-4 my-4 w-full ${config.socialsAlign === 'left' ? 'justify-start' : 'justify-center'}`}>
                        {block.links?.telegram && <a href={block.links.telegram} className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-all hover:scale-110" style={{ ...colorStyle, ...glowStyle }}><Send size={20} /></a>}
                        {block.links?.discord && <a href={block.links.discord} className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-all hover:scale-110" style={{ ...colorStyle, ...glowStyle }}><Gamepad2 size={20} /></a>}
                        {block.links?.vk && <a href={block.links.vk} className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-all hover:scale-110" style={{ ...colorStyle, ...glowStyle }}><MessageSquare size={20} /></a>}
                    </div>
                );
            case 'link':
                return (
                    <a key={block.id} href={block.url} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-3 w-full p-4 mb-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300 hover:scale-[1.02]" style={{ color: config.textColor, border: `${config.cardBorderWidth ?? 1}px solid rgba(${hexToRgb(config.cardBorderColor)}, ${(config.cardBorderOpacity ?? 10) / 100})`, borderRadius: `${(config.cardBorderRadius ?? 24) / 1.5}px` }}>
                        <LinkIcon size={18} /><span className="font-medium">{block.label}</span>
                    </a>
                );
            case 'image':
                return (
                    <div key={block.id} className="w-full mb-3 overflow-hidden" style={{ borderRadius: `${(config.cardBorderRadius ?? 24) / 1.5}px`, border: `${config.cardBorderWidth ?? 1}px solid rgba(${hexToRgb(config.cardBorderColor)}, ${(config.cardBorderOpacity ?? 10) / 100})` }}>
                        <img src={block.url} alt="Custom block" className="w-full h-auto object-cover" />
                    </div>
                );
            case 'spotify':
                const spotUrl = block.url?.replace('/track/', '/embed/track/').replace('/playlist/', '/embed/playlist/');
                return (
                    <div key={block.id} className="w-full mb-3 overflow-hidden shadow-lg bg-black/20" style={{ borderRadius: `${(config.cardBorderRadius ?? 24) / 1.5}px`, border: `${config.cardBorderWidth ?? 1}px solid rgba(${hexToRgb(config.cardBorderColor)}, ${(config.cardBorderOpacity ?? 10) / 100})` }}>
                        {spotUrl ? <iframe src={spotUrl} width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe> : <div className="p-4 text-sm text-gray-500 text-center">Укажите ссылку на Spotify</div>}
                    </div>
                );
            case 'yandex':
                let yaUrl = block.url;
                const trackMatch = block.url?.match(/album\/(\d+)\/track\/(\d+)/);
                const plMatch = block.url?.match(/users\/([^\/]+)\/playlists\/(\d+)/);
                if (trackMatch) yaUrl = `https://music.yandex.ru/iframe/#track/${trackMatch[2]}/${trackMatch[1]}`;
                else if (plMatch) yaUrl = `https://music.yandex.ru/iframe/#playlist/${plMatch[1]}/${plMatch[2]}`;
                return (
                    <div key={block.id} className="w-full mb-3 overflow-hidden shadow-lg bg-black/20" style={{ borderRadius: `${(config.cardBorderRadius ?? 24) / 1.5}px`, border: `${config.cardBorderWidth ?? 1}px solid rgba(${hexToRgb(config.cardBorderColor)}, ${(config.cardBorderOpacity ?? 10) / 100})` }}>
                        {yaUrl ? <iframe src={yaUrl} width="100%" height="150" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe> : <div className="p-4 text-sm text-gray-500 text-center">Укажите ссылку на Яндекс Музыку</div>}
                    </div>
                );
            case 'youtube':
                let ytUrl = block.url;
                const videoId = block.url?.split('v=')[1]?.split('&')[0] || block.url?.split('youtu.be/')[1];
                if (videoId) ytUrl = `https://www.youtube.com/embed/${videoId}`;
                return (
                    <div key={block.id} className="w-full mb-3 aspect-video overflow-hidden shadow-lg bg-black/20" style={{ borderRadius: `${(config.cardBorderRadius ?? 24) / 1.5}px`, border: `${config.cardBorderWidth ?? 1}px solid rgba(${hexToRgb(config.cardBorderColor)}, ${(config.cardBorderOpacity ?? 10) / 100})` }}>
                        {ytUrl ? <iframe className="w-full h-full" src={ytUrl} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe> : <div className="p-4 text-sm text-gray-500 text-center flex items-center justify-center h-full">Укажите ссылку на YouTube</div>}
                    </div>
                );
            default:
                return null;
        }
    };

    const getAlignmentClasses = (align) => {
        if (isPreview && window.innerWidth < 1024) return "items-center justify-center";
        switch (align) {
            case 'top': return 'items-center justify-center md:items-start md:pt-20 lg:pt-32';
            case 'bottom': return 'items-center justify-center md:items-end md:pb-20 lg:pb-32';
            case 'left': return 'items-center justify-center md:justify-start md:pl-20 lg:pl-32';
            case 'right': return 'items-center justify-center md:justify-end md:pr-20 lg:pr-32';
            default: return 'items-center justify-center';
        }
    };

    const getAnimationVariants = () => {
        if (isPreview) return false;
        switch (config.profileAnimation) {
            case 'fade': return { initial: { opacity: 0 }, animate: { opacity: 1 } };
            case 'expand': return { initial: { opacity: 0, scaleX: 0 }, animate: { opacity: 1, scaleX: 1 } };
            case 'pop': default: return { initial: { opacity: 0, y: 20, scale: 0.95 }, animate: { opacity: 1, y: 0, scale: 1 } };
        }
    };

    const isHorizontal = config.cardLayout === 'horizontal';
    const hasTexts = config.typewriterTexts && config.typewriterTexts.length > 0;

    return (
        <div
            className={`relative w-full h-full min-h-screen overflow-hidden text-white selection:bg-purple-500/30 ${config.fontFamily || 'font-sans'}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={resetParallax}
        >
            {!isPreview && <CustomCursor cursorUrl={config.cursorUrl} effect={config.cursorEffect} color={config.cursorEffectColor} />}
            {config.audioUrl && <audio ref={audioRef} src={config.audioUrl} loop />}

            <div className="absolute inset-0 z-0 bg-[#0f0f11]">
                {isVideoBg ? (
                    <video src={config.backgroundUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-cover bg-center transition-all duration-500" style={{ backgroundImage: `url(${config.backgroundUrl})` }} />
                )}
            </div>

            {config.effect === 'snow' && <SnowEffect />}
            {config.effect === 'matrix' && <MatrixEffect />}
            {config.effect === 'crt' && <CRTEffect />}

            <AnimatePresence>
                {!entered ? (
                    <motion.div key="entrance" exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }} transition={{ duration: 0.8 }} onClick={handleEnter} className="absolute inset-0 z-[60] flex items-center justify-center cursor-pointer overflow-hidden">
                        <div className="absolute inset-0 z-[-1]">
                            {config.entranceBackgroundUrl ? (
                                isEntranceVideoBg ? (
                                    <video src={config.entranceBackgroundUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url(${config.entranceBackgroundUrl})` }} />
                                )
                            ) : (
                                <div className="w-full h-full bg-[#0f0f11]" />
                            )}
                        </div>

                        <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${(config.entranceOpacity ?? 60) / 100})`, backdropFilter: `blur(${config.entranceBlur ?? 10}px)` }} />

                        <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 2 }} className="relative z-10 text-sm tracking-widest font-mono text-gray-300">
                            [ click to enter ]<br /><span className="block text-center mt-2 opacity-50">{config.entranceText || 'sup'}</span>
                        </motion.p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="profile"
                        {...getAnimationVariants()}
                        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                        className={`relative z-10 min-h-screen flex p-4 ${getAlignmentClasses(config.cardAlignment)}`}
                        style={{ perspective: '1200px' }}
                    >
                        {/* Фейковый счетчик просмотров */}
                        {!config.hideViews && (
                            <div className="absolute top-6 left-6 flex items-center gap-2 text-xs font-medium text-gray-300 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10 z-50">
                                <Eye size={14} /> 1,337
                            </div>
                        )}

                        {/* Управление громкостью на странице */}
                        {config.showVolumeControl && config.audioUrl && (
                            <div className="absolute top-6 right-6 flex items-center gap-2 text-xs font-medium text-gray-300 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10 z-50 group hover:bg-black/60 transition-colors">
                                <Volume2 size={14} />
                                <input type="range" min="0" max="100" value={volume} onChange={(e) => setVolume(e.target.value)} className="w-16 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-white opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        )}

                        <div
                            className="w-full max-w-[460px] p-6 sm:p-8 shadow-2xl flex flex-col transition-all duration-200 custom-scrollbar overflow-y-auto max-h-[90vh]"
                            style={{
                                backgroundColor: `rgba(15, 15, 17, ${config.opacity / 100})`,
                                backdropFilter: `blur(${config.blur}px)`,
                                borderRadius: `${config.cardBorderRadius ?? 24}px`,
                                border: `${config.cardBorderWidth ?? 1}px solid rgba(${hexToRgb(config.cardBorderColor)}, ${(config.cardBorderOpacity ?? 10) / 100})`,
                                transform: config.parallax ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg)` : 'none',
                                transformStyle: 'preserve-3d'
                            }}
                        >
                            <div className={`w-full flex ${isHorizontal ? 'flex-row items-center gap-5 sm:gap-6 mb-6' : 'flex-col items-center mb-6 text-center'}`}>
                                <motion.div
                                    initial={isPreview ? false : { scale: 0.8 }}
                                    animate={{ scale: 1 }}
                                    className={`relative flex-shrink-0 bg-[#0f0f11] transition-all duration-300 overflow-hidden ${isHorizontal ? 'w-20 h-20 sm:w-24 sm:h-24' : 'w-28 h-28 mb-5'}`}
                                    style={{
                                        borderRadius: `${config.avatarBorderRadius}%`,
                                        border: `${config.avatarBorderWidth}px solid ${config.avatarBorderColor}`,
                                        boxShadow: config.avatarBorderWidth > 0 ? `0 0 20px ${config.avatarBorderColor}60` : `0 0 20px ${config.accentColor}40`
                                    }}
                                >
                                    {config.avatarUrl ? (
                                        <img src={config.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-white/5 flex items-center justify-center text-xs text-gray-500">No Image</div>
                                    )}
                                </motion.div>

                                <div className={`flex flex-col ${isHorizontal ? 'items-start flex-1' : 'items-center w-full'}`}>
                                    <div className={`flex flex-wrap items-center gap-2 mb-1.5 ${isHorizontal ? 'justify-start' : 'justify-center'}`}>
                                        <h1
                                            className="text-2xl font-bold tracking-wide transition-all"
                                            style={{ textShadow: config.nicknameGlow ? `0 0 10px ${config.accentColor}, 0 0 20px ${config.accentColor}80` : 'none' }}
                                        >
                                            {config.username || 'Твой Никнейм'}
                                        </h1>

                                        {config.badges && config.badges.length > 0 && (
                                            <div className="flex items-center gap-1.5 ml-1">
                                                {config.badges.map((badge) => badge.url ? (
                                                    <div key={badge.id} className="relative group flex items-center justify-center">
                                                        <img src={badge.url} alt={badge.name} className="w-[22px] h-[22px] object-contain transition-transform cursor-help" style={{ filter: config.badgesGlow ? `drop-shadow(0 0 8px ${config.accentColor})` : 'none' }} />
                                                    </div>
                                                ) : null)}
                                            </div>
                                        )}
                                    </div>

                                    {/* Геолокация */}
                                    {config.location && (
                                        <div className="flex items-center justify-center gap-1.5 mb-2 text-xs font-medium text-gray-400 opacity-80" style={{ color: config.textColor }}>
                                            <MapPin size={14} /> {config.location}
                                        </div>
                                    )}

                                    {/* Описание / Печатная машинка */}
                                    {(config.description || hasTexts || isPreview) && (
                                        <div className="text-sm font-medium transition-colors duration-500 opacity-80 min-h-[20px] whitespace-pre-wrap mt-1" style={{ color: config.textColor }}>
                                            {isPreview ? (
                                                hasTexts ? config.typewriterTexts[0] : (config.description || 'Напиши что-нибудь о себе...')
                                            ) : (
                                                config.typewriter ? (
                                                    hasTexts ? (
                                                        <MultiTextTypewriter
                                                            texts={config.typewriterTexts}
                                                            typeSpeed={config.typewriterSpeed}
                                                            deleteSpeed={config.typewriterDeleteSpeed}
                                                            cursorColor={config.accentColor}
                                                        />
                                                    ) : (
                                                        config.description ? <Typewriter text={config.description} speed={config.typewriterSpeed || 40} /> : null
                                                    )
                                                ) : (
                                                    hasTexts ? config.typewriterTexts[0] : config.description
                                                )
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Discord Presence (Фейковый для превью, так как пока нет бэкенда) */}
                            {config.discordPresence && (
                                <div className="flex items-center gap-4 mb-5 p-3 bg-black/40 rounded-xl border border-white/5 w-full shadow-lg backdrop-blur-sm">
                                    <div className="relative flex-shrink-0">
                                        <img src={config.avatarUrl || 'https://via.placeholder.com/150'} className="w-12 h-12 rounded-full object-cover" />
                                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#23a559] rounded-full border-2 border-[#111214]"></div>
                                    </div>
                                    <div className="flex flex-col text-left overflow-hidden">
                                        <span className="text-xs font-bold text-white truncate">Playing Visual Studio Code</span>
                                        <span className="text-[11px] text-gray-400 truncate">Editing sotoriko profile</span>
                                        <span className="text-[11px] text-gray-400">01:23 elapsed</span>
                                    </div>
                                </div>
                            )}

                            <div className="w-full flex flex-col">
                                {config.blocks?.map(block => renderBlock(block))}
                            </div>

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}