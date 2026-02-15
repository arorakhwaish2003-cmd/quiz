import React, { useState, useEffect, useRef } from 'react';
import { QUIZ_DATA, ACHIEVEMENTS_LIST } from './constants';
import { Language, Level, Question, User, QuizResult, SavedQuizState, Achievement, Difficulty } from './types';
import WelcomeScreen from './components/WelcomeScreen';
import LanguagesListScreen from './components/LanguagesListScreen';
import LanguageDetailScreen from './components/LanguageDetailScreen';
import SetupScreen from './components/SetupScreen';
import QuizScreen from './components/QuizScreen';
import ResultsScreen from './components/ResultsScreen';
import Header from './components/Header';
import HistoryScreen from './components/HistoryScreen';
import LeaderboardScreen from './components/LeaderboardScreen';
import ProfileScreen from './components/ProfileScreen';
import AchievementToast from './components/AchievementToast';
import AvatarSelectionScreen from './components/AvatarSelectionScreen';

type Screen = 'welcome' | 'languages-list' | 'language-detail' | 'setup' | 'quiz' | 'results' | 'history' | 'leaderboard' | 'profile' | 'avatar-selection';

const App: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [screen, setScreen] = useState<Screen>('welcome');
    const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
    const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
    const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<(string | null)[]>([]);
    const [score, setScore] = useState(0);
    const [quizHistory, setQuizHistory] = useState<QuizResult[]>([]);
    const [savedQuizState, setSavedQuizState] = useState<SavedQuizState | null>(null);
    const [isMuted, setIsMuted] = useState(true);
    const [streak, setStreak] = useState(0);
    const [longestStreak, setLongestStreak] = useState(0);
    const [achievementToast, setAchievementToast] = useState<Achievement | null>(null);
    const audioRef = useRef<HTMLAudioElement>(null);

    // Load user, history, and saved quiz from localStorage
    useEffect(() => {
        if (user) {
            try {
                // Load history
                const storedHistory = localStorage.getItem(`quiz_history_${user.email}`);
                setQuizHistory(storedHistory ? JSON.parse(storedHistory) : []);
                
                // Load saved quiz
                const storedQuiz = localStorage.getItem(`saved_quiz_${user.email}`);
                setSavedQuizState(storedQuiz ? JSON.parse(storedQuiz) : null);

            } catch (error) {
                console.error("Failed to load data from localStorage:", error);
                setQuizHistory([]);
                setSavedQuizState(null);
            }
        }
    }, [user]);

    // Save history to localStorage
    useEffect(() => {
        if (user) {
            try {
                localStorage.setItem(`quiz_history_${user.email}`, JSON.stringify(quizHistory));
            } catch (error) {
                console.error("Failed to save quiz history:", error);
            }
        }
    }, [quizHistory, user]);

    // Audio Controller
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = 0.1;
            if (isMuted) {
                audioRef.current.pause();
            } else {
                audioRef.current.play().catch(e => console.warn("Audio playback failed.", e));
            }
        }
    }, [isMuted, user]);

    const toggleMute = () => setIsMuted(prev => !prev);

    const handleLoginSuccess = (loggedInUser: User) => {
        const storedUserJSON = localStorage.getItem(`user_${loggedInUser.email}`);
        let userToSet: User = loggedInUser;
        if (storedUserJSON) {
            const storedUser = JSON.parse(storedUserJSON);
            userToSet = { ...storedUser, ...loggedInUser, unlockedAchievements: storedUser.unlockedAchievements || [], longestStreakEver: storedUser.longestStreakEver || 0 };
        } else {
             userToSet = { ...loggedInUser, unlockedAchievements: [], longestStreakEver: 0 };
        }

        setUser(userToSet);

        if (!userToSet.hasSelectedAvatar) {
            setScreen('avatar-selection');
        } else {
            setScreen('languages-list');
        }
        setIsMuted(false);
    };

    const handleAvatarSelected = (avatarUrl: string) => {
        if (user) {
            const updatedUser = { ...user, picture: avatarUrl, hasSelectedAvatar: true };
            setUser(updatedUser);
            try {
                localStorage.setItem(`user_${updatedUser.email}`, JSON.stringify(updatedUser));
            } catch (error) {
                console.error("Failed to save user data with avatar:", error);
            }
            setScreen('languages-list');
        }
    };

    const handleLogout = () => {
        if(user) localStorage.removeItem(`saved_quiz_${user.email}`);
        setUser(null);
        setScreen('welcome');
        setIsMuted(true);
        setSelectedLanguage(null);
        setSelectedLevel(null);
        setQuizQuestions([]);
        setCurrentQuestionIndex(0);
        setUserAnswers([]);
        setScore(0);
        setQuizHistory([]);
        setSavedQuizState(null);
    };

    const handleUpdateUser = (updatedUser: User) => {
        setUser(updatedUser);
        try {
            localStorage.setItem(`user_${updatedUser.email}`, JSON.stringify(updatedUser));
        } catch (error) {
            console.error("Failed to save user data:", error);
        }
        setScreen('languages-list');
    };

    const handleSaveQuiz = (state: SavedQuizState) => {
        if(user) {
            localStorage.setItem(`saved_quiz_${user.email}`, JSON.stringify(state));
            setSavedQuizState(state);
        }
    };
    
    const handleClearQuiz = () => {
        if(user) {
            localStorage.removeItem(`saved_quiz_${user.email}`);
            setSavedQuizState(null);
        }
    };
    
    const handleResumeQuiz = () => {
        if (savedQuizState) {
            const language = QUIZ_DATA.find(lang => lang.code === savedQuizState.languageCode);
            const level = language?.levels.find(l => l.name === savedQuizState.levelName);
            if(language && level) {
                setSelectedLanguage(language);
                setSelectedLevel(level);
                setQuizQuestions(savedQuizState.questions);
                setCurrentQuestionIndex(savedQuizState.currentQuestionIndex);
                setUserAnswers(savedQuizState.userAnswers);
                setScore(savedQuizState.score);
                setScreen('quiz');
            } else {
                handleClearQuiz(); // Clear invalid saved state
            }
        }
    };

    const handleSelectLanguage = (language: Language) => {
        setSelectedLanguage(language);
        setScreen('language-detail');
    };
    
    const handleStartQuizSetup = () => {
        if (selectedLanguage) setScreen('setup');
    };
    
    const handleSetupComplete = (levelName: string) => {
        const level = selectedLanguage?.levels.find(l => l.name === levelName);
        if (level) {
            handleClearQuiz();
            setSelectedLevel(level);
            const shuffled = [...level.questions].sort(() => 0.5 - Math.random());
            const questions = shuffled.slice(0, level.quizLength);
            setQuizQuestions(questions);
            setCurrentQuestionIndex(0);
            setScore(0);
            setUserAnswers(Array(questions.length).fill(null));
            setStreak(0);
            setLongestStreak(0);
            setScreen('quiz');
        }
    };

    const handleAnswer = (answer: string, index: number) => {
        const newAnswers = [...userAnswers];
        newAnswers[index] = answer;
        setUserAnswers(newAnswers);

        const isCorrect = answer === quizQuestions[index].correctAnswer;
        if (isCorrect) {
            setScore(prev => prev + 1);
            const newStreak = streak + 1;
            setStreak(newStreak);
            if (newStreak > longestStreak) {
                setLongestStreak(newStreak);
            }
        } else {
            setStreak(0);
        }
    };

    const showToast = (achievement: Achievement) => {
        setAchievementToast(achievement);
        setTimeout(() => {
            setAchievementToast(null);
        }, 4000);
    };

    const checkAndUnlockAchievements = (params: { score: number, totalQuestions: number, levelDifficulty: Difficulty, longestStreak: number, history: QuizResult[] }) => {
        if (!user) return;

        const { score, totalQuestions, levelDifficulty, longestStreak, history } = params;
        const percentage = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;
        
        let newAchievements: string[] = [];
        let updatedUser = { ...user };

        const unlock = (id: string) => {
            if (!user.unlockedAchievements.includes(id)) {
                newAchievements.push(id);
            }
        };

        // 1. First Quiz
        if (history.length > 0) unlock('FIRST_QUIZ');

        // 2. Perfect Score
        if (percentage === 100) {
            if (levelDifficulty === Difficulty.BEGINNER) unlock('PERFECT_BEGINNER');
            if (levelDifficulty === Difficulty.INTERMEDIATE) unlock('PERFECT_INTERMEDIATE');
            if (levelDifficulty === Difficulty.ADVANCED) unlock('PERFECT_ADVANCED');
        }

        // 3. Streaks
        if (longestStreak >= 5) unlock('STREAK_5');
        if (longestStreak >= 10) unlock('STREAK_10');
        
        // 4. Polyglot
        const uniqueLanguages = new Set(history.map(h => h.languageName));
        if (uniqueLanguages.size >= 3) unlock('POLYGLOT_3');

        // 5. Dedication
        if (history.length >= 10) unlock('DEDICATION');

        // 6. Update Longest Ever Streak
        if (longestStreak > (user.longestStreakEver || 0)) {
            updatedUser.longestStreakEver = longestStreak;
        }

        if (newAchievements.length > 0) {
            updatedUser.unlockedAchievements = [...user.unlockedAchievements, ...newAchievements];
        }

        // Save user if anything changed
        if (newAchievements.length > 0 || updatedUser.longestStreakEver !== user.longestStreakEver) {
            setUser(updatedUser);
            try {
                localStorage.setItem(`user_${updatedUser.email}`, JSON.stringify(updatedUser));
            } catch (error) {
                console.error("Failed to save user data with new achievements/streak:", error);
            }
        }

        if (newAchievements.length > 0) {
            // Show toasts for each new achievement, one after another
            newAchievements.forEach((id, index) => {
                setTimeout(() => {
                    const achievement = ACHIEVEMENTS_LIST.find(a => a.id === id);
                    if (achievement) showToast(achievement);
                }, index * 4500); // Stagger toasts
            });
        }
    };


    const handleNextQuestion = () => {
        if (currentQuestionIndex < quizQuestions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            const finalScore = userAnswers.reduce((currentScore, answer, index) => {
                return answer === quizQuestions[index].correctAnswer ? currentScore + 1 : currentScore;
            }, 0);

            if (selectedLanguage && selectedLevel) {
                const newResult: QuizResult = {
                    languageName: selectedLanguage.name,
                    levelName: selectedLevel.name,
                    difficulty: selectedLevel.difficulty,
                    score: finalScore,
                    totalQuestions: quizQuestions.length,
                    date: new Date().toISOString(),
                };
                const updatedHistory = [...quizHistory, newResult];
                setQuizHistory(updatedHistory);

                checkAndUnlockAchievements({
                    score: finalScore,
                    totalQuestions: quizQuestions.length,
                    levelDifficulty: selectedLevel.difficulty,
                    longestStreak,
                    history: updatedHistory,
                });
            }
            handleClearQuiz();
            setScreen('results');
        }
    };

    const handleRestart = () => {
        handleClearQuiz();
        setScreen('languages-list');
        setSelectedLanguage(null);
        setSelectedLevel(null);
        setQuizQuestions([]);
        setCurrentQuestionIndex(0);
        setUserAnswers([]);
        setScore(0);
        setStreak(0);
        setLongestStreak(0);
    };

    const navigate = (targetScreen: Screen) => setScreen(targetScreen);
    
    const finalScore = userAnswers.reduce((currentScore, answer, index) => {
        if (index < quizQuestions.length && answer === quizQuestions[index].correctAnswer) {
            return currentScore + 1;
        }
        return currentScore;
    }, 0);

    const renderScreen = () => {
        if (!user || screen === 'welcome') {
            return <WelcomeScreen onLoginSuccess={handleLoginSuccess} />;
        }
        
        switch (screen) {
            case 'avatar-selection':
                return <AvatarSelectionScreen onAvatarSelect={handleAvatarSelected} />;
            case 'languages-list':
                return <LanguagesListScreen languages={QUIZ_DATA} onSelectLanguage={handleSelectLanguage} onResumeQuiz={handleResumeQuiz} savedQuizState={savedQuizState} />;
            case 'language-detail':
                return selectedLanguage ? <LanguageDetailScreen language={selectedLanguage} onBack={() => navigate('languages-list')} onStartQuiz={handleStartQuizSetup} /> : null;
            case 'setup':
                 return selectedLanguage ? <SetupScreen userName={user.name.split(' ')[0]} language={selectedLanguage} onSetupComplete={handleSetupComplete} /> : null;
            case 'quiz':
                if (quizQuestions.length > 0) {
                    return (
                        <QuizScreen 
                            user={user}
                            languageCode={selectedLanguage!.code}
                            languageName={selectedLanguage!.name}
                            levelName={selectedLevel!.name}
                            questions={quizQuestions}
                            currentQuestionIndex={currentQuestionIndex}
                            onAnswer={handleAnswer}
                            onNext={handleNextQuestion}
                            userAnswers={userAnswers}
                            score={score}
                            streak={streak}
                            onSaveQuiz={handleSaveQuiz}
                        />
                    );
                }
                return null;
            case 'results':
                if (selectedLanguage && selectedLevel) {
                    return (
                        <ResultsScreen 
                            score={finalScore}
                            totalQuestions={quizQuestions.length}
                            userName={user.name.split(' ')[0]}
                            language={selectedLanguage.name}
                            level={selectedLevel.name}
                            onRestart={handleRestart}
                            longestStreak={longestStreak}
                        />
                    );
                }
                return null;
            case 'history':
                return <HistoryScreen history={quizHistory} onBack={() => navigate('languages-list')} />;
            case 'leaderboard':
                return <LeaderboardScreen history={quizHistory} user={user} onBack={() => navigate('languages-list')} />;
            case 'profile':
                return <ProfileScreen user={user} quizHistory={quizHistory} onUpdateUser={handleUpdateUser} onBack={() => navigate('languages-list')} />;
            default:
                return <WelcomeScreen onLoginSuccess={handleLoginSuccess} />;
        }
    };

    return (
        <div className="text-slate-800 min-h-screen font-sans">
            <audio ref={audioRef} src="https://storage.googleapis.com/pedagogical-bucket/lofi-vibes.mp3" loop />
            <div className="container mx-auto p-2 sm:p-4 md:p-6 max-w-4xl">
            {user && screen !== 'welcome' && screen !== 'avatar-selection' && (
              <Header 
                user={user} 
                onHistoryClick={() => navigate('history')}
                onLeaderboardClick={() => navigate('leaderboard')}
                onProfileClick={() => navigate('profile')}
                onHomeClick={handleRestart} 
                onLogout={handleLogout}
                isMuted={isMuted}
                onToggleMute={toggleMute}
              />
            )}
            <main className="mt-4 sm:mt-8">
              {renderScreen()}
            </main>
          </div>
          {achievementToast && <AchievementToast achievement={achievementToast} />}
        </div>
    );
};

export default App;