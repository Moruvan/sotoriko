import { useState, useEffect } from 'react';
import { API_URL, DEFAULT_CONFIG } from '../utils/constants';

export const useProfileConfig = (username) => {
    const [config, setConfig] = useState(DEFAULT_CONFIG);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const response = await fetch(`${API_URL}?username=${username}`);
                if (response.ok) {
                    const data = await response.json();
                    // Если в базе есть конфиг, мержим его с дефолтным
                    if (data.config && Object.keys(data.config).length > 0) {
                        setConfig((prev) => ({ ...prev, ...data.config }));
                    }
                }
            } catch (error) {
                console.error('Ошибка загрузки из Cloudflare:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchConfig();
    }, [username]);

    return { config, loading };
};