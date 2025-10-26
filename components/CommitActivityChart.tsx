
import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import type { CommitActivityData } from '../types';

interface CommitActivityChartProps {
    commitActivity: CommitActivityData[];
}

const CommitActivityChart: React.FC<CommitActivityChartProps> = ({ commitActivity }) => {
    const [chartType, setChartType] = useState<'line' | 'area'>('area');
    const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('all');

    if (commitActivity.length === 0) {
        return (
            <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700/50 h-[400px] flex flex-col items-center justify-center">
                <div className="text-6xl mb-4">📈</div>
                <p className="text-gray-400 text-center">No recent commit activity found</p>
                <p className="text-gray-500 text-sm mt-2">This user hasn't made any commits recently</p>
            </div>
        )
    }

    const totalCommits = commitActivity.reduce((sum, day) => sum + day.commits, 0);
    const averageCommits = (totalCommits / commitActivity.length).toFixed(1);
    const maxCommits = Math.max(...commitActivity.map(day => day.commits));
    const mostActiveDay = commitActivity.find(day => day.commits === maxCommits);

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        });
    };

    return (
        <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700/50">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">Commit Activity</h3>
                <div className="flex gap-2">
                    <button
                        onClick={() => setChartType('area')}
                        className={`px-3 py-1 rounded text-sm transition-colors ${
                            chartType === 'area' 
                                ? 'bg-teal-600 text-white' 
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                    >
                        Area
                    </button>
                    <button
                        onClick={() => setChartType('line')}
                        className={`px-3 py-1 rounded text-sm transition-colors ${
                            chartType === 'line' 
                                ? 'bg-teal-600 text-white' 
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                    >
                        Line
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gray-700/30 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-400">{totalCommits}</div>
                    <div className="text-sm text-gray-400">Total Commits</div>
                </div>
                <div className="bg-gray-700/30 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-400">{averageCommits}</div>
                    <div className="text-sm text-gray-400">Avg/Day</div>
                </div>
                <div className="bg-gray-700/30 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-purple-400">{maxCommits}</div>
                    <div className="text-sm text-gray-400">Max/Day</div>
                </div>
                <div className="bg-gray-700/30 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-orange-400">{commitActivity.length}</div>
                    <div className="text-sm text-gray-400">Active Days</div>
                </div>
            </div>

            {/* Chart */}
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    {chartType === 'area' ? (
                        <AreaChart
                            data={commitActivity}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                            <defs>
                                <linearGradient id="commitGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis 
                                dataKey="date" 
                                stroke="#9ca3af" 
                                tick={{ fontSize: 12 }}
                                tickFormatter={formatDate}
                            />
                            <YAxis stroke="#9ca3af" allowDecimals={false} />
                            <Tooltip
                                content={({ active, payload, label }) => {
                                    if (active && payload && payload.length) {
                                        const data = payload[0];
                                        return (
                                            <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg">
                                                <p className="font-semibold text-white">{formatDate(label)}</p>
                                                <p className="text-teal-400">
                                                    {data.value} commits
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="commits"
                                stroke="#2dd4bf"
                                fill="url(#commitGradient)"
                                strokeWidth={2}
                                animationDuration={1000}
                            />
                        </AreaChart>
                    ) : (
                        <LineChart
                            data={commitActivity}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis 
                                dataKey="date" 
                                stroke="#9ca3af" 
                                tick={{ fontSize: 12 }}
                                tickFormatter={formatDate}
                            />
                            <YAxis stroke="#9ca3af" allowDecimals={false} />
                            <Tooltip
                                content={({ active, payload, label }) => {
                                    if (active && payload && payload.length) {
                                        const data = payload[0];
                                        return (
                                            <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg">
                                                <p className="font-semibold text-white">{formatDate(label)}</p>
                                                <p className="text-teal-400">
                                                    {data.value} commits
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="commits" 
                                stroke="#2dd4bf" 
                                strokeWidth={3}
                                activeDot={{ r: 8, fill: '#2dd4bf', stroke: '#ffffff', strokeWidth: 2 }}
                                animationDuration={1000}
                            />
                        </LineChart>
                    )}
                </ResponsiveContainer>
            </div>

            {/* Most Active Day Info */}
            {mostActiveDay && (
                <div className="mt-4 p-3 bg-gray-700/30 rounded-lg">
                    <p className="text-sm text-gray-300">
                        <span className="text-teal-400 font-semibold">Most active day:</span> {formatDate(mostActiveDay.date)} with {mostActiveDay.commits} commits
                    </p>
                </div>
            )}
        </div>
    );
};

export default CommitActivityChart;
