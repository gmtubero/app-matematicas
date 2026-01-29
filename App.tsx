import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, RefreshCw, BrainCircuit, Wand2, Star, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

import { Difficulty, Operation, MathProblem, GameState, MascotState } from './types';
import { generateProblem } from './services/mathService';
import { explainMathProblem } from './services/geminiService';
import { CreativeStudio } from './components/CreativeStudio';
import { Mascot } from './components/Mascot';

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [selectedOp, setSelectedOp] = useState<Operation>(Operation.ADD);
  
  const [problem, setProblem] = useState<MathProblem | null>(null);
  const [userAnswer, setUserAnswer] = useState<string>('');
  
  // Persistent State (Medals)
  const [medals, setMedals] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('mathQuestMedals');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  // Session State
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const [attempts, setAttempts] = useState(0);
  const [explanation, setExplanation] = useState<string | null>(null);
  
  const [mascotState, setMascotState] = useState<MascotState>('idle');
  const [showMedalPopup, setShowMedalPopup] = useState(false);

  // Save medals whenever they change
  useEffect(() => {
    localStorage.setItem('mathQuestMedals', medals.toString());
  }, [medals]);

  // Initialize game
  const startGame = () => {
    setScore(0);
    setStreak(0);
    setGameState(GameState.PLAYING);
    nextProblem();
  };

  const nextProblem = () => {
    const newProblem = generateProblem(difficulty, selectedOp);
    setProblem(newProblem);
    setUserAnswer('');
    setAttempts(0);
    setExplanation(null);
    setMascotState('idle');
  };

  const handleInput = (val: string) => {
    if (userAnswer.length < 4) {
      setUserAnswer(prev => prev + val);
    }
  };

  const handleBackspace = () => {
    setUserAnswer(prev => prev.slice(0, -1));
  };

  const checkAnswer = async () => {
    if (!problem) return;
    
    const numAns = parseInt(userAnswer);
    
    if (numAns === problem.answer) {
      // Correct
      setMascotState('happy');
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });

      const newStreak = streak + 1;
      let earnedMedal = false;
      
      if (newStreak % 5 === 0) {
        setMedals(prev => prev + 1);
        earnedMedal = true;
        // Big Celebration
        confetti({
          particleCount: 200,
          spread: 100,
          origin: { y: 0.6 },
          colors: ['#FFD700', '#F4C430', '#E1AD01']
        });
        setShowMedalPopup(true);
      }

      setScore(prev => prev + 10);
      setStreak(newStreak);

      // Delay for animation
      setTimeout(() => {
        if (!earnedMedal) {
            nextProblem();
        }
      }, 1500);

    } else {
      // Incorrect
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setStreak(0); // Reset streak on error
      setUserAnswer(''); // Clear input for retry

      if (newAttempts === 1) {
          setMascotState('sad');
          setTimeout(() => setMascotState('idle'), 1000);
      }

      if (newAttempts >= 2) {
        setMascotState('thinking');
        const explanationText = await explainMathProblem(problem.num1, problem.num2, problem.operation);
        setExplanation(explanationText);
        setMascotState('speaking');
      }
    }
  };

  const closeMedalPopup = () => {
      setShowMedalPopup(false);
      nextProblem();
  };

  // Render Logic Components
  const Numpad = () => (
    <div className="grid grid-cols-3 gap-2 w-full max-w-sm mx-auto px-4 pb-2">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
        <button
          key={num}
          onClick={() => handleInput(num.toString())}
          className="h-12 md:h-16 rounded-xl bg-white shadow-[0_2px_0_0_rgba(0,0,0,0.1)] border-2 border-transparent hover:border-blue-200 text-xl font-black text-gray-700 active:translate-y-1 active:shadow-none transition-all"
        >
          {num}
        </button>
      ))}
      <button onClick={handleBackspace} className="h-12 md:h-16 rounded-xl bg-red-100 shadow-[0_2px_0_0_rgba(239,68,68,0.2)] text-red-500 font-bold flex items-center justify-center active:translate-y-1 active:shadow-none transition-all">
        ⌫
      </button>
      <button onClick={() => handleInput('0')} className="h-12 md:h-16 rounded-xl bg-white shadow-[0_2px_0_0_rgba(0,0,0,0.1)] text-xl font-black text-gray-700 active:translate-y-1 active:shadow-none transition-all">
        0
      </button>
      <button 
        onClick={checkAnswer} 
        disabled={!userAnswer}
        className="h-12 md:h-16 rounded-xl bg-gradient-to-b from-green-400 to-green-500 shadow-[0_2px_0_0_rgba(21,128,61,0.3)] text-white font-black text-lg flex items-center justify-center active:translate-y-1 active:shadow-none transition-all disabled:opacity-50 disabled:active:translate-y-0 disabled:active:shadow-[0_2px_0_0_rgba(21,128,61,0.3)]"
      >
        OK
      </button>
    </div>
  );

  if (gameState === GameState.CREATIVE) {
    return (
      <div className="h-[100dvh] bg-gradient-to-br from-indigo-100 to-purple-200 p-4 overflow-y-auto">
        <div className="max-w-6xl mx-auto h-full">
          <CreativeStudio onBack={() => setGameState(GameState.MENU)} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] bg-[#c8eaf4] text-gray-800 font-sans select-none relative overflow-hidden flex flex-col">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full mix-blend-overlay opacity-50 blur-2xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-yellow-200 rounded-full mix-blend-overlay opacity-40 blur-3xl animate-blob"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white rounded-full mix-blend-overlay opacity-20 blur-3xl"></div>
      </div>

      <div className="max-w-md mx-auto h-full flex flex-col relative z-10 w-full">
        
        {/* Header - Compact */}
        <header className="flex justify-between items-center px-4 py-2 shrink-0">
          <div className="flex items-center gap-2 bg-white/60 backdrop-blur-sm px-3 py-1.5 rounded-2xl border border-white/50 shadow-sm">
            <div className="bg-blue-500 p-1.5 rounded-xl">
                <BrainCircuit className="text-white w-4 h-4" />
            </div>
            <h1 className="text-base font-black text-blue-900 tracking-tight">MathQuest</h1>
          </div>
          <div className="flex gap-2">
             <motion.div 
                key={medals}
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.2, 1] }}
                className="bg-yellow-400 px-3 py-1 rounded-xl shadow-sm flex items-center gap-2 border-b-2 border-yellow-500"
             >
                <Award className="w-4 h-4 text-yellow-900" />
                <span className="font-black text-sm text-yellow-900">{medals}</span>
             </motion.div>
          </div>
        </header>

        {gameState === GameState.MENU ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col justify-evenly px-6 pb-4"
          >
            <div className="text-center">
                <div className="scale-75 origin-center -mb-4">
                  <Mascot state="happy" />
                </div>
                <h2 className="text-3xl font-black text-blue-600 drop-shadow-sm mt-2">¡A Jugar!</h2>
                <p className="text-blue-500 font-medium text-sm">¡Conviértete en un genio!</p>
            </div>

            {/* Difficulty Select */}
            <div className="bg-white/60 backdrop-blur-md p-2 rounded-2xl shadow-lg border border-white/50">
                <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Nivel</p>
                <div className="grid grid-cols-3 gap-2">
                    {Object.values(Difficulty).map((d) => (
                        <button
                            key={d}
                            onClick={() => setDifficulty(d)}
                            className={`py-2 rounded-xl text-xs font-bold transition-all border-b-2 active:translate-y-0.5 active:border-b-0 ${
                                difficulty === d 
                                ? 'bg-blue-500 text-white border-blue-700' 
                                : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            {d}
                        </button>
                    ))}
                </div>
            </div>

            {/* Operator Select */}
            <div className="grid grid-cols-4 gap-2">
                {Object.values(Operation).map((op) => (
                    <button
                        key={op}
                        onClick={() => setSelectedOp(op)}
                        className={`aspect-square rounded-2xl text-2xl font-black flex items-center justify-center shadow-md border-b-4 active:translate-y-1 active:border-b-0 transition-all ${
                            selectedOp === op
                            ? 'bg-purple-500 text-white border-purple-700'
                            : 'bg-white text-gray-400 border-gray-200 hover:text-purple-400'
                        }`}
                    >
                        {op}
                    </button>
                ))}
            </div>

            <div className="space-y-2">
                <button 
                    onClick={startGame}
                    className="w-full bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-300 hover:to-orange-300 text-white font-black text-lg py-3 rounded-2xl shadow-lg border-b-4 border-orange-500 active:translate-y-1 active:border-b-0 transition-all flex items-center justify-center gap-2"
                >
                    COMENZAR <ArrowRight className="w-5 h-5" />
                </button>

                <button
                onClick={() => setGameState(GameState.CREATIVE)}
                className="w-full bg-white/80 text-purple-600 font-bold py-2 rounded-xl shadow-sm border border-purple-100 flex items-center justify-center gap-2 hover:bg-white transition-all text-sm"
                >
                    <Wand2 className="w-4 h-4" />
                    Crear Mascota 3D
                </button>
            </div>

          </motion.div>
        ) : (
          <motion.div 
            className="flex-1 flex flex-col min-h-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Game Area - Uses flex-1 to take available space */}
            <div className="flex-1 flex flex-col items-center justify-center relative px-4 min-h-0">
                
                {/* Score & Streak Indicators */}
                <div className="absolute top-2 w-full flex justify-between px-2 z-30">
                    <div className="bg-white/50 backdrop-blur-sm px-2 py-0.5 rounded-full text-xs font-bold text-blue-600">
                        Racha: {streak} 🔥
                    </div>
                    <div className="bg-white/50 backdrop-blur-sm px-2 py-0.5 rounded-full text-xs font-bold text-blue-600">
                        Puntos: {score}
                    </div>
                </div>

                <div className="w-full flex flex-col items-center relative justify-center h-full">
                    
                    {/* Explanation Speech Bubble */}
                    <AnimatePresence>
                        {explanation && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className="absolute top-0 left-2 right-2 bg-white rounded-xl p-3 shadow-xl border-b-4 border-gray-200 z-50"
                            >
                                <p className="text-gray-700 text-xs font-medium leading-relaxed">{explanation}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Mascot - Scaled down */}
                    <div className="z-10 scale-[0.6] origin-bottom -mb-8">
                        <Mascot state={mascotState} />
                    </div>

                    {/* Math Card - Horizontal Layout */}
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={problem?.id}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            className="bg-white w-full max-w-md rounded-[1.5rem] shadow-[0_10px_30px_rgba(8,_112,_184,_0.15)] flex flex-row items-center justify-center gap-2 sm:gap-4 border-4 border-white/50 backdrop-blur-sm z-20 py-6 px-4 sm:px-6"
                        >
                            {/* Num 1 */}
                            <span className="text-5xl md:text-6xl font-black text-slate-800 tracking-tighter">{problem?.num1}</span>

                            {/* Operator */}
                            <span className="text-3xl text-white bg-blue-400 w-10 h-10 flex items-center justify-center rounded-lg shadow-md">{problem?.operation}</span>

                            {/* Num 2 */}
                            <span className="text-5xl md:text-6xl font-black text-slate-800 tracking-tighter">{problem?.num2}</span>

                            {/* Equals */}
                            <span className="text-4xl font-black text-gray-300">=</span>

                            {/* Answer Box */}
                            <div className="w-24 h-16 bg-blue-50 rounded-xl flex items-center justify-center border-4 border-blue-100 shadow-inner">
                                <span className="text-3xl font-black text-blue-600">
                                    {userAnswer || "?"}
                                </span>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

            </div>

            {/* Numpad Container */}
            <div className="shrink-0 pb-2 pt-2 bg-white/30 backdrop-blur-lg rounded-t-[2rem] shadow-[0_-5px_20px_rgba(0,0,0,0.05)] border-t border-white/40">
                <Numpad />
                
                <button 
                    onClick={() => setGameState(GameState.MENU)}
                    className="w-full text-center mt-1 text-blue-900/50 text-xs font-bold hover:text-blue-900 transition-colors"
                >
                    Volver al Menú
                </button>
            </div>
          </motion.div>
        )}

        {/* Medal Popup */}
        <AnimatePresence>
            {showMedalPopup && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                >
                    <motion.div 
                        initial={{ scale: 0.5, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="bg-white rounded-[3rem] p-8 max-w-sm w-full text-center shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-yellow-100 opacity-20 bg-[radial-gradient(#fbbf24_1px,transparent_1px)] [background-size:16px_16px]"></div>
                        
                        <div className="relative z-10">
                            <Star className="w-20 h-20 text-yellow-400 mx-auto mb-4 drop-shadow-md fill-current" />
                            <h3 className="text-2xl font-black text-slate-800 mb-2">¡NUEVA MEDALLA!</h3>
                            <p className="text-gray-500 mb-6 font-medium text-sm">¡Has logrado 5 respuestas correctas seguidas!</p>
                            
                            <button 
                                onClick={closeMedalPopup}
                                className="bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-black px-6 py-3 rounded-2xl shadow-lg border-b-4 border-yellow-500 active:translate-y-1 active:border-b-0 transition-all w-full"
                            >
                                ¡GENIAL!
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;