import React, { useState, useMemo } from 'react';
import { Language, Difficulty } from '../types';

interface SetupScreenProps {
  userName: string;
  language: Language;
  onSetupComplete: (level: string) => void;
}

const selectClasses = "w-full px-4 py-3 rounded-xl border-2 border-slate-300 bg-white/40 backdrop-blur-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-pink-400/50 focus:border-pink-500 transition-all";


const SetupScreen: React.FC<SetupScreenProps> = ({ userName, language, onSetupComplete }) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | ''>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [selectedQuizLength, setSelectedQuizLength] = useState<number>(0);

  const availableDifficulties = useMemo(() => {
    const difficulties = language.levels.map(l => l.difficulty);
    return [...new Set(difficulties)];
  }, [language]);

  const availableLevels = useMemo(() => {
      if (!selectedDifficulty) return [];
      return language.levels.filter(l => l.difficulty === selectedDifficulty);
  }, [selectedDifficulty, language]);

  const handleDifficultyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDifficulty(e.target.value as Difficulty);
    setSelectedLevel(''); // Reset level when difficulty changes
    setSelectedQuizLength(0); // Reset quiz length
  };

  const handleLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const levelName = e.target.value;
    setSelectedLevel(levelName);
    const levelData = language.levels.find(l => l.name === levelName);
    if (levelData) {
      setSelectedQuizLength(levelData.quizLength);
    } else {
      setSelectedQuizLength(0);
    }
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (language && selectedLevel) {
      onSetupComplete(selectedLevel);
    }
  };

  return (
    <div className="bg-white/60 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-2xl border border-white/30">
      <h1 className="text-2xl sm:text-3xl font-black text-slate-800 mb-2">
        Ready, <span className="text-pink-500">{userName}</span>?
      </h1>
      <p className="text-md sm:text-lg text-slate-600 mb-8">Let's set up your <span className="font-semibold text-slate-800">{language.name}</span> quiz! 🚀</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="difficulty-select" className="block text-md font-semibold text-slate-700 mb-2">
            Please select a difficulty:
          </label>
          <select
            id="difficulty-select"
            value={selectedDifficulty}
            onChange={handleDifficultyChange}
            className={selectClasses}
          >
            <option value="" disabled>-- Select Difficulty --</option>
            {availableDifficulties.map(diff => (
              <option key={diff} value={diff}>{diff}</option>
            ))}
          </select>
        </div>

        {selectedDifficulty && (
          <div className="animate-fade-in">
            <label htmlFor="level-select" className="block text-md font-semibold text-slate-700 mb-2">
              Please select a level:
            </label>
            <select
              id="level-select"
              value={selectedLevel}
              onChange={handleLevelChange}
              className={selectClasses}
            >
              <option value="" disabled>-- Select Level --</option>
              {availableLevels.map(level => (
                <option key={level.name} value={level.name}>{level.name}</option>
              ))}
            </select>
          </div>
        )}

        {selectedQuizLength > 0 && selectedLevel && (
          <p className="text-center text-slate-600 pt-4 animate-fade-in text-sm sm:text-base">
            Perfect! I’ll prepare <span className="font-bold text-orange-500">{selectedQuizLength}</span> random questions for your <span className="font-bold text-slate-800">{selectedLevel}</span> quiz.
          </p>
        )}

        <button
          type="submit"
          disabled={!selectedLevel}
          className="w-full mt-4 px-8 py-3 sm:py-4 bg-orange-400 text-white font-bold rounded-xl text-lg shadow-lg hover:bg-orange-500 disabled:bg-gray-400 disabled:cursor-not-allowed transform hover:-translate-y-1 transition-all duration-300"
        >
          Start Quiz 🎯
        </button>
      </form>
    </div>
  );
};

export default SetupScreen;
