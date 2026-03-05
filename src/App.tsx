import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  RefreshCcw, 
  Ghost, 
  Skull, 
  Globe, 
  Rocket, 
  Brain,
  ChevronRight,
  MessageCircle,
  Zap
} from 'lucide-react';
import { generateQuestion, generateReaction, Question, Reaction } from './services/gemini';

const GENRES = [
  { id: 'general', label: 'General', icon: <Globe className="w-4 h-4" />, color: 'bg-blue-400', accent: 'text-blue-600' },
  { id: 'humor', label: 'Funny', icon: <Sparkles className="w-4 h-4" />, color: 'bg-yellow-400', accent: 'text-yellow-600' },
  { id: 'spooky', label: 'Spooky', icon: <Ghost className="w-4 h-4" />, color: 'bg-purple-400', accent: 'text-purple-600' },
  { id: 'conspiracy', label: 'Conspiracy', icon: <Skull className="w-4 h-4" />, color: 'bg-red-400', accent: 'text-red-600' },
  { id: 'sci-fi', label: 'Future', icon: <Rocket className="w-4 h-4" />, color: 'bg-cyan-400', accent: 'text-cyan-600' },
  { id: 'deep', label: 'Deep', icon: <Brain className="w-4 h-4" />, color: 'bg-emerald-400', accent: 'text-emerald-600' },
];

export default function App() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<'A' | 'B' | null>(null);
  const [genre, setGenre] = useState('general');
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [reactionLoading, setReactionLoading] = useState(false);

  const currentGenre = GENRES.find(g => g.id === genre) || GENRES[0];

  const fetchNewQuestion = async (selectedGenre = genre) => {
    setLoading(true);
    setReaction(null);
    setSelected(null);
    try {
      const q = await generateQuestion(selectedGenre);
      setQuestion(q);
    } catch (error) {
      console.error("Error fetching question:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewQuestion();
  }, []);

  const handleSelect = async (option: 'A' | 'B') => {
    if (selected || !question) return;
    setSelected(option);
    setReactionLoading(true);
    try {
      const r = await generateReaction(question, option);
      setReaction(r);
    } catch (error) {
      console.error(error);
    } finally {
      setReactionLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${currentGenre.color} transition-colors duration-700 font-sans selection:bg-black selection:text-white relative flex flex-col`}>
      {/* Playful Background Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            rotate: [0, 360],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -right-20 w-96 h-96 border-[40px] border-black/5 rounded-full" 
        />
        <motion.div 
          animate={{ 
            y: [0, -50, 0],
            x: [0, 30, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-10 left-10 w-48 h-48 bg-black/5 rounded-3xl rotate-12" 
        />
      </div>

      {/* Header */}
      <header className="relative z-50 p-6 md:p-8 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center -rotate-6 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.3)]">
            <Zap className="w-6 h-6 text-white fill-current" />
          </div>
          <h1 className="font-display text-2xl md:text-3xl tracking-tight text-black uppercase">Would You Rather</h1>
        </div>

        <nav className="hidden lg:flex gap-2 bg-black/10 p-1.5 rounded-3xl backdrop-blur-sm border border-black/5">
          {GENRES.map((g) => (
            <button
              key={g.id}
              onClick={() => {
                setGenre(g.id);
                fetchNewQuestion(g.id);
              }}
              className={`px-5 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
                genre === g.id 
                  ? 'bg-black text-white shadow-lg scale-105' 
                  : 'text-black/60 hover:text-black hover:bg-black/5'
              }`}
            >
              {g.icon}
              {g.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 max-w-7xl mx-auto w-full pb-24">
        <div className="w-full flex flex-col items-center gap-8 md:gap-12">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <h2 className="text-4xl md:text-7xl font-display text-black uppercase leading-none drop-shadow-sm">
              Would you<br />rather...
            </h2>
          </motion.div>

          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-5xl" key={question?.optionA || 'loading'}>
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="col-span-full flex flex-col items-center justify-center gap-6 py-20"
                >
                  <div className="w-16 h-16 border-8 border-black border-t-transparent rounded-full animate-spin" />
                  <p className="font-accent font-bold text-xl uppercase tracking-widest text-black">Mixing the Magic...</p>
                </motion.div>
              ) : (
                <>
                  {/* Option A */}
                  <motion.button
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    onClick={() => handleSelect('A')}
                    disabled={selected !== null}
                    className={`option-card ${
                      selected === 'A' 
                        ? 'bg-white text-black ring-4 ring-black scale-105 z-20' 
                        : selected === 'B' 
                        ? 'bg-black/10 border-black/10 text-black/20 opacity-40 grayscale' 
                        : 'bg-white text-black hover:bg-zinc-50'
                    }`}
                  >
                    <span className="absolute top-4 left-6 font-display text-4xl opacity-5 text-black">A</span>
                    <p className="text-xl md:text-3xl font-accent font-bold leading-tight">
                      {question?.optionA}
                    </p>
                  </motion.button>

                  {/* Option B */}
                  <motion.button
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    onClick={() => handleSelect('B')}
                    disabled={selected !== null}
                    className={`option-card ${
                      selected === 'B' 
                        ? 'bg-white text-black ring-4 ring-black scale-105 z-20' 
                        : selected === 'A' 
                        ? 'bg-black/10 border-black/10 text-black/20 opacity-40 grayscale' 
                        : 'bg-white text-black hover:bg-zinc-50'
                    }`}
                  >
                    <span className="absolute top-4 right-6 font-display text-4xl opacity-5 text-black">B</span>
                    <p className="text-xl md:text-3xl font-accent font-bold leading-tight">
                      {question?.optionB}
                    </p>
                  </motion.button>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Reaction Area */}
          <div className="min-h-[180px] flex flex-col items-center justify-center w-full max-w-3xl gap-6">
            <AnimatePresence mode="wait">
              {reactionLoading ? (
                <motion.div 
                  key="react-loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-4 bg-black text-white px-8 py-4 rounded-full shadow-xl"
                >
                  <RefreshCcw className="w-5 h-5 animate-spin" />
                  <span className="font-accent font-bold uppercase tracking-wider">Reading your mind...</span>
                </motion.div>
              ) : reaction ? (
                <motion.div
                  key="reaction-container"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center gap-6"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-black text-white p-6 md:p-8 rounded-[2rem] shadow-2xl relative max-w-2xl border-4 border-white/20"
                  >
                    <div className="absolute -top-4 -left-4 bg-white text-black w-10 h-10 rounded-xl flex items-center justify-center border-2 border-black rotate-12">
                      <MessageCircle className="w-6 h-6" />
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.3em] text-white/50 font-black mb-2">
                      {reaction.type} Insight
                    </div>
                    <p className="text-lg md:text-2xl font-accent font-bold leading-snug">
                      {reaction.text}
                    </p>
                  </motion.div>

                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={loading}
                    onClick={(e) => {
                      e.stopPropagation();
                      fetchNewQuestion();
                    }}
                    className="group flex items-center gap-4 bg-black text-white px-10 py-5 rounded-3xl font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(255,255,255,0.3)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] border-2 border-transparent hover:border-black cursor-pointer relative z-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCcw className={`w-6 h-6 transition-transform duration-700 ${loading ? 'animate-spin' : 'group-hover:rotate-180'}`} />
                    Next Dilemma
                  </motion.button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="fixed bottom-0 left-0 w-full p-6 md:p-10 z-50 flex flex-col items-center gap-6">
        {/* Mobile Genre Switcher */}
        <div className="flex lg:hidden gap-3 overflow-x-auto pb-4 w-full px-6 no-scrollbar">
          {GENRES.map((g) => (
            <button
              key={g.id}
              onClick={() => {
                setGenre(g.id);
                fetchNewQuestion(g.id);
              }}
              className={`whitespace-nowrap px-6 py-3 rounded-2xl text-sm font-black uppercase transition-all border-2 border-black ${
                genre === g.id 
                  ? 'bg-black text-white shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]' 
                  : 'bg-white text-black'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
}
