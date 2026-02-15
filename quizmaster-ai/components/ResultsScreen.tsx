import React, { useEffect } from 'react';

interface ResultsScreenProps {
  score: number;
  totalQuestions: number;
  userName: string;
  language: string;
  level: string;
  onRestart: () => void;
  longestStreak: number;
}

const Confetti: React.FC = () => {
    return (
        <div className="absolute inset-0 pointer-events-none z-0">
            {Array.from({ length: 50 }).map((_, i) => {
                const style = {
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 5}s`,
                    animationDuration: `${2 + Math.random() * 3}s`,
                    backgroundColor: ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff5722'][Math.floor(Math.random()*16)]
                };
                return <div key={i} className="confetti" style={style}></div>;
            })}
        </div>
    );
};

const ResultsScreen: React.FC<ResultsScreenProps> = ({
  score,
  totalQuestions,
  userName,
  language,
  level,
  onRestart,
  longestStreak,
}) => {
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  useEffect(() => {
    // A sound to celebrate quiz completion
    const completionSound = new Audio('https://storage.googleapis.com/interactive-canvas-tools/sounds/v1/alarms/digital_watch_alarm_long.mp3');
    completionSound.volume = 0.4;
    completionSound.play().catch(error => {
      console.warn("Audio playback failed.", error);
    });
  }, []);

  const getFeedback = () => {
    if (percentage === 100) return "Perfect score! You're a true master! 🏆";
    if (percentage >= 80) return "Excellent work! You really know your stuff. ✨";
    if (percentage >= 50) return "Good job! A little more practice and you'll be an expert. 👍";
    return "Nice try! Keep practicing and you'll improve. 🚀";
  };
  
  return (
    <div className="relative text-center bg-white/60 backdrop-blur-md p-4 sm:p-6 md:p-8 rounded-2xl shadow-2xl border border-white/30 overflow-hidden">
      <Confetti />
      <div className="relative z-10">
        <h1 className="text-xl sm:text-3xl font-black text-slate-800 mb-2">
          🎉 Well done, <span className="text-pink-500">{userName}</span>!
        </h1>
        <p className="text-base sm:text-lg text-slate-600 mb-4">
          You completed the {level} {language} quiz.
        </p>
        
        <div className="my-6">
          <p className="text-base sm:text-xl text-slate-700">Your Final Score:</p>
          <p className="text-4xl sm:text-6xl font-black text-orange-500 my-1">
            {score} <span className="text-xl sm:text-3xl text-slate-600">/ {totalQuestions}</span>
          </p>
          <p className="text-lg sm:text-2xl font-semibold text-slate-600">({percentage}%)</p>
          {longestStreak > 2 && (
            <p className="text-base sm:text-xl text-orange-500 font-semibold mt-3 animate-fade-in">
                🔥 Longest Streak: {longestStreak}
            </p>
          )}
        </div>

        <p className="text-base sm:text-xl italic text-slate-700 mb-6">{getFeedback()}</p>

        <button
          onClick={onRestart}
          className="w-full sm:w-auto px-6 py-3 bg-orange-400 text-white font-bold rounded-xl text-base sm:text-lg shadow-lg hover:bg-orange-500 transform hover:-translate-y-1 transition-all duration-300"
        >
          Play Another Quiz
        </button>
      </div>
    </div>
  );
};

export default ResultsScreen;
