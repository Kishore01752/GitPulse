
import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { LanguageData } from '../types';

interface LanguagePieChartProps {
    languages: LanguageData[];
}

const LanguagePieChart: React.FC<LanguagePieChartProps> = ({ languages }) => {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [hoveredLanguage, setHoveredLanguage] = useState<string | null>(null);

    if (languages.length === 0) {
        return (
            <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700/50 h-full flex flex-col items-center justify-center">
                <div className="text-6xl mb-4">📊</div>
                <p className="text-gray-400 text-center">No language data available</p>
                <p className="text-gray-500 text-sm mt-2">This user hasn't made any commits yet</p>
            </div>
        )
    }

    const totalBytes = languages.reduce((sum, lang) => sum + lang.value, 0);
    
    return (
        <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700/50 h-full">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold">Language Distribution</h3>
                <div className="text-sm text-gray-400">
                    {languages.length} languages
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Chart */}
                <div className="relative">
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={languages}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={activeIndex !== null ? 130 : 120}
                                    innerRadius={30}
                                    fill="#8884d8"
                                    dataKey="value"
                                    nameKey="name"
                                    onMouseEnter={(data, index) => {
                                        setActiveIndex(index);
                                        setHoveredLanguage(data.name);
                                    }}
                                    onMouseLeave={() => {
                                        setActiveIndex(null);
                                        setHoveredLanguage(null);
                                    }}
                                    animationBegin={0}
                                    animationDuration={800}
                                >
                                    {languages.map((entry, index) => (
                                        <Cell 
                                            key={`cell-${index}`} 
                                            fill={entry.color}
                                            stroke={activeIndex === index ? "#ffffff" : "none"}
                                            strokeWidth={activeIndex === index ? 2 : 0}
                                            style={{
                                                filter: activeIndex === index ? 'brightness(1.2)' : 'brightness(1)',
                                                transition: 'all 0.3s ease'
                                            }}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    content={({ active, payload }) => {
                                        if (active && payload && payload.length) {
                                            const data = payload[0];
                                            const percentage = ((data.value as number) / totalBytes * 100).toFixed(1);
                                            return (
                                                <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg">
                                                    <p className="font-semibold text-white">{data.name}</p>
                                                    <p className="text-gray-300">
                                                        {percentage}% • {data.value.toLocaleString()} bytes
                                                    </p>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Language List */}
                <div className="space-y-2">
                    <h4 className="text-lg font-semibold mb-3">Languages Used</h4>
                    {languages.map((lang, index) => {
                        const percentage = (lang.value / totalBytes * 100).toFixed(1);
                        const isHovered = hoveredLanguage === lang.name;
                        
                        return (
                            <div 
                                key={lang.name}
                                className={`flex items-center justify-between p-3 rounded-lg transition-all duration-200 cursor-pointer ${
                                    isHovered ? 'bg-gray-700/50 transform scale-105' : 'bg-gray-700/30 hover:bg-gray-700/40'
                                }`}
                                onMouseEnter={() => setHoveredLanguage(lang.name)}
                                onMouseLeave={() => setHoveredLanguage(null)}
                            >
                                <div className="flex items-center gap-3">
                                    <div 
                                        className="w-4 h-4 rounded-full"
                                        style={{ backgroundColor: lang.color }}
                                    />
                                    <span className="font-medium text-gray-200">{lang.name}</span>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-semibold text-gray-300">{percentage}%</div>
                                    <div className="text-xs text-gray-500">{lang.value.toLocaleString()} bytes</div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Stats Summary */}
            <div className="mt-4 pt-4 border-t border-gray-700">
                <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                        <div className="text-2xl font-bold text-teal-400">{languages.length}</div>
                        <div className="text-sm text-gray-400">Languages</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-blue-400">{totalBytes.toLocaleString()}</div>
                        <div className="text-sm text-gray-400">Total Bytes</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-purple-400">
                            {languages[0]?.name || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-400">Top Language</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LanguagePieChart;
