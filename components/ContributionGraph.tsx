
import React, { useState } from 'react';

interface ContributionGraphProps {
    username: string;
}

const ContributionGraph: React.FC<ContributionGraphProps> = ({ username }) => {
    const [graphTheme, setGraphTheme] = useState<'teal' | 'blue' | 'green' | 'purple'>('teal');
    const [isLoading, setIsLoading] = useState(false);

    const themes = {
        teal: { color: '409ba5', name: 'Teal' },
        blue: { color: '0066cc', name: 'Blue' },
        green: { color: '00aa44', name: 'Green' },
        purple: { color: '8b5cf6', name: 'Purple' }
    };

    const graphUrl = `https://ghchart.rshah.org/${themes[graphTheme].color}/${username}`;

    const handleThemeChange = (newTheme: keyof typeof themes) => {
        setIsLoading(true);
        setGraphTheme(newTheme);
        // Simulate loading time for better UX
        setTimeout(() => setIsLoading(false), 500);
    };

    return (
        <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700/50">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">Contribution Calendar</h3>
                <div className="flex gap-2">
                    {Object.entries(themes).map(([key, theme]) => (
                        <button
                            key={key}
                            onClick={() => handleThemeChange(key as keyof typeof themes)}
                            className={`px-3 py-1 rounded text-sm transition-colors ${
                                graphTheme === key 
                                    ? 'bg-teal-600 text-white' 
                                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                        >
                            {theme.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gray-700/30 p-3 rounded-lg text-center">
                    <div className="text-lg font-bold text-green-400">365</div>
                    <div className="text-xs text-gray-400">Days Tracked</div>
                </div>
                <div className="bg-gray-700/30 p-3 rounded-lg text-center">
                    <div className="text-lg font-bold text-blue-400">Recent</div>
                    <div className="text-xs text-gray-400">Activity</div>
                </div>
                <div className="bg-gray-700/30 p-3 rounded-lg text-center">
                    <div className="text-lg font-bold text-purple-400">@kishore01752</div>
                    <div className="text-xs text-gray-400">GitHub User</div>
                </div>
                <div className="bg-gray-700/30 p-3 rounded-lg text-center">
                    <div className="text-lg font-bold text-orange-400">Live</div>
                    <div className="text-xs text-gray-400">Updated</div>
                </div>
            </div>

            {/* Contribution Graph */}
            <div className="relative">
                {isLoading && (
                    <div className="absolute inset-0 bg-gray-800/80 flex items-center justify-center rounded-lg z-10">
                        <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-teal-500"></div>
                            <span className="text-gray-300">Loading new theme...</span>
                        </div>
                    </div>
                )}
                <div className="overflow-x-auto bg-gray-900/50 rounded-lg p-4">
                    <img
                        src={graphUrl}
                        alt={`${username}'s Contribution Graph`}
                        className="w-full transition-opacity duration-300"
                        style={{ opacity: isLoading ? 0.5 : 1 }}
                        onLoad={() => setIsLoading(false)}
                    />
                </div>
            </div>

            {/* Legend and Info */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-700/30 p-3 rounded-lg">
                    <h4 className="font-semibold text-gray-200 mb-2">📊 Contribution Legend</h4>
                    <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-400">Less</span>
                        <div className="flex gap-1">
                            {[0, 1, 2, 3, 4].map((level) => (
                                <div
                                    key={level}
                                    className="w-3 h-3 rounded-sm"
                                    style={{
                                        backgroundColor: level === 0 ? '#1f2937' : `rgba(64, 155, 165, ${0.2 + level * 0.2})`
                                    }}
                                />
                            ))}
                        </div>
                        <span className="text-gray-400">More</span>
                    </div>
                </div>
                <div className="bg-gray-700/30 p-3 rounded-lg">
                    <h4 className="font-semibold text-gray-200 mb-2">ℹ️ About</h4>
                    <p className="text-sm text-gray-400">
                        This calendar shows your GitHub contribution activity over the past year. 
                        Each square represents a day, with darker colors indicating more contributions.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ContributionGraph;
