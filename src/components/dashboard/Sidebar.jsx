import { LayoutDashboard, Settings, Link2, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Sidebar() {
    const navItems = [
        { icon: LayoutDashboard, label: 'Обзор', path: '/dashboard', active: false },
        { icon: Settings, label: 'Настроить', path: '/dashboard', active: true },
        { icon: Link2, label: 'Ссылки', path: '/dashboard', active: false },
    ];

    return (
        <aside className="w-64 h-full bg-[#131316] border-r border-white/5 flex flex-col hidden md:flex">
            <div className="h-20 flex items-center px-8 border-b border-white/5">
                <h1 className="text-xl font-bold tracking-wider text-white">
                    SOTORIKO<span className="text-purple-500">.</span>
                </h1>
            </div>

            <nav className="flex-1 py-6 px-4 space-y-2">
                {navItems.map((item, idx) => (
                    <Link
                        key={idx}
                        to={item.path}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${item.active
                            ? 'bg-purple-500/10 text-purple-400 font-medium'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        <item.icon size={20} />
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="p-4 border-t border-white/5">
                <Link to="/" className="flex items-center gap-3 px-4 py-3 w-full text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
                    <LogOut size={20} />
                    К профилю
                </Link>
            </div>
        </aside>
    );
}