import React, { useMemo } from 'react';
import { QuizResult, User } from '../types';
import { LEADERBOARD_DATA } from '../constants';

interface LeaderboardScreenProps {
    history: QuizResult[];
    user: User;
    onBack: () => void;
}

const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ history, user, onBack }) => {
    const leaderboard = useMemo(() => {
        // Calculate user's total score from history
        const userTotalScore = history.reduce((acc, result) => acc + result.score, 0);

        // Map mock data and generate DiceBear avatars
        const otherPlayers = LEADERBOARD_DATA.map(player => ({
            name: player.name,
            score: player.score,
            picture: `https://api.dicebear.com/8.x/bottts/svg?seed=${encodeURIComponent(player.name)}`,
            isCurrentUser: false,
        }));
        
        // Use user's actual profile picture
        const currentUserEntry = {
            name: user.name,
            picture: user.picture,
            score: userTotalScore,
            isCurrentUser: true,
        };

        // Combine and sort
        const combinedData = [...otherPlayers, currentUserEntry];
        return combinedData.sort((a, b) => b.score - a.score);
    }, [history, user]);

    const getRankContent = (rank: number) => {
        if (rank === 0) return '🥇';
        if (rank === 1) return '🥈';
        if (rank === 2) return '🥉';
        return rank + 1;
    }
    
    const getRankBG = (rank: number) => {
        if (rank === 0) return 'bg-yellow-500 text-black';
        if (rank === 1) return 'bg-gray-400 text-black';
        if (rank === 2) return 'bg-yellow-700 text-white';
        return 'bg-white/40 text-slate-800';
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Back
            </button>
            <div className="bg-white/60 backdrop-blur-md p-4 sm:p-8 rounded-2xl shadow-2xl border border-white/30">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-800 text-center mb-6">🏆 Leaderboard 🏆</h1>
                <div className="space-y-3">
                    {leaderboard.map((player, index) => (
                        <div key={index} className={`flex items-center gap-3 sm:gap-4 p-2 sm:p-3 rounded-xl transition-all duration-300 ${player.isCurrentUser ? 'bg-yellow-500/30 ring-2 ring-yellow-400 shadow-lg' : 'bg-white/40'}`}>
                            <div className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-lg sm:text-xl font-black ${getRankBG(index)}`}>
                                {getRankContent(index)}
                            </div>
                            <img src={player.picture} alt={player.name} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-white/30" />
                            <p className="font-bold text-base sm:text-lg text-slate-800 flex-1 truncate">
                                {player.name} {player.isCurrentUser && '(You)'}
                            </p>
                            <div className="bg-yellow-400/20 text-yellow-600 font-bold text-sm sm:text-md px-3 py-1.5 rounded-full">
                                {player.score} pts
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LeaderboardScreen;
