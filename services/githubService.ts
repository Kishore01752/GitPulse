
import type { GitHubUser, GitHubRepo, ProcessedData, LanguageData, CommitActivityData } from '../types';

const API_BASE_URL = 'https://api.github.com';
const TOP_REPOS_COUNT = 10;

// Free GitHub API alternatives with better rate limits
const API_PROXY_URLS = [
    'https://api.github.com', // Original GitHub API
    'https://ghapi.loklak.org', // Free GitHub API proxy
    'https://github-api.lucky-ch.com', // Another free proxy
    'https://api.allorigins.win/raw?url=', // CORS proxy
];

// Alternative approach: Use multiple proxy servers
const PROXY_SERVICES = [
    'https://cors-anywhere.herokuapp.com/',
    'https://thingproxy.freeboard.io/fetch/',
    'https://api.codetabs.com/v1/proxy?quest=',
];

// Simple in-memory cache
const cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache

const LANGUAGE_COLORS: { [key: string]: string } = {
    'JavaScript': '#f1e05a', 'TypeScript': '#3178c6', 'Python': '#3572A5', 'Java': '#b07219',
    'HTML': '#e34c26', 'CSS': '#563d7c', 'Shell': '#89e051', 'C++': '#f34b7d', 'C': '#555555',
    'Ruby': '#701516', 'Go': '#00ADD8', 'PHP': '#4F5D95', 'Swift': '#F05138', 'Kotlin': '#A97BFF',
    'Rust': '#dea584', 'Dart': '#00B4AB', 'Other': '#cccccc'
};

const getHeaders = (useProxy: boolean = false) => {
    const headers: Record<string, string> = {
        'Accept': 'application/vnd.github.v3+json',
    };
    
    // Check for GitHub token in environment variables
    const token = process.env.GITHUB_TOKEN || process.env.REACT_APP_GITHUB_TOKEN;
    if (token && !useProxy) {
        headers['Authorization'] = `token ${token}`;
    }
    
    return headers;
};

const getCacheKey = (endpoint: string, apiUrl: string) => {
    return `${apiUrl}${endpoint}`;
};

const getFromCache = (cacheKey: string) => {
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
        return cached.data;
    }
    return null;
};

const setCache = (cacheKey: string, data: any, ttl: number = CACHE_TTL) => {
    cache.set(cacheKey, {
        data,
        timestamp: Date.now(),
        ttl
    });
};

const fetchDataWithFallback = async <T,>(endpoint: string, apiIndex: number = 0): Promise<T> => {
    const apiUrl = API_PROXY_URLS[apiIndex];
    const cacheKey = getCacheKey(endpoint, apiUrl);
    
    // Check cache first
    const cached = getFromCache(cacheKey);
    if (cached) {
        return cached;
    }
    
    try {
        let fetchUrl: string;
        let headers: Record<string, string>;
        
        if (apiIndex === 0) {
            // Direct GitHub API
            fetchUrl = `${apiUrl}${endpoint}`;
            headers = getHeaders(false);
        } else if (apiIndex === 1) {
            // Loklak GitHub proxy
            fetchUrl = `${apiUrl}${endpoint}`;
            headers = getHeaders(false);
        } else if (apiIndex === 2) {
            // Lucky-ch proxy
            fetchUrl = `${apiUrl}${endpoint}`;
            headers = getHeaders(false);
        } else if (apiIndex === 3) {
            // AllOrigins proxy
            fetchUrl = `${apiUrl}${encodeURIComponent(`https://api.github.com${endpoint}`)}`;
            headers = getHeaders(false);
        } else {
            fetchUrl = `${apiUrl}${endpoint}`;
            headers = getHeaders(true);
        }
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        const response = await fetch(fetchUrl, {
            headers,
            mode: 'cors',
            signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('User not found.');
            }
            if (response.status === 403) {
                const rateLimitRemaining = response.headers.get('X-RateLimit-Remaining');
                const rateLimitReset = response.headers.get('X-RateLimit-Reset');
                
                if (rateLimitRemaining === '0') {
                    const resetTime = rateLimitReset ? new Date(parseInt(rateLimitReset) * 1000).toLocaleTimeString() : 'unknown time';
                    throw new Error(`API rate limit exceeded. Rate limit resets at ${resetTime}. Consider using a GitHub Personal Access Token for higher limits.`);
                } else {
                    throw new Error('API rate limit exceeded. Please wait a while before trying again.');
                }
            }
            throw new Error(`API returned status ${response.status}`);
        }
        
        const data = await response.json();
        
        // Cache the successful response
        setCache(cacheKey, data);
        
        return data;
    } catch (error: any) {
        console.error(`API ${apiIndex} failed:`, error.message);
        
        // If we have more API URLs to try, fallback to the next one
        if (apiIndex < API_PROXY_URLS.length - 1) {
            console.warn(`API ${apiUrl} failed, trying next API...`);
            return fetchDataWithFallback<T>(endpoint, apiIndex + 1);
        }
        
        // Try proxy services as last resort
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.name === 'AbortError') {
            console.warn('All direct APIs failed, trying proxy services...');
            return fetchDataWithProxy<T>(endpoint);
        }
        
        throw error;
    }
};

const fetchDataWithProxy = async <T,>(endpoint: string, proxyIndex: number = 0): Promise<T> => {
    if (proxyIndex >= PROXY_SERVICES.length) {
        throw new Error('Network error: All API endpoints and proxy services are unavailable. Please check your internet connection and try again later.');
    }
    
    const proxyUrl = PROXY_SERVICES[proxyIndex];
    const targetUrl = `https://api.github.com${endpoint}`;
    
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout for proxies
        
        const response = await fetch(`${proxyUrl}${targetUrl}`, {
            headers: getHeaders(false),
            mode: 'cors',
            signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            throw new Error(`Proxy returned status ${response.status}`);
        }
        
        const data = await response.json();
        
        // Cache the successful response
        setCache(getCacheKey(endpoint, proxyUrl), data);
        
        return data;
    } catch (error: any) {
        console.error(`Proxy ${proxyIndex} failed:`, error.message);
        
        // Try next proxy
        return fetchDataWithProxy<T>(endpoint, proxyIndex + 1);
    }
};

const fetchData = async <T,>(endpoint: string): Promise<T> => {
    try {
        return await fetchDataWithFallback<T>(endpoint, 0);
    } catch (error: any) {
        // If all fallbacks fail, try a simple direct approach
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            console.warn('All APIs failed, trying direct GitHub API...');
            try {
                const response = await fetch(`https://api.github.com${endpoint}`, {
                    headers: {
                        'Accept': 'application/vnd.github.v3+json',
                    },
                    mode: 'no-cors', // Try no-cors mode as last resort
                });
                
                if (response.ok) {
                    return await response.json();
                }
            } catch (directError) {
                console.error('Direct API also failed:', directError);
            }
        }
        throw error;
    }
};

export const fetchGitHubData = async (username: string): Promise<ProcessedData> => {
    const user = await fetchData<GitHubUser>(`/users/${username}`);
    const allRepos = await fetchData<GitHubRepo[]>(`/users/${username}/repos?per_page=100`);

    // Ensure allRepos is an array
    const reposArray = Array.isArray(allRepos) ? allRepos : [];
    reposArray.sort((a, b) => b.stargazers_count - a.stargazers_count);
    const topRepos = reposArray.slice(0, TOP_REPOS_COUNT);

    const languagePromises = topRepos.map(repo => 
        fetchData<Record<string, number>>(`/repos/${repo.full_name}/languages`)
    );

    const languagesData = await Promise.all(languagePromises);

    const languageMap: Record<string, number> = {};
    languagesData.forEach(repoLangs => {
        // Check if repoLangs is valid
        if (repoLangs && typeof repoLangs === 'object') {
            for (const [lang, bytes] of Object.entries(repoLangs)) {
                languageMap[lang] = (languageMap[lang] || 0) + bytes;
            }
        }
    });

    const languages: LanguageData[] = Object.entries(languageMap)
        .sort(([, a], [, b]) => b - a)
        .map(([name, value]) => ({
            name,
            value,
            color: LANGUAGE_COLORS[name] || LANGUAGE_COLORS['Other'],
        }));

    const events = await fetchData<any[]>(`/users/${username}/events/public?per_page=100`);
    const commitActivityMap: Record<string, number> = {};
    
    // Ensure events is an array
    const eventsArray = Array.isArray(events) ? events : [];
    
    eventsArray
        .filter(event => event && event.type === 'PushEvent')
        .forEach(event => {
            // Check if event.payload and event.payload.commits exist
            if (event.payload && event.payload.commits && Array.isArray(event.payload.commits)) {
                const date = new Date(event.created_at).toISOString().split('T')[0];
                const commitCount = event.payload.commits.length;
                if (commitCount > 0) {
                    commitActivityMap[date] = (commitActivityMap[date] || 0) + commitCount;
                }
            }
        });

    const commitActivity: CommitActivityData[] = Object.entries(commitActivityMap)
        .map(([date, commits]) => ({ date, commits }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());


    return {
        user,
        repos: topRepos,
        languages,
        commitActivity,
    };
};
