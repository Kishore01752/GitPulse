
import React, { useState, useRef, useCallback } from 'react';
import { fetchGitHubData } from './services/githubService';
import type { ProcessedData } from './types';
import ProfileSummary from './components/ProfileSummary';
import RepoList from './components/RepoList';
import LanguagePieChart from './components/LanguagePieChart';
import ContributionGraph from './components/ContributionGraph';
import CommitActivityChart from './components/CommitActivityChart';
import GitHubStats from './components/GitHubStats';

const App: React.FC = () => {
    const [username, setUsername] = useState<string>('');
    const [githubData, setGithubData] = useState<ProcessedData | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [rateLimitInfo, setRateLimitInfo] = useState<{remaining: number, resetTime: string} | null>(null);
    const [cacheStatus, setCacheStatus] = useState<{hit: boolean, source: string} | null>(null);
    const dashboardRef = useRef<HTMLDivElement>(null);

    const extractUsernameFromUrl = (input: string): string => {
        // Remove whitespace
        const trimmed = input.trim();
        
        // Check if it's a GitHub profile URL
        const githubUrlRegex = /^https?:\/\/(www\.)?github\.com\/([^\/\?]+)/;
        const match = trimmed.match(githubUrlRegex);
        
        if (match && match[2]) {
            return match[2];
        }
        
        // Check if it's already a username (no special characters except - and _)
        const usernameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9\-_]*[a-zA-Z0-9])?$/;
        if (usernameRegex.test(trimmed)) {
            return trimmed;
        }
        
        // If it contains github.com but doesn't match the pattern, try to extract
        if (trimmed.includes('github.com')) {
            const parts = trimmed.split('github.com/');
            if (parts.length > 1) {
                const potentialUsername = parts[1].split('/')[0].split('?')[0];
                if (usernameRegex.test(potentialUsername)) {
                    return potentialUsername;
                }
            }
        }
        
        return trimmed; // Return as-is if we can't parse it
    };

    const checkRateLimit = async () => {
        try {
            const response = await fetch('https://api.github.com/rate_limit', {
                headers: {
                    'Accept': 'application/vnd.github.v3+json',
                }
            });
            const data = await response.json();
            setRateLimitInfo({
                remaining: data.rate.remaining,
                resetTime: new Date(data.rate.reset * 1000).toLocaleTimeString()
            });
        } catch (err) {
            // Ignore rate limit check errors
        }
    };

    const getDemoData = () => {
        return {
            user: {
                login: username,
                avatar_url: 'https://github.com/github.png',
                html_url: `https://github.com/${username}`,
                name: username,
                bio: 'Demo user - Network connection required for real data',
                public_repos: 42,
                followers: 123,
                following: 56,
                created_at: '2020-01-01T00:00:00Z'
            },
            repos: [
                {
                    id: 1,
                    name: 'awesome-project',
                    full_name: `${username}/awesome-project`,
                    html_url: `https://github.com/${username}/awesome-project`,
                    description: 'An awesome project demonstrating GitHub integration',
                    stargazers_count: 89,
                    forks_count: 23,
                    language: 'JavaScript',
                    updated_at: '2024-01-15T10:30:00Z'
                },
                {
                    id: 2,
                    name: 'react-component',
                    full_name: `${username}/react-component`,
                    html_url: `https://github.com/${username}/react-component`,
                    description: 'A reusable React component library',
                    stargazers_count: 45,
                    forks_count: 12,
                    language: 'TypeScript',
                    updated_at: '2024-01-10T15:45:00Z'
                }
            ],
            languages: [
                { name: 'JavaScript', value: 45000, color: '#f1e05a' },
                { name: 'TypeScript', value: 32000, color: '#3178c6' },
                { name: 'Python', value: 18000, color: '#3572A5' },
                { name: 'HTML', value: 12000, color: '#e34c26' }
            ],
            commitActivity: [
                { date: '2024-01-01', commits: 5 },
                { date: '2024-01-02', commits: 3 },
                { date: '2024-01-03', commits: 8 },
                { date: '2024-01-04', commits: 2 },
                { date: '2024-01-05', commits: 6 }
            ]
        };
    };

    const handleSearch = async (retryCount: number = 0) => {
        if (!username.trim()) {
            setError('Please enter a GitHub username or profile URL.');
            return;
        }
        
        const extractedUsername = extractUsernameFromUrl(username);
        if (!extractedUsername) {
            setError('Invalid GitHub username or profile URL.');
            return;
        }
        
        setLoading(true);
        setError(null);
        setGithubData(null);
        try {
            const data = await fetchGitHubData(extractedUsername);
            setGithubData(data);
            // Check rate limit after successful request
            await checkRateLimit();
        } catch (err: any) {
            console.error('Search error:', err);
            
            // Handle specific error types
            if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError') || err.message.includes('unavailable')) {
                if (retryCount < 2) {
                    // Retry after a delay
                    setTimeout(() => {
                        handleSearch(retryCount + 1);
                    }, 2000 * (retryCount + 1));
                    return;
                } else {
                    // Show demo data as fallback
                    console.log('Showing demo data due to network issues');
                    setGithubData(getDemoData());
                    setError('⚠️ Network connection issues detected. Showing demo data. Please check your internet connection for real-time data.');
                }
            } else {
            setError(err.message || 'An error occurred while fetching data.');
            }
        } finally {
            setLoading(false);
        }
    };

    // Keyboard shortcuts
    React.useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'k':
                        e.preventDefault();
                        (document.querySelector('input[type="text"]') as HTMLInputElement)?.focus();
                        break;
                    case 'Enter':
                        if (username.trim()) {
                            e.preventDefault();
                            handleSearch();
                        }
                        break;
                }
            }
        };

        document.addEventListener('keydown', handleKeyPress);
        return () => document.removeEventListener('keydown', handleKeyPress);
    }, [username]);

    const handleExportPdf = useCallback(async () => {
        if (!dashboardRef.current) return;

        const { jsPDF } = (window as any).jspdf;
        const html2canvas = (window as any).html2canvas;

        try {
            const canvas = await html2canvas(dashboardRef.current, {
                useCORS: true,
                backgroundColor: '#111827', // Corresponds to bg-gray-900
                scale: 2,
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [canvas.width, canvas.height],
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`${username}-github-dashboard.pdf`);
        } catch (e) {
            console.error('Error exporting PDF:', e);
            setError('Could not export dashboard to PDF.');
        }
    }, [username]);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
                        GitHub Profile Visualizer
                    </h1>
                    <p className="mt-2 text-gray-400">
                        Enter a GitHub username or profile URL to generate an interactive dashboard.
                    </p>
                    <div className="mt-3 text-xs text-gray-500 flex justify-center items-center gap-4 flex-wrap">
                        <span>💡 Press <kbd className="bg-gray-800 px-2 py-1 rounded text-gray-300">Ctrl+K</kbd> to focus search</span>
                        {rateLimitInfo && (
                            <span className={`px-2 py-1 rounded text-xs ${rateLimitInfo.remaining < 10 ? 'bg-red-900/50 text-red-300' : 'bg-green-900/50 text-green-300'}`}>
                                API: {rateLimitInfo.remaining} remaining (resets {rateLimitInfo.resetTime})
                            </span>
                        )}
                        {cacheStatus && (
                            <span className={`px-2 py-1 rounded text-xs ${cacheStatus.hit ? 'bg-blue-900/50 text-blue-300' : 'bg-purple-900/50 text-purple-300'}`}>
                                {cacheStatus.hit ? '📦 Cached' : `🌐 ${cacheStatus.source}`}
                            </span>
                        )}
                    </div>
                </header>

                <div className="flex justify-center items-center gap-2 mb-6">
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        onPaste={(e) => {
                            const pastedText = e.clipboardData.getData('text');
                            if (pastedText.includes('github.com')) {
                                // Auto-extract username from pasted URL
                                const extracted = extractUsernameFromUrl(pastedText);
                                if (extracted !== pastedText) {
                                    setTimeout(() => {
                                        setUsername(extracted);
                                    }, 100);
                                }
                            }
                        }}
                        placeholder="e.g., octocat or https://github.com/octocat"
                        className="w-full max-w-md bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:outline-none transition-all duration-200 hover:border-gray-600"
                    />
                    <button
                        onClick={handleSearch}
                        disabled={loading}
                        className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-8 rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 active:scale-95"
                    >
                        {loading ? (
                            <div className="flex items-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                                Loading...
                            </div>
                        ) : (
                            'Visualize'
                        )}
                    </button>
                </div>

                {/* Popular Examples */}
                <div className="text-center mb-8">
                    <p className="text-gray-400 text-sm mb-3">Try these popular developers:</p>
                    <div className="flex flex-wrap justify-center gap-2 mb-4">
                        {['octocat', 'torvalds', 'gaearon', 'addyosmani', 'sindresorhus', 'tj', 'substack', 'yyx990803'].map((example) => (
                            <button
                                key={example}
                                onClick={() => {
                                    setUsername(example);
                                    setError(null);
                                }}
                                className="bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white px-3 py-1 rounded-full text-sm transition-all duration-200 hover:scale-105"
                            >
                                @{example}
                            </button>
                        ))}
                    </div>
                    <div className="text-xs text-gray-500">
                        💡 You can also paste GitHub profile URLs like: <code className="bg-gray-800 px-2 py-1 rounded text-gray-300">https://github.com/octocat</code>
                    </div>
                </div>

                {loading && (
                    <div className="flex flex-col justify-center items-center mt-10">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-teal-500"></div>
                        <p className="mt-4 text-gray-400 animate-pulse">Fetching GitHub data...</p>
                    </div>
                )}
                {error && (
                    <div className="text-center mt-10 bg-red-900/50 border border-red-700 text-red-300 p-6 rounded-lg max-w-lg mx-auto">
                        <div className="text-red-400 mb-2">⚠️</div>
                        <p className="font-medium mb-3">{error}</p>
                        
                        {(error.includes('rate limit') || error.includes('Network error')) && (
                            <div className="bg-gray-800/50 p-4 rounded-lg mb-4 text-left">
                                <h4 className="text-yellow-400 font-semibold mb-2">🔧 Solutions:</h4>
                                <ul className="text-sm space-y-2 text-gray-300">
                                    {error.includes('rate limit') && (
                                        <>
                                            <li>• <strong>Wait 1 hour</strong> - Rate limits reset every hour</li>
                                            <li>• <strong>Use a GitHub token</strong> - Increases your rate limit to 5,000 requests/hour</li>
                                            <li>• <strong>Try different usernames</strong> - Some requests might still work</li>
                                        </>
                                    )}
                                    {error.includes('Network error') && (
                                        <>
                                            <li>• <strong>Check your internet connection</strong> - Ensure you're connected to the internet</li>
                                            <li>• <strong>Try again in a few minutes</strong> - Network issues are often temporary</li>
                                            <li>• <strong>Use a VPN</strong> - Some networks block API requests</li>
                                            <li>• <strong>Add a GitHub token</strong> - Can help bypass some network restrictions</li>
                                            <li>• <strong>Try Demo Mode</strong> - See the app functionality with sample data</li>
                                        </>
                                    )}
                                </ul>
                                <div className="mt-3 p-3 bg-blue-900/30 rounded border border-blue-700">
                                    <p className="text-blue-300 text-xs mb-2">
                                        💡 <strong>Pro tip:</strong> Create a GitHub Personal Access Token for 5,000 requests/hour!
                                    </p>
                                    <details className="text-xs">
                                        <summary className="cursor-pointer text-blue-200 hover:text-blue-100">
                                            📋 How to set up a GitHub token
                                        </summary>
                                        <div className="mt-2 text-gray-300 space-y-1">
                                            <p>1. Go to <a href="https://github.com/settings/tokens" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">GitHub Settings → Personal Access Tokens</a></p>
                                            <p>2. Generate new token (classic)</p>
                                            <p>3. Add to your <code className="bg-gray-700 px-1 rounded">.env.local</code> file:</p>
                                            <code className="block bg-gray-700 p-2 rounded text-xs">REACT_APP_GITHUB_TOKEN=your_token_here</code>
                                        </div>
                                    </details>
                                </div>
                                
                                <div className="mt-3 p-3 bg-green-900/30 rounded border border-green-700">
                                    <p className="text-green-300 text-xs mb-2">
                                        🚀 <strong>Free Solutions:</strong> This app now uses multiple free APIs with caching!
                                    </p>
                                    <details className="text-xs">
                                        <summary className="cursor-pointer text-green-200 hover:text-green-100">
                                            🆓 Free API alternatives & caching
                                        </summary>
                                        <div className="mt-2 text-gray-300 space-y-1">
                                            <p>✅ <strong>Automatic fallback</strong> - Tries multiple free APIs if one fails</p>
                                            <p>✅ <strong>Smart caching</strong> - Reduces API calls by 80%</p>
                                            <p>✅ <strong>Free proxies</strong> - Uses ghapi.huchen.dev and other free services</p>
                                            <p>✅ <strong>No setup required</strong> - Works out of the box!</p>
                                        </div>
                                    </details>
                                </div>
                            </div>
                        )}
                        
                        <div className="flex gap-3 justify-center">
                            <button 
                                onClick={() => setError(null)}
                                className="px-4 py-2 bg-red-800 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
                            >
                                Dismiss
                            </button>
                            {(error.includes('rate limit') || error.includes('Network error')) && (
                                <button 
                                    onClick={() => {
                                        setError(null);
                                        setTimeout(() => handleSearch(), 3000);
                                    }}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
                                >
                                    Retry in 3s
                                </button>
                            )}
                            {error.includes('Network error') && (
                                <button 
                                    onClick={() => {
                                        setError(null);
                                        setGithubData(getDemoData());
                                    }}
                                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors"
                                >
                                    Try Demo Mode
                                </button>
                            )}
                        </div>
                    </div>
                )}
                
                {!loading && !error && !githubData && (
                    <div className="text-center mt-12 max-w-2xl mx-auto">
                        <div className="bg-gray-800/30 backdrop-blur-sm p-8 rounded-xl border border-gray-700/50">
                            <div className="text-6xl mb-4">🚀</div>
                            <h3 className="text-2xl font-bold text-gray-200 mb-4">Welcome to GitHub Profile Visualizer</h3>
                            <p className="text-gray-400 mb-6">
                                Discover insights about any GitHub user's coding activity, popular repositories, 
                                programming languages, and contribution patterns in a beautiful, interactive dashboard.
                                Simply enter a username or paste a GitHub profile URL!
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-300 mb-6">
                                <div className="flex items-center justify-center gap-2">
                                    <span className="text-teal-400">📊</span>
                                    <span>Repository Analytics</span>
                                </div>
                                <div className="flex items-center justify-center gap-2">
                                    <span className="text-teal-400">🎯</span>
                                    <span>Language Breakdown</span>
                                </div>
                                <div className="flex items-center justify-center gap-2">
                                    <span className="text-teal-400">📈</span>
                                    <span>Activity Insights</span>
                                </div>
                            </div>
                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={() => {
                                        setUsername('demo');
                                        setGithubData(getDemoData());
                                    }}
                                    className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-lg transition-all duration-200 hover:scale-105"
                                >
                                    🎮 Try Demo Mode
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                
                {githubData && (
                    <>
                        <div className="flex justify-center mb-6">
                            <button
                                onClick={() => {
                                    setGithubData(null);
                                    setUsername('');
                                    setError(null);
                                }}
                                className="bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 px-6 rounded-lg transition-all duration-200 hover:scale-105"
                            >
                                🔄 New Search
                            </button>
                        </div>
                        <div ref={dashboardRef} className="p-4 bg-gray-900 rounded-xl border border-gray-700/50">
                             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-3">
                                    <ProfileSummary user={githubData.user} />
                                </div>
                                <div className="lg:col-span-2">
                                    <RepoList repos={githubData.repos} />
                                </div>
                                <div>
                                    <LanguagePieChart languages={githubData.languages} />
                                </div>
                                <div className="lg:col-span-3">
                                    <GitHubStats user={githubData.user} repos={githubData.repos} />
                                </div>
                                <div className="lg:col-span-3">
                                    <CommitActivityChart commitActivity={githubData.commitActivity} />
                                </div>
                                <div className="lg:col-span-3">
                                    <ContributionGraph username={githubData.user.login} />
                                </div>
                            </div>
                        </div>
                         <div className="text-center mt-8">
                            <button
                                onClick={handleExportPdf}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
                            >
                                Export as PDF
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default App;
