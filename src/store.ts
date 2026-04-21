import { create } from 'zustand';
import { Language } from './translations';

export const BOARD_SIZE = 5;
export const WIN_LENGTH = 4;

// BOARD SCALING CONSTANTS (Reverted to classic proportions)
export const SPACING_XZ = 1.0; 
export const PIECE_SIZE = 0.75; 
export const PIECE_HEIGHT = 0.75;

export type Player = 1 | 2;
export type Cell = 0 | Player;
export type Position = [number, number, number];

export type GameStatus = 'menu' | 'playing';
export type ThemeName = 'zen' | 'cyberpunk' | 'giiker' | 'classic';

export const THEMES = {
  zen: {
    id: 'theme_zen',
    p1Color: '#ffffff', // Pure white jade
    p2Color: '#0a0b0c', // Dense thick ink
    boardColor: '#5a6b63', // Celadon/Stone grey (strong contrast for both pieces)
    plinthColor: '#171a18', // Deep dark inkstone for the huge base
    ringColor: '#2b3630',
    ringHover: '#dcdcdc',
    bgColor: '#e3dcd1', // Warm rice paper background
    uiText: 'text-stone-900',
    uiBg: 'bg-stone-200/90',
    env: 'dawn' as const,
    pieceMaterial: 'solid',
  },
  cyberpunk: {
    id: 'theme_cyberpunk',
    p1Color: '#00ffcc',
    p2Color: '#ff00ff',
    boardColor: '#0b0c10',
    plinthColor: '#040508',
    ringColor: '#1f2833',
    ringHover: '#45a29e',
    bgColor: '#020205',
    uiText: 'text-cyan-400',
    uiBg: 'bg-black/95',
    env: 'night' as const,
    pieceMaterial: 'glass',
  },
  giiker: {
    id: 'theme_giiker',
    p1Color: '#00d2ff',
    p2Color: '#ff6a00',
    boardColor: '#222222',
    plinthColor: '#111111',
    ringColor: '#444444',
    ringHover: '#bbbbbb',
    bgColor: '#09090b',
    uiText: 'text-zinc-200',
    uiBg: 'bg-zinc-900/95',
    env: 'city' as const,
    pieceMaterial: 'glass',
  },
  classic: {
    id: 'theme_classic',
    p1Color: '#f8f9fa',
    p2Color: '#212529',
    boardColor: '#c29a6b', // Wood color
    plinthColor: '#4a3219', // Dark wood
    ringColor: '#8a6237',
    ringHover: '#f0d9b5',
    bgColor: '#e3d5c8',
    uiText: 'text-stone-900',
    uiBg: 'bg-stone-200/95',
    env: 'studio' as const,
    pieceMaterial: 'solid',
  }
};

export interface GameState {
  board: Cell[][][];
  currentPlayer: Player;
  winner: Cell;
  winningLine: Position[] | null;
  xRayMode: boolean;
  lastMove: Position | null;
  gameStatus: GameStatus;
  gameMode: 'pvp' | 'pve';
  isAiThinking: boolean;
  activeTheme: ThemeName;
  language: Language;
  cameraShake: number;
  resetGame: () => void;
  dropPiece: (x: number, z: number, forceDrop?: boolean) => void;
  toggleXRay: () => void;
  setXRay: (val: boolean) => void;
  setGameStatus: (status: GameStatus) => void;
  setGameMode: (mode: 'pvp' | 'pve') => void;
  setAiThinking: (isThinking: boolean) => void;
  setTheme: (theme: ThemeName) => void;
  setLanguage: (lang: Language) => void;
  triggerShake: (intensity: number) => void;
  decrementShake: (amount: number) => void;
  isDraw: boolean;
}

const createEmptyBoard = () => 
  Array(BOARD_SIZE).fill(0).map(() => 
    Array(BOARD_SIZE).fill(0).map(() => 
      Array(BOARD_SIZE).fill(0)
    )
  );

export const checkWin = (board: Cell[][][], x: number, y: number, z: number, player: Player): Position[] | null => {
  const directions = [
    [1, 0, 0], [0, 1, 0], [0, 0, 1],
    [1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1],
    [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1]
  ];

  for (const [dx, dy, dz] of directions) {
    let count = 1;
    let line: Position[] = [[x, y, z]];

    // forward
    for (let i = 1; i < WIN_LENGTH; i++) {
        const nx = x + dx * i;
        const ny = y + dy * i;
        const nz = z + dz * i;
        if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && nz >= 0 && nz < BOARD_SIZE && board[nx][ny][nz] === player) {
            count++;
            line.push([nx, ny, nz]);
        } else {
            break;
        }
    }

    // backward
    for (let i = 1; i < WIN_LENGTH; i++) {
        const nx = x - dx * i;
        const ny = y - dy * i;
        const nz = z - dz * i;
        if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && nz >= 0 && nz < BOARD_SIZE && board[nx][ny][nz] === player) {
            count++;
            line.push([nx, ny, nz]);
        } else {
            break;
        }
    }

    if (count >= WIN_LENGTH) {
      // sort line by coordinate to make it deterministic (optional but good)
      return line.slice(0, WIN_LENGTH);
    }
  }
  return null;
};

const checkDraw = (board: Cell[][][]): boolean => {
  for (let x = 0; x < BOARD_SIZE; x++) {
    for (let z = 0; z < BOARD_SIZE; z++) {
      if (board[x][BOARD_SIZE - 1][z] === 0) return false;
    }
  }
  return true;
};

export const useGameStore = create<GameState>((set, get) => ({
  board: createEmptyBoard(),
  currentPlayer: 1,
  winner: 0,
  winningLine: null,
  xRayMode: false,
  lastMove: null,
  isDraw: false,
  gameStatus: 'menu',
  gameMode: 'pvp',
  isAiThinking: false,
  activeTheme: 'zen',
  language: 'zh',
  cameraShake: 0,

  setGameStatus: (status) => set({ gameStatus: status }),
  setGameMode: (mode) => set({ gameMode: mode }),
  setAiThinking: (isThinking) => set({ isAiThinking: isThinking }),
  setTheme: (theme) => set({ activeTheme: theme }),
  setLanguage: (lang) => set({ language: lang }),
  triggerShake: (intensity) => set({ cameraShake: intensity }),
  decrementShake: (amount) => set(state => ({ cameraShake: Math.max(0, state.cameraShake - amount) })),

  resetGame: () => set({
    board: createEmptyBoard(),
    currentPlayer: 1,
    winner: 0,
    winningLine: null,
    lastMove: null,
    isDraw: false,
  }),

  dropPiece: (x: number, z: number, forceDrop?: boolean) => set((state) => {
    if (state.winner !== 0 || state.isDraw || (!forceDrop && state.isAiThinking)) return state;

    const newBoard = state.board.map(sliceX => 
      sliceX.map(sliceY => [...sliceY])
    );

    // Find first empty cell in column (y axis)
    let dropY = -1;
    for (let y = 0; y < BOARD_SIZE; y++) {
      if (newBoard[x][y][z] === 0) {
        dropY = y;
        break;
      }
    }

    if (dropY === -1) return state; // Column is full

    newBoard[x][dropY][z] = state.currentPlayer;
    
    // Check win condition
    const winLine = checkWin(newBoard, x, dropY, z, state.currentPlayer);
    
    // Check draw
    const isDraw = !winLine && checkDraw(newBoard);

    return {
      board: newBoard,
      currentPlayer: winLine ? state.currentPlayer : (state.currentPlayer === 1 ? 2 : 1),
      winner: winLine ? state.currentPlayer : 0,
      winningLine: winLine,
      lastMove: [x, dropY, z],
      isDraw
    };
  }),

  toggleXRay: () => set((state) => ({ xRayMode: !state.xRayMode })),
  setXRay: (val: boolean) => set({ xRayMode: val }),
}));
