import { useState, useEffect } from 'react';
import { Save, Check, Loader2, LayoutDashboard, Palette, Blocks, Settings as SettingsIcon, Medal, Smartphone, Monitor, Trash2, GripVertical, Share2, Link as LinkIcon, Upload, Image as ImageIcon, Youtube, PlayCircle, Disc, Power, Type, Plus, X, MapPin } from 'lucide-react';
import Profile from '../profile/Profile';
import { API_URL, DEFAULT_CONFIG } from '../../utils/constants';

export default function Dashboard() {
    const [settings, setSettings] = useState(DEFAULT_CONFIG);
    const [isFetching, setIsFetching] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [savedMessage, setSavedMessage] = useState(false);

    const [activeTab, setActiveTab] = useState('design');
    const [previewMode, setPreviewMode] = useState('mobile');
    const [draggedIdx, setDraggedIdx] = useState(null);
    const [draggingFile, setDraggingFile] = useState(null);

    const [showTypewriterModal, setShowTypewriterModal] = useState(false);
    const [newTextString, setNewTextString] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await fetch(`${API_URL}?username=sotoriko`);
                if (response.ok) {
                    const data = await response.json();
                    if (data.config && Object.keys(data.config).length > 0) {
                        setSettings(prev => ({ ...prev, ...data.config, blocks: data.config.blocks || [], badges: data.config.badges || [] }));
                    }
                }
            } catch (error) { console.error('Ошибка API:', error); }
            finally { setIsFetching(false); }
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const response = await fetch(`${API_URL}?username=sotoriko`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ config: settings })
            });
            if (response.ok) {
                setSavedMessage(true);
                setTimeout(() => setSavedMessage(false), 3000);
            }
        } catch (error) { console.error('Ошибка сохранения:', error); }
        finally { setIsSaving(false); }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSettings(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleFileUpload = (e, field) => {
        e.preventDefault();
        setDraggingFile(null);
        const file = e.dataTransfer ? e.dataTransfer.files[0] : e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { alert('Максимум 5 МБ!'); return; }
        const reader = new FileReader();
        reader.onloadend = () => setSettings(prev => ({ ...prev, [field]: reader.result }));
        reader.readAsDataURL(file);
    };

    const handleBadgeUpload = (e, badgeIndex) => {
        e.preventDefault();
        const file = e.dataTransfer ? e.dataTransfer.files[0] : e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            const newBadges = [...(settings.badges || [])];
            if (newBadges[badgeIndex]) newBadges[badgeIndex].url = reader.result;
            setSettings(prev => ({ ...prev, badges: newBadges }));
        };
        reader.readAsDataURL(file);
    };

    const addBadge = () => setSettings(prev => ({ ...prev, badges: [...(prev.badges || []), { id: Date.now().toString(), name: 'Новый значок', url: '' }] }));
    const removeBadge = (index) => setSettings(prev => ({ ...prev, badges: prev.badges.filter((_, i) => i !== index) }));
    const updateBadge = (index, field, value) => {
        const newBadges = [...settings.badges];
        newBadges[index][field] = value;
        setSettings(prev => ({ ...prev, badges: newBadges }));
    };

    const handleDragStart = (e, index) => { setDraggedIdx(index); e.dataTransfer.effectAllowed = "move"; setTimeout(() => e.target.classList.add('opacity-30'), 0); };
    const handleDragEnd = (e) => { e.target.classList.remove('opacity-30'); setDraggedIdx(null); };
    const handleDragOverBlock = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; };
    const handleDropBlock = (e, dropIdx) => {
        e.preventDefault();
        if (draggedIdx === null || draggedIdx === dropIdx) return;
        const newBlocks = [...settings.blocks];
        const draggedBlock = newBlocks[draggedIdx];
        newBlocks.splice(draggedIdx, 1);
        newBlocks.splice(dropIdx, 0, draggedBlock);
        setSettings(prev => ({ ...prev, blocks: newBlocks }));
    };

    const removeBlock = (index) => setSettings(prev => ({ ...prev, blocks: prev.blocks.filter((_, i) => i !== index) }));
    const addBlock = (type) => {
        const newBlock = { id: Date.now().toString(), type };
        if (type === 'link') { newBlock.label = 'Новая кнопка'; newBlock.url = 'https://'; }
        else if (type === 'socials') { newBlock.links = { telegram: '', discord: '', vk: '' }; }
        else if (['spotify', 'yandex', 'youtube', 'image'].includes(type)) { newBlock.url = ''; }
        setSettings(prev => ({ ...prev, blocks: [...(prev.blocks || []), newBlock] }));
    };
    const updateBlock = (index, field, value) => {
        const newBlocks = [...settings.blocks];
        newBlocks[index][field] = value;
        setSettings(prev => ({ ...prev, blocks: newBlocks }));
    };
    const updateSocialLink = (index, platform, value) => {
        const newBlocks = [...settings.blocks];
        if (!newBlocks[index].links) newBlocks[index].links = {};
        newBlocks[index].links[platform] = value;
        setSettings(prev => ({ ...prev, blocks: newBlocks }));
    };

    const addTypewriterText = () => {
        if (!newTextString.trim()) return;
        setSettings(prev => ({ ...prev, typewriterTexts: [...(prev.typewriterTexts || []), newTextString] }));
        setNewTextString('');
    };
    const removeTypewriterText = (idx) => {
        setSettings(prev => ({ ...prev, typewriterTexts: prev.typewriterTexts.filter((_, i) => i !== idx) }));
    };

    const renderDesignTab = () => (
        <section className="bg-[#131316] border border-white/5 p-6 rounded-2xl animate-in fade-in duration-300 space-y-8">
            <div>
                <h3 className="text-lg font-semibold mb-4">Загрузка медиа</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Фон страницы</label>
                        <div className="border border-white/10 rounded-xl p-4 bg-[#0a0a0c]"><input type="text" value={settings.backgroundUrl} onChange={handleChange} name="backgroundUrl" className="w-full bg-transparent text-xs text-white outline-none" placeholder="Ссылка на фото/видео" /></div>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Аудио (Трек)</label>
                        <div className="border border-white/10 rounded-xl p-4 bg-[#0a0a0c]"><input type="text" value={settings.audioUrl} onChange={handleChange} name="audioUrl" className="w-full bg-transparent text-xs text-white outline-none" placeholder="Ссылка на MP3" /></div>
                        <div className="mt-2 flex items-center gap-3">
                            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Громкость</span>
                            <input type="range" name="audioVolume" min="0" max="100" value={settings.audioVolume ?? 50} onChange={handleChange} className="flex-1 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Пользовательский курсор</label>
                        <div onDragOver={(e) => { e.preventDefault(); setDraggingFile('cursorUrl'); }} onDragLeave={() => setDraggingFile(null)} onDrop={(e) => handleFileUpload(e, 'cursorUrl')} className={`relative border border-dashed rounded-xl p-4 flex gap-3 items-center transition-all ${draggingFile === 'cursorUrl' ? 'border-purple-500 bg-purple-500/10' : 'border-white/10 hover:border-white/20 bg-[#0a0a0c]'}`}>
                            {settings.cursorUrl ? <img src={settings.cursorUrl} className="w-6 h-6 object-contain" /> : <Upload size={16} className="text-gray-500" />}
                            <input type="text" value={settings.cursorUrl || ''} onChange={handleChange} name="cursorUrl" className="flex-1 bg-transparent text-xs text-white outline-none" placeholder="Свой курсор .png/.cur" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="border-t border-white/5 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Никнейм</label>
                    <input type="text" name="username" value={settings.username || ''} onChange={handleChange} className="w-full bg-[#0a0a0c] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-purple-500" placeholder="sotoriko" />
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Аватар</label>
                    <div className="flex items-center gap-4">
                        <img src={settings.avatarUrl || 'https://via.placeholder.com/150'} className="w-12 h-12 rounded-full border border-white/10 object-cover" />
                        <input type="text" value={settings.avatarUrl} onChange={handleChange} name="avatarUrl" className="flex-1 bg-[#0a0a0c] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-purple-500" placeholder="Ссылка на Аватар" />
                    </div>
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm text-gray-400 mb-2">Местоположение</label>
                    <div className="flex items-center bg-[#0a0a0c] border border-white/10 rounded-xl px-4 py-3 focus-within:border-purple-500 transition-colors">
                        <MapPin size={16} className="text-gray-500 mr-3" />
                        <input type="text" name="location" value={settings.location || ''} onChange={handleChange} className="w-full bg-transparent text-sm text-white outline-none" placeholder="MegaDubinkaCity" />
                    </div>
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm text-gray-400 mb-2">Краткое описание (Bio)</label>
                    <div className="bg-[#0a0a0c] border border-white/10 rounded-xl overflow-hidden focus-within:border-purple-500 transition-colors shadow-sm">
                        <textarea name="description" value={settings.description || ''} onChange={handleChange} className="w-full bg-transparent px-4 py-3 text-sm text-white resize-none outline-none h-20" placeholder="Напишите пару слов о себе..." />
                        <div className="bg-black/20 border-t border-white/5 px-4 py-3 flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="text-xs text-gray-300 font-medium">Эффект печатной машинки</span>
                                {settings.typewriter && <span className="text-[10px] text-purple-400 mt-0.5 cursor-pointer hover:underline" onClick={() => setShowTypewriterModal(true)}>Настроить фразы ({settings.typewriterTexts?.length || 0}) ➔</span>}
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" name="typewriter" checked={settings.typewriter ?? true} onChange={handleChange} className="sr-only peer" />
                                <div className="w-8 h-4 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-500"></div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <div className="border-t border-white/5 pt-6">
                <h3 className="text-lg font-semibold mb-4">Особые модули и свечение</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-[#0a0a0c] border border-white/10 rounded-xl p-4 flex justify-between items-center">
                        <span className="text-sm font-medium">Discord Presence</span>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" name="discordPresence" checked={settings.discordPresence || false} onChange={handleChange} className="sr-only peer" />
                            <div className="w-10 h-5 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#5865F2]"></div>
                        </label>
                    </div>

                    <div className="bg-[#0a0a0c] border border-white/10 rounded-xl p-4 flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-gray-400 mr-2">Свечение:</span>
                        <label className={`px-3 py-1.5 rounded text-xs cursor-pointer transition-colors border ${settings.nicknameGlow ? 'bg-purple-500/20 text-purple-400 border-purple-500/50' : 'bg-transparent text-gray-500 border-white/10 hover:text-white'}`}>
                            <input type="checkbox" name="nicknameGlow" checked={settings.nicknameGlow} onChange={handleChange} className="hidden" /> Никнейм
                        </label>
                        <label className={`px-3 py-1.5 rounded text-xs cursor-pointer transition-colors border ${settings.socialsGlow ? 'bg-purple-500/20 text-purple-400 border-purple-500/50' : 'bg-transparent text-gray-500 border-white/10 hover:text-white'}`}>
                            <input type="checkbox" name="socialsGlow" checked={settings.socialsGlow} onChange={handleChange} className="hidden" /> Соцсети
                        </label>
                        <label className={`px-3 py-1.5 rounded text-xs cursor-pointer transition-colors border ${settings.badgesGlow ? 'bg-purple-500/20 text-purple-400 border-purple-500/50' : 'bg-transparent text-gray-500 border-white/10 hover:text-white'}`}>
                            <input type="checkbox" name="badgesGlow" checked={settings.badgesGlow} onChange={handleChange} className="hidden" /> Значки
                        </label>
                    </div>
                </div>
            </div>
        </section>
    );

    const renderEntranceTab = () => (
        <section className="bg-[#131316] border border-white/5 p-6 rounded-2xl animate-in fade-in duration-300">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2"><Power className="text-purple-500" size={20} /> Настройка стартового экрана</h3>
            <div className="space-y-6">
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Кастомный фон (Фото или MP4)</label>
                    <input type="text" name="entranceBackgroundUrl" value={settings.entranceBackgroundUrl || ''} onChange={handleChange} className="w-full bg-[#0a0a0c] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-purple-500" placeholder="Оставьте пустым для черного фона..." />
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Текст перед входом</label>
                    <input type="text" name="entranceText" value={settings.entranceText || ''} onChange={handleChange} className="w-full bg-[#0a0a0c] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-purple-500" placeholder="sup" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <div className="flex justify-between text-sm text-gray-400 mb-2"><label>Затемнение фона (%)</label><span>{settings.entranceOpacity ?? 60}%</span></div>
                        <input type="range" name="entranceOpacity" min="0" max="100" value={settings.entranceOpacity ?? 60} onChange={handleChange} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" />
                    </div>
                    <div>
                        <div className="flex justify-between text-sm text-gray-400 mb-2"><label>Размытие фона (Blur)</label><span>{settings.entranceBlur ?? 10}px</span></div>
                        <input type="range" name="entranceBlur" min="0" max="50" value={settings.entranceBlur ?? 10} onChange={handleChange} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" />
                    </div>
                </div>
            </div>
        </section>
    );

    const renderBadgesTab = () => (
        <section className="bg-[#131316] border border-white/5 p-6 rounded-2xl animate-in fade-in duration-300">
            <div className="flex justify-between items-center mb-6">
                <div><h3 className="text-lg font-semibold">Ваши Значки</h3><p className="text-xs text-gray-500 mt-1">Отображаются справа от никнейма.</p></div>
                <button onClick={addBadge} className="flex items-center gap-2 bg-purple-500/10 hover:bg-purple-500/20 px-4 py-2 rounded-lg text-sm text-purple-400 cursor-pointer">+ Добавить значок</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(!settings.badges || settings.badges.length === 0) && <div className="col-span-2 text-center py-10 border border-dashed border-white/10 rounded-xl text-gray-500">Значков нет.</div>}
                {settings.badges?.map((badge, index) => (
                    <div key={badge.id} className="flex items-center gap-4 p-4 bg-[#0f0f11] border border-white/5 rounded-xl">
                        <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleBadgeUpload(e, index)} className="w-14 h-14 flex-shrink-0 bg-white/5 border border-dashed border-white/20 rounded-lg flex items-center justify-center relative overflow-hidden group">
                            {badge.url ? <img src={badge.url} className="w-8 h-8 object-contain" /> : <Upload size={16} className="text-gray-500" />}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><span className="text-[9px] text-white">Изменить</span></div>
                            <input type="file" onChange={(e) => handleBadgeUpload(e, index)} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                        </div>
                        <div className="flex-1">
                            <input type="text" value={badge.name} onChange={(e) => updateBadge(index, 'name', e.target.value)} className="w-full bg-transparent border-b border-white/10 focus:border-purple-500 text-sm font-medium outline-none pb-1 mb-2" placeholder="Название (напр: Premium)" />
                            <input type="text" value={badge.url} onChange={(e) => updateBadge(index, 'url', e.target.value)} className="w-full bg-transparent text-xs text-gray-500 outline-none" placeholder="Или ссылка" />
                        </div>
                        <button onClick={() => removeBadge(index)} className="p-2 text-red-500/50 hover:text-red-500 bg-red-500/5 rounded-lg cursor-pointer"><Trash2 size={16} /></button>
                    </div>
                ))}
            </div>
        </section>
    );

    const renderBlocksTab = () => (
        <section className="bg-[#131316] border border-white/5 p-6 rounded-2xl animate-in fade-in duration-300">
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-6 gap-4">
                <div><p className="text-sm text-gray-400">Меняйте блоки местами, зажав иконку слева.</p></div>
                <div className="flex flex-wrap gap-2">
                    <button onClick={() => addBlock('link')} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg text-sm text-gray-300 cursor-pointer"><LinkIcon size={16} /> Ссылка</button>
                    <button onClick={() => addBlock('socials')} className="flex items-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1.5 rounded-lg text-sm text-blue-400 cursor-pointer"><Share2 size={16} /> Соцсети</button>
                    <button onClick={() => addBlock('yandex')} className="flex items-center gap-2 bg-yellow-500/10 hover:bg-yellow-500/20 px-3 py-1.5 rounded-lg text-sm text-yellow-500 cursor-pointer"><Disc size={16} /> Яндекс Музыка</button>
                    <button onClick={() => addBlock('spotify')} className="flex items-center gap-2 bg-green-500/10 hover:bg-green-500/20 px-3 py-1.5 rounded-lg text-sm text-green-400 cursor-pointer"><PlayCircle size={16} /> Spotify</button>
                    <button onClick={() => addBlock('youtube')} className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg text-sm text-red-400 cursor-pointer"><Youtube size={16} /> YouTube</button>
                    <button onClick={() => addBlock('image')} className="flex items-center gap-2 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg text-sm text-indigo-400 cursor-pointer"><ImageIcon size={16} /> Картинка</button>
                </div>
            </div>
            <div className="space-y-4">
                {(!settings.blocks || settings.blocks.length === 0) && <div className="text-center py-10 border border-dashed border-white/10 rounded-xl text-gray-500">Блоков нет.</div>}
                {settings.blocks?.map((block, index) => (
                    <div key={block.id} draggable onDragStart={(e) => handleDragStart(e, index)} onDragEnd={handleDragEnd} onDragOver={handleDragOverBlock} onDrop={(e) => handleDropBlock(e, index)} className={`flex items-start gap-4 p-4 bg-[#0f0f11] border border-white/5 rounded-xl group transition-all duration-200 ${draggedIdx === index ? 'ring-2 ring-purple-500 opacity-50' : 'hover:border-white/10'}`}>
                        <div className="cursor-grab active:cursor-grabbing text-gray-600 hover:text-white mt-2 p-1"><GripVertical size={20} /></div>
                        <div className="flex-1 space-y-3">
                            {block.type === 'link' && (<><input type="text" value={block.label} onChange={(e) => updateBlock(index, 'label', e.target.value)} className="w-full bg-transparent border-b border-white/10 focus:border-purple-500 font-medium outline-none pb-1" placeholder="Название кнопки" /><input type="text" value={block.url} onChange={(e) => updateBlock(index, 'url', e.target.value)} className="w-full bg-transparent text-sm text-blue-400 outline-none" placeholder="https://..." /></>)}
                            {block.type === 'socials' && (
                                <div className="space-y-2"><div className="text-sm font-medium text-gray-400 mb-2">Ссылки на соцсети</div>
                                    <div className="flex gap-2"><span className="w-20 text-xs text-gray-500">Telegram</span><input type="text" value={block.links?.telegram || ''} onChange={(e) => updateSocialLink(index, 'telegram', e.target.value)} className="flex-1 bg-transparent border-b border-white/10 focus:border-purple-500 text-sm outline-none pb-1" placeholder="https://t.me/..." /></div>
                                    <div className="flex gap-2"><span className="w-20 text-xs text-gray-500">Discord</span><input type="text" value={block.links?.discord || ''} onChange={(e) => updateSocialLink(index, 'discord', e.target.value)} className="flex-1 bg-transparent border-b border-white/10 focus:border-purple-500 text-sm outline-none pb-1" placeholder="https://discord.gg/..." /></div>
                                    <div className="flex gap-2"><span className="w-20 text-xs text-gray-500">VK</span><input type="text" value={block.links?.vk || ''} onChange={(e) => updateSocialLink(index, 'vk', e.target.value)} className="flex-1 bg-transparent border-b border-white/10 focus:border-purple-500 text-sm outline-none pb-1" placeholder="https://vk.com/..." /></div>
                                </div>
                            )}
                            {block.type === 'yandex' && (<div><div className="text-xs text-yellow-500 mb-1">💿 Яндекс Музыка</div><input type="text" value={block.url} onChange={(e) => updateBlock(index, 'url', e.target.value)} className="w-full bg-transparent border-b border-white/10 focus:border-yellow-500 text-sm outline-none pb-1" placeholder="music.yandex.ru/album/..." /></div>)}
                            {block.type === 'spotify' && (<div><div className="text-xs text-green-400 mb-1">🎵 Spotify</div><input type="text" value={block.url} onChange={(e) => updateBlock(index, 'url', e.target.value)} className="w-full bg-transparent border-b border-white/10 focus:border-green-500 text-sm outline-none pb-1" placeholder="open.spotify.com/track/..." /></div>)}
                            {block.type === 'youtube' && (<div><div className="text-xs text-red-400 mb-1">▶️ YouTube</div><input type="text" value={block.url} onChange={(e) => updateBlock(index, 'url', e.target.value)} className="w-full bg-transparent border-b border-white/10 focus:border-red-500 text-sm outline-none pb-1" placeholder="youtube.com/watch?v=..." /></div>)}
                            {block.type === 'image' && (<div><div className="text-xs text-indigo-400 mb-1">🖼️ Картинка</div><input type="text" value={block.url} onChange={(e) => updateBlock(index, 'url', e.target.value)} className="w-full bg-transparent border-b border-white/10 focus:border-indigo-500 text-sm outline-none pb-1" placeholder="Прямая ссылка на фото" /></div>)}
                        </div>
                        <button onClick={() => removeBlock(index)} className="p-2 text-red-500/50 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"><Trash2 size={18} /></button>
                    </div>
                ))}
            </div>
        </section>
    );

    const renderSettingsTab = () => (
        <section className="bg-[#131316] border border-white/5 p-6 rounded-2xl animate-in fade-in duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Макет профиля</label>
                    <select name="profileLayout" value={settings.profileLayout || 'modern'} onChange={handleChange} className="w-full bg-[#0a0a0c] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white outline-none">
                        <option value="modern">Современный</option><option value="standard">Стандартный</option><option value="simple">Простой</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Анимация появления</label>
                    <select name="profileAnimation" value={settings.profileAnimation || 'pop'} onChange={handleChange} className="w-full bg-[#0a0a0c] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white outline-none">
                        <option value="pop">Pop (Всплеск)</option><option value="fade">Затухание (Fade)</option><option value="expand">Раскрытие</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Эффекты курсора</label>
                    <select name="cursorEffect" value={settings.cursorEffect || 'none'} onChange={handleChange} className="w-full bg-[#0a0a0c] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white outline-none">
                        <option value="none">Нет</option><option value="cat">Кот-курсор</option><option value="snow">Снежинки</option><option value="particles">Частицы</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 pt-6 border-t border-white/5">
                <div><div className="flex justify-between text-sm text-gray-400 mb-2"><label>Радиус рамки профиля</label><span>{settings.cardBorderRadius ?? 24}px</span></div><input type="range" name="cardBorderRadius" min="0" max="80" value={settings.cardBorderRadius ?? 24} onChange={handleChange} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" /></div>
                <div><div className="flex justify-between text-sm text-gray-400 mb-2"><label>Толщина рамки</label><span>{settings.cardBorderWidth ?? 1}px</span></div><input type="range" name="cardBorderWidth" min="0" max="10" value={settings.cardBorderWidth ?? 1} onChange={handleChange} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" /></div>
                <div><div className="flex justify-between text-sm text-gray-400 mb-2"><label>Прозрачность профиля (%)</label><span>{settings.opacity}%</span></div><input type="range" name="opacity" min="0" max="100" value={settings.opacity} onChange={handleChange} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" /></div>
                <div><div className="flex justify-between text-sm text-gray-400 mb-2"><label>Размытие профиля (Blur)</label><span>{settings.blur}px</span></div><input type="range" name="blur" min="0" max="80" value={settings.blur} onChange={handleChange} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" /></div>

                <div className="md:col-span-2 grid grid-cols-2 gap-8 bg-white/5 p-4 rounded-xl border border-white/5">
                    <div className="flex flex-col"><label className="text-xs text-gray-400 mb-2">Цвет рамки профиля</label><input type="color" name="cardBorderColor" value={settings.cardBorderColor || '#ffffff'} onChange={handleChange} className="w-full h-10 rounded cursor-pointer bg-transparent border-0 p-0" /></div>
                    <div><div className="flex justify-between text-sm text-gray-400 mb-2"><label>Непрозрачность рамки</label><span>{settings.cardBorderOpacity ?? 10}%</span></div><input type="range" name="cardBorderOpacity" min="0" max="100" value={settings.cardBorderOpacity ?? 10} onChange={handleChange} className="w-full h-2 mt-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" /></div>
                </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-6 border-t border-white/5 mb-8">
                <div className="flex flex-col"><label className="text-xs text-gray-400 mb-2">Цвет текста</label><input type="color" name="textColor" value={settings.textColor} onChange={handleChange} className="w-10 h-10 rounded cursor-pointer bg-transparent border-0 p-0" /></div>
                <div className="flex flex-col"><label className="text-xs text-gray-400 mb-2">Акцентный цвет</label><input type="color" name="accentColor" value={settings.accentColor} onChange={handleChange} className="w-10 h-10 rounded cursor-pointer bg-transparent border-0 p-0" /></div>
                <div className="flex flex-col"><label className="text-xs text-gray-400 mb-2">Цвет курсора</label><input type="color" name="cursorEffectColor" value={settings.cursorEffectColor} onChange={handleChange} className="w-10 h-10 rounded cursor-pointer bg-transparent border-0 p-0" /></div>
                <div className="flex flex-col"><label className="text-xs text-gray-400 mb-2">Цвет иконок</label><input type="color" name="iconColor" value={settings.iconColor || '#ffffff'} onChange={handleChange} className="w-10 h-10 rounded cursor-pointer bg-transparent border-0 p-0" /></div>
            </div>

            <div className="flex items-center justify-between bg-[#0a0a0c] p-4 rounded-xl border border-white/5 mb-6">
                <span className="text-sm font-medium">Параллакс-анимация профиля (3D)</span>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" name="parallax" checked={settings.parallax || false} onChange={handleChange} className="sr-only peer" />
                    <div className="w-10 h-5 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-500"></div>
                </label>
            </div>

            <div className="border-t border-white/5 pt-6">
                <h3 className="text-lg font-semibold mb-4">Другие настройки</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        { id: 'monochromeIcons', label: 'Монохромные иконки' },
                        { id: 'animatedTitle', label: 'Анимированный заголовок' },
                        { id: 'showVolumeControl', label: 'Регулятор громкости' },
                        { id: 'hideViews', label: 'Скрыть просмотры' }
                    ].map(item => (
                        <div key={item.id} className="flex justify-between items-center bg-[#0a0a0c] p-4 rounded-xl border border-white/5">
                            <span className="text-sm text-gray-300">{item.label}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" name={item.id} checked={settings[item.id] || false} onChange={handleChange} className="sr-only peer" />
                                <div className="w-10 h-5 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-500"></div>
                            </label>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );

    if (isFetching) return <div className="min-h-screen bg-[#0f0f11] flex items-center justify-center text-white"><Loader2 className="animate-spin text-purple-500 w-10 h-10" /></div>;

    return (
        <div className="flex h-screen bg-[#0f0f11] text-white font-sans overflow-hidden">

            {showTypewriterModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-[#131316] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="flex justify-between items-center p-5 border-b border-white/5">
                            <h3 className="font-semibold text-lg">Управлять эффектом печати</h3>
                            <button onClick={() => setShowTypewriterModal(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
                        </div>
                        <div className="p-5 overflow-y-auto space-y-6">
                            <button onClick={() => setSettings(prev => ({ ...prev, typewriter: !prev.typewriter }))} className={`w-full py-3 rounded-xl font-medium transition-colors ${settings.typewriter ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'}`}>
                                {settings.typewriter ? 'Выключить эффект печати' : 'Включить эффект печати'}
                            </button>

                            <div className="flex gap-2">
                                <input type="text" value={newTextString} onChange={e => setNewTextString(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTypewriterText()} className="flex-1 bg-[#0a0a0c] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-purple-500 outline-none" placeholder="Введите текст" />
                                <button onClick={addTypewriterText} className="bg-white/5 hover:bg-white/10 px-4 rounded-xl transition-colors"><Plus size={20} /></button>
                            </div>

                            <div>
                                <h4 className="text-sm font-medium text-gray-400 mb-3">Мои тексты</h4>
                                <div className="space-y-2">
                                    {!settings.typewriterTexts?.length && <p className="text-xs text-gray-600">Нет добавленных фраз</p>}
                                    {settings.typewriterTexts?.map((txt, idx) => (
                                        <div key={idx} className="flex items-center gap-3 bg-[#0a0a0c] border border-white/5 p-3 rounded-xl group">
                                            <GripVertical size={16} className="text-gray-600 cursor-grab" />
                                            <span className="flex-1 text-sm">{txt}</span>
                                            <button onClick={() => removeTypewriterText(idx)} className="text-red-500/50 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><X size={16} /></button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-xs text-gray-400 mb-2"><label>Скорость печати</label></div>
                                    <input type="range" name="typewriterSpeed" min="20" max="150" value={settings.typewriterSpeed ?? 50} onChange={handleChange} className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-white" />
                                    <div className="flex justify-between text-[10px] text-gray-500 mt-1"><span>Медленно</span><span>Быстро</span></div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs text-gray-400 mb-2"><label>Скорость удаления</label></div>
                                    <input type="range" name="typewriterDeleteSpeed" min="10" max="100" value={settings.typewriterDeleteSpeed ?? 30} onChange={handleChange} className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-white" />
                                    <div className="flex justify-between text-[10px] text-gray-500 mt-1"><span>Медленно</span><span>Быстро</span></div>
                                </div>
                            </div>
                        </div>
                        <div className="p-5 border-t border-white/5">
                            <button onClick={() => setShowTypewriterModal(false)} className="w-full bg-white/5 hover:bg-white/10 py-3 rounded-xl font-medium transition-colors">Сохранить изменения</button>
                        </div>
                    </div>
                </div>
            )}

            <aside className="w-20 md:w-64 flex-shrink-0 h-full bg-[#131316] border-r border-white/5 flex flex-col z-20">
                <div className="h-20 flex items-center justify-center md:justify-start md:px-8 border-b border-white/5">
                    <h1 className="text-xl font-bold tracking-wider text-white hidden md:block">SOTORIKO<span className="text-purple-500">.</span></h1>
                    <h1 className="text-xl font-bold text-purple-500 md:hidden">S.</h1>
                </div>
                <nav className="flex-1 py-6 px-4 space-y-2">
                    {[
                        { id: 'design', icon: Palette, label: 'Общие и Медиа' },
                        { id: 'entrance', icon: Power, label: 'Стартовый экран' },
                        { id: 'badges', icon: Medal, label: 'Значки (Badges)' },
                        { id: 'blocks', icon: Blocks, label: 'Конструктор' },
                        { id: 'settings', icon: SettingsIcon, label: 'Стиль профиля' }
                    ].map((item) => (
                        <button key={item.id} onClick={() => setActiveTab(item.id)} className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${activeTab === item.id ? 'bg-purple-500/10 text-purple-400 font-medium' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                            <item.icon size={20} className="flex-shrink-0" /><span className="hidden md:block">{item.label}</span>
                        </button>
                    ))}
                </nav>
            </aside>

            <main className="flex-1 flex flex-col relative overflow-y-auto custom-scrollbar border-r border-white/5 bg-[#0a0a0c]">
                <header className="sticky top-0 z-10 bg-[#0a0a0c]/90 backdrop-blur-md border-b border-white/5 px-6 md:px-10 py-6 flex justify-between items-center">
                    <div><h2 className="text-2xl font-bold">
                        {activeTab === 'design' && 'Общие настройки'}
                        {activeTab === 'entrance' && 'Стартовый экран'}
                        {activeTab === 'badges' && 'Управление Значками'}
                        {activeTab === 'blocks' && 'Конструктор Блоков'}
                        {activeTab === 'settings' && 'Стиль профиля'}
                    </h2></div>
                    <button onClick={handleSave} disabled={isSaving} className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-xl font-medium flex items-center gap-2 cursor-pointer transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                        {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                        <span className="hidden sm:inline">Сохранить</span>
                    </button>
                </header>

                {savedMessage && <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-50 bg-green-500/10 border border-green-500/20 text-green-400 px-4 py-3 rounded-lg flex items-center gap-2 shadow-lg"><Check size={18} /><span>Успешно сохранено!</span></div>}

                <div className="p-6 md:p-10 space-y-8 pb-20">
                    {activeTab === 'design' && renderDesignTab()}
                    {activeTab === 'entrance' && renderEntranceTab()}
                    {activeTab === 'badges' && renderBadgesTab()}
                    {activeTab === 'blocks' && renderBlocksTab()}
                    {activeTab === 'settings' && renderSettingsTab()}
                </div>
            </main>

            {/* ВОССТАНОВЛЕННЫЕ КНОПКИ ПЕРЕКЛЮЧЕНИЯ ПК/ТЕЛЕФОН */}
            <aside className="w-[45%] hidden lg:flex flex-col bg-[#0f0f11] border-l border-white/5 relative z-30">
                <div className="absolute top-6 right-6 z-20 flex bg-[#131316] rounded-xl p-1.5 border border-white/10 shadow-lg">
                    <button onClick={() => setPreviewMode('mobile')} className={`p-2.5 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${previewMode === 'mobile' ? 'bg-purple-500/20 text-purple-400' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}><Smartphone size={18} /></button>
                    <button onClick={() => setPreviewMode('desktop')} className={`p-2.5 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${previewMode === 'desktop' ? 'bg-purple-500/20 text-purple-400' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}><Monitor size={18} /></button>
                </div>
                <div className="flex-1 flex items-center justify-center p-8 bg-black/20">
                    {previewMode === 'mobile' ? (
                        <div className="w-[375px] h-[812px] border-[14px] border-[#131316] rounded-[3rem] overflow-hidden shadow-2xl relative ring-1 ring-white/10">
                            <div className="w-full h-full relative bg-[#0f0f11]"><Profile customConfig={settings} isPreview={true} /></div>
                        </div>
                    ) : (
                        <div className="w-full h-[80%] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative bg-[#0f0f11]"><Profile customConfig={settings} isPreview={true} /></div>
                    )}
                </div>
            </aside>
        </div>
    );
}