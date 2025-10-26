
import React from 'react';
import type { GitHubRepo } from '../types';
import StarIcon from './icons/StarIcon';
import ForkIcon from './icons/ForkIcon';
import CodeIcon from './icons/CodeIcon';

interface RepoListProps {
    repos: GitHubRepo[];
}

const RepoList: React.FC<RepoListProps> = ({ repos }) => {
    return (
        <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700/50 h-full">
            <h3 className="text-2xl font-bold mb-4">Top Repositories</h3>
            <ul className="space-y-4 h-[400px] overflow-y-auto pr-2">
                {repos.map((repo) => (
                    <li key={repo.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700 transition hover:border-teal-500">
                        <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="block">
                            <h4 className="font-bold text-lg text-blue-400 truncate">{repo.name}</h4>
                            <p className="text-sm text-gray-400 my-1 truncate">{repo.description}</p>
                            <div className="flex items-center gap-4 text-sm mt-2 text-gray-300">
                                {repo.language && (
                                    <div className="flex items-center gap-1">
                                        <CodeIcon className="w-4 h-4 text-teal-400" />
                                        <span>{repo.language}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-1">
                                    <StarIcon className="w-4 h-4 text-yellow-400" />
                                    <span>{repo.stargazers_count}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <ForkIcon className="w-4 h-4 text-gray-400" />
                                    <span>{repo.forks_count}</span>
                                </div>
                            </div>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default RepoList;
