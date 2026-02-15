import React, { useState, useEffect } from 'react';
import { Question, User, SavedQuizState } from '../types';
import LeadGenerationModal from './LeadGenerationModal';

interface QuizScreenProps {
  user: User;
  languageCode: string;
  languageName: string;
  levelName: string;
  questions: Question[];
  currentQuestionIndex: number;
  onAnswer: (answer: string, index: number) => void;
  onNext: () => void;
  userAnswers: (string | null)[];
  score: number;
  streak: number;
  onSaveQuiz: (state: SavedQuizState) => void;
}

const QUESTION_TIME = 20;

const ProgressBar: React.FC<{ current: number, total: number }> = ({ current, total }) => {
    const percentage = total > 0 ? (current / total) * 100 : 0;
    return (
        <div className="w-full bg-white/30 rounded-full h-3 sm:h-4 mb-2 border border-white/30">
            <div 
                className="bg-yellow-400 h-full rounded-full transition-all duration-500 ease-out" 
                style={{ width: `${percentage}%` }}
            />
        </div>
    );
};

const TimerBar: React.FC<{ timeLeft: number; totalTime: number }> = ({ timeLeft, totalTime }) => {
  const percentage = (timeLeft / totalTime) * 100;
  const barColor = percentage > 50 ? 'bg-green-400' : percentage > 25 ? 'bg-yellow-400' : 'bg-red-500';
  return (
      <div className="w-full bg-white/30 rounded-full h-2 my-2">
          <div
              className={`${barColor} h-full rounded-full`}
              style={{ width: `${percentage}%`, transition: 'width 1s linear' }}
          />
      </div>
  );
};

const QuizScreen: React.FC<QuizScreenProps> = ({
  user,
  languageCode,
  languageName,
  levelName,
  questions,
  currentQuestionIndex,
  onAnswer,
  onNext,
  userAnswers,
  score,
  streak,
  onSaveQuiz,
}) => {
  const question = questions[currentQuestionIndex];
  const userAnswer = userAnswers[currentQuestionIndex];
  const isAnswered = userAnswer !== null;
  const isCorrect = isAnswered && userAnswer === question.correctAnswer;
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [leadSubmittedOrSkipped, setLeadSubmittedOrSkipped] = useState(false);

  // Timer logic
  useEffect(() => {
    setTimeLeft(QUESTION_TIME);
  }, [currentQuestionIndex]);

  useEffect(() => {
    if (isAnswered) return;

    if (timeLeft <= 0) {
      onAnswer('', currentQuestionIndex);
      return;
    }

    const timerId = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timerId);
  }, [timeLeft, isAnswered, currentQuestionIndex, onAnswer]);

  // Save progress whenever state changes
  useEffect(() => {
    const stateToSave: SavedQuizState = {
      languageCode,
      levelName,
      questions,
      currentQuestionIndex,
      score,
      userAnswers,
    };
    onSaveQuiz(stateToSave);
  }, [userAnswers, currentQuestionIndex, score, onSaveQuiz, languageCode, levelName, questions]);


  const playSound = (src: string, volume = 0.3) => {
    try {
        const sound = new Audio(src);
        sound.volume = volume;
        sound.play();
    } catch (e) {
        console.error("Failed to play sound", e);
    }
  }

  useEffect(() => {
    if (isAnswered) {
        if(isCorrect) {
            playSound('https://storage.googleapis.com/interactive-canvas-tools/sounds/v1/positive/success.mp3');
        } else {
            playSound('https://storage.googleapis.com/interactive-canvas-tools/sounds/v1/negative/failure.mp3');
        }
    }
  }, [isAnswered, isCorrect]);

  const handleAnswerClick = (option: string) => {
    playSound('https://storage.googleapis.com/interactive-canvas-tools/sounds/v1/ui/switch_on.mp3');
    onAnswer(option, currentQuestionIndex);
  }

  const handleAdvance = () => {
    if (currentQuestionIndex === 4 && !leadSubmittedOrSkipped) {
      setShowLeadModal(true);
    } else {
      onNext();
    }
  };

  const handleModalClose = () => {
    setShowLeadModal(false);
    setLeadSubmittedOrSkipped(true);
    onNext();
  };

  const getButtonClass = (option: string) => {
    if (!isAnswered) {
      return "bg-white/40 hover:bg-white/60 text-slate-800 border-slate-300";
    }
    if (option === question.correctAnswer) {
      return "bg-green-500 text-white border-green-400 animate-bounce-custom";
    }
    if (option === userAnswer) {
      return "bg-red-500 text-white border-red-400 animate-shake";
    }
    return "bg-slate-200/50 text-slate-500 border-slate-300/50";
  };

  useEffect(() => {
    if (isAnswered && timeLeft <= 0) {
        handleAdvance();
    }
  }, [isAnswered, timeLeft]);

  return (
    <>
    {showLeadModal && (
        <LeadGenerationModal 
            user={user}
            languageName={languageName}
            levelName={levelName}
            score={score}
            onClose={handleModalClose}
        />
    )}
    <div className="relative bg-white/60 backdrop-blur-md p-3 sm:p-6 md:p-8 rounded-2xl shadow-2xl border border-white/30">
      {streak > 1 && (
        <div className="absolute top-[-12px] right-2 flex items-center gap-1 bg-orange-500 text-white font-bold px-2 py-0.5 rounded-full animate-fade-in shadow-lg text-sm">
            <span role="img" aria-label="streak flame">🔥</span>
            <span>{streak}</span>
        </div>
      )}
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-base sm:text-xl font-bold text-slate-800">
          Question {currentQuestionIndex + 1}
          <span className="text-slate-600 font-normal"> / {questions.length}</span>
        </h2>
        <div className="px-2 py-1 sm:px-4 sm:py-1.5 bg-yellow-400/20 text-yellow-600 font-bold rounded-full text-sm sm:text-lg">
          Score: {score}
        </div>
      </div>

      <ProgressBar current={currentQuestionIndex + (isAnswered ? 1 : 0)} total={questions.length} />
      <TimerBar timeLeft={timeLeft} totalTime={QUESTION_TIME} />

      <div className="my-4 space-y-4">
        {question.image && (
          <img 
            src={question.image} 
            alt="Quiz question visual" 
            className="w-full h-auto max-h-48 sm:max-h-64 object-cover rounded-xl shadow-lg"
          />
        )}
        {question.text && (
          <p className="text-lg sm:text-xl md:text-2xl font-semibold text-slate-800 text-center py-2">
            {question.text}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerClick(option)}
            disabled={isAnswered}
            className={`w-full text-left p-3 sm:p-4 rounded-xl border-2 font-medium transition-all duration-300 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed text-sm sm:text-base ${getButtonClass(option)}`}
          >
            <span className="font-bold mr-2">{String.fromCharCode(65 + index)}.</span>
            {option}
          </button>
        ))}
      </div>
      
      {isAnswered && (
        <div className="text-center mt-4 p-3 sm:p-4 rounded-lg bg-white/40 animate-fade-in">
            {isCorrect ? (
                <p className="text-base sm:text-lg font-bold text-green-700">✅ Awesome, {user.name.split(' ')[0]}!</p>
            ) : (
                <p className="text-base sm:text-lg font-bold text-red-700">❌ Not quite. The correct answer is <span className="underline">{question.correctAnswer}</span></p>
            )}
             <button
                onClick={handleAdvance}
                className="mt-3 px-6 py-2 bg-orange-400 text-white font-bold rounded-xl text-base sm:text-lg shadow-lg hover:bg-orange-500 transform hover:-translate-y-1 transition-all duration-300"
             >
                {currentQuestionIndex === questions.length - 1 ? 'See Results!' : 'Next Question'}
            </button>
        </div>
      )}
    </div>
    </>
  );
};

export default QuizScreen;