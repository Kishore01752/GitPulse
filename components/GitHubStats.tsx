import React, { useState } from 'react';
import type { GitHubUser, GitHubRepo } from '../types';

interface GitHubStatsProps {
    user: GitHubUser;
    repos: GitHubRepo[];
}

const GitHubStats: React.FC<GitHubStatsProps> = ({ user, repos }) => {
    const [selectedMetric, setSelectedMetric] = useState<'overview' | 'repos' | 'activity'>('overview');

    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
    const avgStarsPerRepo = repos.length > 0 ? (totalStars / repos.length).toFixed(1) : '0';
    const mostStarredRepo = repos.reduce((max, repo) => 
        repo.stargazers_count > max.stargazers_count ? repo : max, repos[0] || { stargazers_count: 0 });

    const joinDate = new Date(user.created_at);
    const daysSinceJoin = Math.floor((Date.now() - joinDate.getTime()) / (1000 * 60 * 60 * 24));
    const reposPerDay = (user.public_repos / daysSinceJoin).toFixed(3);

    const metrics = [
        {
            label: 'Public Repositories',
            value: user.public_repos,
            icon: '📁',
            color: 'text-blue-400',
            bgColor: 'bg-blue-900/20'
        },
        {
            label: 'Total Stars',
            value: totalStars,
            icon: '⭐',
            color: 'text-yellow-400',
            bgColor: 'bg-yellow-900/20'
        },
        {
            label: 'Total Forks',
            value: totalForks,
            icon: '🍴',
            color: 'text-green-400',
            bgColor: 'bg-green-900/20'
        },
        {
            label: 'Followers',
            value: user.followers,
            icon: '👥',
            color: 'text-purple-400',
            bgColor: 'bg-purple-900/20'
        },
        {
            label: 'Following',
            value: user.following,
            icon: '👤',
            color: 'text-pink-400',
            bgColor: 'bg-pink-900/20'
        },
        {
            label: 'Days on GitHub',
            value: daysSinceJoin,
            icon: '📅',
            color: 'text-indigo-400',
            bgColor: 'bg-indigo-900/20'
        }
    ];

    return (
        <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700/50">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">GitHub Stats</h3>
                <div className="flex gap-2">
                    {(['overview', 'repos', 'activity'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setSelectedMetric(tab)}
                            className={`px-3 py-1 rounded text-sm transition-colors capitalize ${
                                selectedMetric === tab 
                                    ? 'bg-teal-600 text-white' 
                                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {selectedMetric === 'overview' && (
                <div className="space-y-6">
                    {/* Main Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {metrics.map((metric, index) => (
                            <div 
                                key={metric.label}
                                className={`${metric.bgColor} p-4 rounded-lg border border-gray-600/50 hover:border-gray-500 transition-all duration-200 hover:scale-105`}
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="text-2xl">{metric.icon}</span>
                                    <span className={`text-sm font-medium ${metric.color}`}>{metric.label}</span>
                                </div>
                                <div className={`text-2xl font-bold ${metric.color}`}>
                                    {metric.value.toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Additional Insights */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-700/30 p-4 rounded-lg">
                            <h4 className="font-semibold text-gray-200 mb-2">📊 Repository Insights</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Avg stars per repo:</span>
                                    <span className="text-yellow-400 font-semibold">{avgStarsPerRepo}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Most starred repo:</span>
                                    <span className="text-blue-400 font-semibold">
                                        {mostStarredRepo ? mostStarredRepo.name : 'N/A'}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Repos per day:</span>
                                    <span className="text-green-400 font-semibold">{reposPerDay}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-700/30 p-4 rounded-lg">
                            <h4 className="font-semibold text-gray-200 mb-2">👤 Profile Insights</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Joined GitHub:</span>
                                    <span className="text-purple-400 font-semibold">
                                        {joinDate.toLocaleDateString('en-US', { 
                                            month: 'short', 
                                            year: 'numeric' 
                                        })}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Account age:</span>
                                    <span className="text-indigo-400 font-semibold">
                                        {Math.floor(daysSinceJoin / 365)} years
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Follower ratio:</span>
                                    <span className="text-pink-400 font-semibold">
                                        {(user.followers / Math.max(user.following, 1)).toFixed(1)}:1
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {selectedMetric === 'repos' && (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 p-4 rounded-lg border border-blue-700/50">
                            <h4 className="font-semibold text-blue-300 mb-2">🌟 Star Distribution</h4>
                            <div className="space-y-2">
                                {repos.slice(0, 5).map((repo, index) => (
                                    <div key={repo.id} className="flex justify-between items-center">
                                        <span className="text-sm text-gray-300 truncate flex-1 mr-2">{repo.name}</span>
                                        <span className="text-yellow-400 font-semibold">{repo.stargazers_count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-green-900/30 to-teal-900/30 p-4 rounded-lg border border-green-700/50">
                            <h4 className="font-semibold text-green-300 mb-2">🍴 Fork Distribution</h4>
                            <div className="space-y-2">
                                {repos.slice(0, 5).map((repo, index) => (
                                    <div key={repo.id} className="flex justify-between items-center">
                                        <span className="text-sm text-gray-300 truncate flex-1 mr-2">{repo.name}</span>
                                        <span className="text-green-400 font-semibold">{repo.forks_count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {selectedMetric === 'activity' && (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-gray-700/30 p-4 rounded-lg text-center">
                            <div className="text-3xl mb-2">🔥</div>
                            <div className="text-2xl font-bold text-orange-400">{totalStars}</div>
                            <div className="text-sm text-gray-400">Total Stars</div>
                        </div>
                        <div className="bg-gray-700/30 p-4 rounded-lg text-center">
                            <div className="text-3xl mb-2">📈</div>
                            <div className="text-2xl font-bold text-blue-400">{avgStarsPerRepo}</div>
                            <div className="text-sm text-gray-400">Avg Stars/Repo</div>
                        </div>
                        <div className="bg-gray-700/30 p-4 rounded-lg text-center">
                            <div className="text-3xl mb-2">🚀</div>
                            <div className="text-2xl font-bold text-green-400">{reposPerDay}</div>
                            <div className="text-sm text-gray-400">Repos/Day</div>
                        </div>
                        <div className="bg-gray-700/30 p-4 rounded-lg text-center">
                            <div className="text-3xl mb-2">⚡</div>
                            <div className="text-2xl font-bold text-purple-400">
                                {user.followers > user.following ? 'Influencer' : 'Active'}
                            </div>
                            <div className="text-sm text-gray-400">Profile Type</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GitHubStats;


