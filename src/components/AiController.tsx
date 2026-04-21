import { useEffect } from 'react';
import { useGameStore } from '../store';
import { getBestMove } from '../utils/ai';

export function AiController() {
  const gameMode = useGameStore(state => state.gameMode);
  const currentPlayer = useGameStore(state => state.currentPlayer);
  const gameStatus = useGameStore(state => state.gameStatus);
  const winner = useGameStore(state => state.winner);
  const isDraw = useGameStore(state => state.isDraw);
  const board = useGameStore(state => state.board);
  const setAiThinking = useGameStore(state => state.setAiThinking);
  const dropPiece = useGameStore(state => state.dropPiece);

  useEffect(() => {
    // If playing in PvE mode, and it is Player 2's turn, and the game is active
    if (gameMode === 'pve' && currentPlayer === 2 && gameStatus === 'playing' && winner === 0 && !isDraw) {
      setAiThinking(true);
      
      // Delay to simulate thinking and make it feel natural
      const timer = setTimeout(() => {
        const move = getBestMove(board, 2);
        if (move) {
          dropPiece(move.x, move.z, true);
        }
        setAiThinking(false);
      }, 800 + Math.random() * 500); // 0.8s to 1.3s delay

      return () => {
        clearTimeout(timer);
        setAiThinking(false);
      };
    }
  }, [gameMode, currentPlayer, gameStatus, winner, isDraw, board, setAiThinking, dropPiece]);

  return null;
}
