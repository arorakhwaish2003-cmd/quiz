import React, { useState, useEffect, useMemo } from 'react';
import { User, QuizResult, Difficulty } from '../types';
import { ACHIEVEMENTS_LIST, AVATAR_LIST } from '../constants';

interface ProfileScreenProps {
    user: User;
    quizHistory: QuizResult[];
    onUpdateUser: (user: User) => void;
    onBack: () => void;
}

const inputClasses = "w-full px-4 py-3 rounded-xl border-2 border-slate-300 bg-white/40 backdrop-blur-sm text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-4 focus:ring-pink-400/50 focus:border-pink-500 transition-all";

const StatCard: React.FC<{ icon: string; label: string; value: string | number }> = ({ icon, label, value }) => (
  <div className="bg-white/40 p-4 rounded-xl text-center shadow">
    <div className="text-3xl mb-1">{icon}</div>
    <div className="text-2xl font-black text-slate-800">{value}</div>
    <div className="text-sm text-slate-600">{label}</div>
  </div>
);

const DifficultyStat: React.FC<{ level: string; correct: number; total: number }> = ({ level, correct, total }) => {
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
  const barColor = percentage > 80 ? 'bg-green-500' : percentage > 50 ? 'bg-yellow-400' : 'bg-red-500';
  
  return (
    <div>
      <div className="flex justify-between items-end mb-1">
        <span className="font-semibold text-slate-700">{level}</span>
        <span className="text-sm font-bold text-slate-600">{total > 0 ? `${percentage}%` : 'N/A'}</span>
      </div>
      <div className="w-full bg-white/30 rounded-full h-2.5 border border-white/30">
        <div className={barColor} style={{ width: `${percentage}%`, transition: 'width 0.5s ease-in-out' }}></div>
      </div>
    </div>
  );
};


const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, quizHistory, onUpdateUser, onBack }) => {
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [picture, setPicture] = useState(user.picture);

    // Update form if user prop changes (e.g., from an external update)
    useEffect(() => {
        setName(user.name);
        setEmail(user.email);
        setPicture(user.picture);
    }, [user]);

    const stats = useMemo(() => {
        if (quizHistory.length === 0) {
            return {
                totalQuizzes: 0,
                averageScore: 0,
                highestScore: 0,
                favoriteLanguage: 'N/A',
                difficultyStats: {
                    [Difficulty.BEGINNER]: { correct: 0, total: 0 },
                    [Difficulty.INTERMEDIATE]: { correct: 0, total: 0 },
                    [Difficulty.ADVANCED]: { correct: 0, total: 0 },
                }
            };
        }

        const totalPercentage = quizHistory.reduce((acc, result) => {
            const percentage = result.totalQuestions > 0 ? (result.score / result.totalQuestions) * 100 : 0;
            return acc + percentage;
        }, 0);

        const langCounts = quizHistory.reduce((acc, result) => {
            acc[result.languageName] = (acc[result.languageName] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const difficultyStats = {
            [Difficulty.BEGINNER]: { correct: 0, total: 0 },
            [Difficulty.INTERMEDIATE]: { correct: 0, total: 0 },
            [Difficulty.ADVANCED]: { correct: 0, total: 0 },
        };

        quizHistory.forEach(result => {
            if (difficultyStats[result.difficulty]) {
                difficultyStats[result.difficulty].correct += result.score;
                difficultyStats[result.difficulty].total += result.totalQuestions;
            }
        });

        return {
            totalQuizzes: quizHistory.length,
            averageScore: Math.round(totalPercentage / quizHistory.length),
            highestScore: Math.round(Math.max(...quizHistory.map(r => r.totalQuestions > 0 ? (r.score / r.totalQuestions) * 100 : 0))),
            favoriteLanguage: Object.keys(langCounts).reduce((a, b) => langCounts[a] > langCounts[b] ? a : b),
            difficultyStats,
        };
    }, [quizHistory]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdateUser({ ...user, name, email, picture });
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Back
            </button>
            <div className="bg-white/60 backdrop-blur-md p-4 sm:p-6 md:p-8 rounded-2xl shadow-2xl border border-white/30">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-6 text-center">Your Profile</h1>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex flex-col items-center gap-4">
                        <img src={picture} alt="Profile" className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-yellow-400 object-cover" 
                            onError={(e) => { e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=128` }}
                        />
                    </div>

                    <div>
                        <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
                        <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className={inputClasses} required />
                    </div>
                     <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
                        <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClasses} required />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Choose Your Avatar</label>
                        <div className="grid grid-cols-6 gap-2 sm:gap-4 p-2 bg-white/30 rounded-xl">
                            {AVATAR_LIST.map(avatarUrl => (
                                <button
                                    type="button"
                                    key={avatarUrl}
                                    onClick={() => setPicture(avatarUrl)}
                                    className={`rounded-full p-1 transition-all duration-200 ${picture === avatarUrl ? 'ring-4 ring-yellow-400' : 'ring-2 ring-transparent hover:ring-yellow-500'}`}
                                >
                                    <img src={avatarUrl} alt="Avatar option" className="w-full h-full rounded-full" />
                                </button>
                            ))}
                        </div>
                    </div>
                    <button type="submit" className="w-full mt-2 px-8 py-3 bg-orange-400 text-white font-bold rounded-xl text-lg shadow-lg hover:bg-orange-500 transform hover:-translate-y-1 transition-all duration-300">
                        Save Changes
                    </button>
                </form>

                 <div className="mt-8 pt-6 border-t border-white/20">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800 text-center mb-6">Your Stats</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                        <StatCard icon="📝" label="Total Quizzes" value={stats.totalQuizzes} />
                        <StatCard icon="📊" label="Average Score" value={`${stats.averageScore}%`} />
                        <StatCard icon="🥇" label="Highest Score" value={`${stats.highestScore}%`} />
                        <StatCard icon="🔥" label="Longest Streak" value={user.longestStreakEver || 0} />
                        <StatCard icon="❤️" label="Favorite Language" value={stats.favoriteLanguage} />
                    </div>
                     <div className="mt-6 space-y-4">
                        <h3 className="font-bold text-slate-800 text-center">Performance by Difficulty</h3>
                        <DifficultyStat level="Beginner" correct={stats.difficultyStats.Beginner.correct} total={stats.difficultyStats.Beginner.total} />
                        <DifficultyStat level="Intermediate" correct={stats.difficultyStats.Intermediate.correct} total={stats.difficultyStats.Intermediate.total} />
                        <DifficultyStat level="Advanced" correct={stats.difficultyStats.Advanced.correct} total={stats.difficultyStats.Advanced.total} />
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/20">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800 text-center mb-6">Achievements</h2>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                        {ACHIEVEMENTS_LIST.map(achievement => {
                            const isUnlocked = user.unlockedAchievements.includes(achievement.id);
                            return (
                                <div key={achievement.id} className="achievement-badge flex flex-col items-center justify-center text-center">
                                    <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-3xl sm:text-4xl transition-all duration-300 ${
                                        isUnlocked 
                                        ? 'bg-yellow-400 text-black shadow-lg scale-105' 
                                        : 'bg-black/30 filter grayscale opacity-60'
                                    }`}>
                                        {achievement.icon}
                                    </div>
                                    <p className={`mt-2 text-xs sm:text-sm font-semibold ${isUnlocked ? 'text-slate-800' : 'text-slate-500'}`}>
                                        {achievement.name}
                                    </p>
                                    <div className="tooltip">
                                      <p className="font-bold">{achievement.name}</p>
                                      <p className="text-xs mt-1">{achievement.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ProfileScreen;