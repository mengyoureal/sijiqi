import React, { useState } from 'react';
import { useGameStore, THEMES } from '../store';
import { i18n } from '../translations';
import { Eye, EyeOff, RotateCcw, Home, Menu, X } from 'lucide-react';

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const xRayMode = useGameStore(state => state.xRayMode);
  const toggleXRay = useGameStore(state => state.toggleXRay);
  const resetGame = useGameStore(state => state.resetGame);
  const winner = useGameStore(state => state.winner);
  const currentPlayer = useGameStore(state => state.currentPlayer);
  const isDraw = useGameStore(state => state.isDraw);
  const setGameStatus = useGameStore(state => state.setGameStatus);
  const isAiThinking = useGameStore(state => state.isAiThinking);
  const gameMode = useGameStore(state => state.gameMode);
  const activeTheme = useGameStore(state => state.activeTheme);
  const theme = THEMES[activeTheme];
  const language = useGameStore(state => state.language);
  const t = i18n[language];

  const getPlayer2Label = () => gameMode === 'pve' ? (isAiThinking ? t.p2AI : t.p2) : t.p2;
  const getPlayer2WinLabel = () => gameMode === 'pve' ? t.p2AIWins : t.p2Wins;

  if (isCollapsed) {
    return (
      <button 
        onClick={() => setIsCollapsed(false)}
        className={`absolute top-4 right-4 p-3 rounded-full shadow-lg ${theme.uiBg} ${theme.uiText} opacity-90 backdrop-blur-md z-10 transition-transform active:scale-95`}
      >
        <Menu size={20} />
      </button>
    );
  }

  return (
    <div className={`absolute top-4 right-4 w-48 sm:w-56 ${theme.uiBg} ${theme.uiText} p-3 sm:p-4 flex flex-col shadow-2xl rounded-2xl border border-black/10 z-10 opacity-95 backdrop-blur-md transition-all duration-300`}>
      <div className="w-full flex justify-between items-center mb-3 sm:mb-4">
        <button 
          onClick={() => setIsCollapsed(true)}
          className="p-1 -ml-1 rounded-md hover:bg-black/20 transition-colors"
        >
          <X size={18} />
        </button>
        <h1 className="font-bold tracking-tight text-sm sm:text-base ml-1 flex-1">{t.title.split(' ')[0]}</h1>
        <button 
          onClick={() => setGameStatus('menu')}
          className="p-1.5 rounded-md hover:bg-black/20 transition-colors"
          title={t.menu}
        >
          <Home size={18} />
        </button>
      </div>
      
      <div className="mb-4 w-full bg-black/10 rounded-xl p-3 text-center shadow-inner relative overflow-hidden">
        {winner !== 0 ? (
          <div className="font-bold relative z-10" style={{ color: winner === 1 ? theme.p1Color : theme.p2Color }}>
            {winner === 1 ? t.p1Wins : getPlayer2WinLabel()}
          </div>
        ) : isDraw ? (
          <div className="font-bold opacity-80 relative z-10">
            {t.draw}
          </div>
        ) : (
          <div className="text-xs relative z-10">
            <span className="opacity-70">{t.currentTurn}</span> <br/>
            <span className="font-bold text-base mt-1 inline-block" style={{ color: currentPlayer === 1 ? theme.p1Color : theme.p2Color }}>
              {currentPlayer === 1 ? t.p1 : getPlayer2Label()}
            </span>
          </div>
        )}
        {/* Subtle AI thinking indicator background pulse */}
        {isAiThinking && (
          <div className="absolute inset-0 bg-white/20 animate-pulse" />
        )}
      </div>

      <div className="flex gap-2 w-full">
        <button
          onClick={toggleXRay}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
            xRayMode ? 'bg-black text-white shadow-md' : 'bg-black/10 hover:bg-black/20 text-inherit'
          }`}
          title="X-Ray"
        >
          {xRayMode ? <EyeOff size={14} /> : <Eye size={14} />} {t.xray}
        </button>
        <button
          onClick={resetGame}
          className="flex-none flex items-center justify-center p-2 rounded-lg bg-black/10 hover:bg-black/20 transition-all text-inherit"
          title="Reset"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  );
}
