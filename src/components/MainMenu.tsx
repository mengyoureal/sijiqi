import React from 'react';
import { useGameStore, THEMES, ThemeName } from '../store';
import { i18n } from '../translations';
import { Play, Globe } from 'lucide-react';
import { motion } from 'motion/react';

export function MainMenu() {
  const activeTheme = useGameStore(state => state.activeTheme);
  const setTheme = useGameStore(state => state.setTheme);
  const setGameStatus = useGameStore(state => state.setGameStatus);
  const resetGame = useGameStore(state => state.resetGame);
  const language = useGameStore(state => state.language);
  const setLanguage = useGameStore(state => state.setLanguage);

  const t = i18n[language];

  const handleStart = (mode: 'pvp' | 'pve') => {
    resetGame();
    useGameStore.getState().setGameMode(mode);
    setGameStatus('playing');
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'zh' : 'en');
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="max-w-md w-full bg-zinc-900 border border-zinc-700/50 rounded-2xl shadow-2xl overflow-hidden relative"
      >
        <button 
          onClick={toggleLanguage}
          className="absolute top-4 right-4 flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors bg-zinc-800/50 px-2.5 py-1.5 rounded-full"
        >
          <Globe size={14} />
          {t.lang}
        </button>

        <div className="p-8">
          <div className="text-center mb-8 mt-2">
            <h1 className="text-4xl font-bold text-white tracking-tight mb-2">{t.title}</h1>
            <p className="text-zinc-400 text-sm">{t.subtitle}</p>
          </div>

          <div className="space-y-4 mb-8">
            <h3 className="text-xs uppercase tracking-widest text-zinc-500 font-semibold mb-2">{t.selectTheme}</h3>
            <div className="grid grid-cols-2 gap-3">
              {(Object.keys(THEMES) as ThemeName[]).map(themeKey => {
                const theme = THEMES[themeKey];
                const isActive = activeTheme === themeKey;
                // @ts-ignore dynamic indexing
                const themeName = t[theme.id];
                
                return (
                  <button
                    key={themeKey}
                    onClick={() => setTheme(themeKey)}
                    className={`relative flex flex-col p-3 text-left transition-all overflow-hidden ${
                      isActive 
                        ? 'bg-zinc-800' 
                        : 'bg-zinc-900/50 hover:bg-zinc-800/80 border-transparent'
                    }`}
                    style={{
                      borderWidth: '2px',
                      borderColor: isActive ? theme.p1Color : '#3f3f46',
                      borderRadius: '12px'
                    }}
                  >
                    <span className="text-sm font-bold text-white mb-2 z-10">{themeName}</span>
                    <div className="flex gap-2.5 z-10 w-full justify-between items-end">
                      <div className="flex gap-1">
                        <div className="w-5 h-5 rounded-md shadow-sm border border-zinc-700/50" style={{ backgroundColor: theme.p1Color }} />
                        <div className="w-5 h-5 rounded-md shadow-sm border border-zinc-700/50" style={{ backgroundColor: theme.p2Color }} />
                      </div>
                      <div className="w-8 h-4 rounded-sm shadow-sm" style={{ backgroundColor: theme.boardColor }} title="Board Color" />
                    </div>
                    {isActive && (
                      <div className="absolute top-2 right-2 w-2 h-2 rounded-full" style={{ backgroundColor: theme.p1Color }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => handleStart('pve')}
              className="w-full py-3.5 bg-white hover:bg-zinc-200 text-black rounded-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 text-[15px]"
            >
              <Play size={18} className="fill-black" />
              {t.modePvE}
            </button>
            <button
              onClick={() => handleStart('pvp')}
              className="w-full py-3.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 text-[15px] border border-zinc-700"
            >
              <Play size={18} className="fill-white" />
              {t.modePvP}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
