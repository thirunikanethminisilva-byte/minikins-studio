// Simple in-memory cache for public data to ensure instant navigation
let dataCache = {
    products: null,
    categories: null,
    galleries: null,
    timestamp: 0
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const getCachedData = () => {
    const now = Date.now();
    if (dataCache.products && (now - dataCache.timestamp < CACHE_DURATION)) {
        return dataCache;
    }
    return null;
};

export const setCachedData = (data) => {
    dataCache = {
        ...data,
        timestamp: Date.now()
    };
};

export const clearCache = () => {
    dataCache = { products: null, categories: null, galleries: null, timestamp: 0 };
};
