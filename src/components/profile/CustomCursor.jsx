import { useEffect, useState } from 'react';

export default function CustomCursor({ cursorUrl }) {
    const [position, setPosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        if (!cursorUrl) return;

        const updatePosition = (e) => setPosition({ x: e.clientX, y: e.clientY });
        window.addEventListener('mousemove', updatePosition);

        document.body.style.cursor = 'none';

        return () => {
            window.removeEventListener('mousemove', updatePosition);
            document.body.style.cursor = 'auto';
        };
    }, [cursorUrl]);

    if (!cursorUrl) return null;

    return (
        <div
            className="fixed top-0 left-0 pointer-events-none z-[9999] w-8 h-8 transform -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${position.x}px`, top: `${position.y}px` }}
        >
            <img src={cursorUrl} alt="cursor" className="w-full h-full object-contain" />
        </div>
    );
}