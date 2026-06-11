
export const env = <T>(key: string, defaultVal: T): T => {
    if (typeof defaultVal === 'number') {
        return (Number(import.meta.env[key]) as T) || defaultVal;
    }
    if (typeof defaultVal === 'boolean') {
        switch (import.meta.env[key]?.toLowerCase()?.trim()) {
            case 'true':
            case 'yes':
            case 'on':
            case '1':
                return true as T;
            case 'false':
            case 'no':
            case 'off':
            case '0':
                return false as T;
            default:
                return defaultVal;
        }
    }
    return (import.meta.env[key] as T) || defaultVal;
};

export const VITE_BASE_URL = env('VITE_BASE_URL', 'http://localhost:8088');
