
import React from 'react';
import type { GitHubUser } from '../types';
import UsersIcon from './icons/UsersIcon';
import RepoIcon from './icons/RepoIcon';

interface ProfileSummaryProps {
    user: GitHubUser;
}

const ProfileSummary: React.FC<ProfileSummaryProps> = ({ user }) => {
    return (
        <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700/50 shadow-lg">
            <div className="flex flex-col sm:flex-row items-center gap-6">
                <img
                    src={user.avatar_url}
                    alt={user.login}
                    className="w-32 h-32 rounded-full border-4 border-teal-500"
                />
                <div className="text-center sm:text-left">
                    <h2 className="text-3xl font-bold">{user.name || user.login}</h2>
                    <a href={user.html_url} target="_blank" rel="noopener noreferrer" className="text-lg text-blue-400 hover:underline">
                        @{user.login}
                    </a>
                    <p className="mt-2 text-gray-300 max-w-xl">{user.bio}</p>
                </div>
                <div className="flex flex-row sm:flex-col justify-around gap-4 sm:ml-auto pt-4 sm:pt-0 w-full sm:w-auto">
                    <div className="flex items-center gap-2 text-lg">
                        <UsersIcon className="w-6 h-6 text-teal-400" />
                        <strong>{user.followers}</strong> <span className="text-gray-400">followers</span>
                    </div>
                    <div className="flex items-center gap-2 text-lg">
                         <UsersIcon className="w-6 h-6 text-teal-400" />
                        <strong>{user.following}</strong> <span className="text-gray-400">following</span>
                    </div>
                    <div className="flex items-center gap-2 text-lg">
                        <RepoIcon className="w-6 h-6 text-teal-400" />
                        <strong>{user.public_repos}</strong> <span className="text-gray-400">repositories</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileSummary;
