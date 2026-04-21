import { BOARD_SIZE, Cell, Player, WIN_LENGTH } from '../store';

type Position = {x: number, y: number, z: number};

let cachedLines: Position[][] | null = null;

function getAllLines(): Position[][] {
    if (cachedLines) return cachedLines;
    const lines: Position[][] = [];
    const directions = [
        [1, 0, 0], [0, 1, 0], [0, 0, 1],
        [1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1],
        [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1]
    ];

    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let z = 0; z < BOARD_SIZE; z++) {
                for (const [dx, dy, dz] of directions) {
                    const endX = x + dx * (WIN_LENGTH - 1);
                    const endY = y + dy * (WIN_LENGTH - 1);
                    const endZ = z + dz * (WIN_LENGTH - 1);

                    if (
                        endX >= 0 && endX < BOARD_SIZE &&
                        endY >= 0 && endY < BOARD_SIZE &&
                        endZ >= 0 && endZ < BOARD_SIZE
                    ) {
                        const line: Position[] = [];
                        for (let i = 0; i < WIN_LENGTH; i++) {
                            line.push({x: x + dx * i, y: y + dy * i, z: z + dz * i});
                        }
                        lines.push(line);
                    }
                }
            }
        }
    }
    cachedLines = lines;
    return lines;
}

export function getValidMoves(board: Cell[][][]): Position[] {
    const moves: Position[] = [];
    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let z = 0; z < BOARD_SIZE; z++) {
            for (let y = 0; y < BOARD_SIZE; y++) {
                if (board[x][y][z] === 0) {
                    moves.push({x, y, z});
                    break;
                }
            }
        }
    }
    return moves;
}

const WIN_SCORE = 1000000;

function evaluateBoard(board: Cell[][][], aiPlayer: Player): [number, boolean] {
    const lines = getAllLines();
    const humanPlayer = aiPlayer === 1 ? 2 : 1;
    let score = 0;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        let aiCount = 0;
        let humanCount = 0;

        for (let j = 0; j < WIN_LENGTH; j++) {
            const c = board[line[j].x][line[j].y][line[j].z];
            if (c === aiPlayer) aiCount++;
            else if (c === humanPlayer) humanCount++;
        }

        if (aiCount === WIN_LENGTH) return [WIN_SCORE, true];
        if (humanCount === WIN_LENGTH) return [-WIN_SCORE, true];

        if (aiCount > 0 && humanCount === 0) {
            if (aiCount === 3) score += 1000;
            else if (aiCount === 2) score += 10;
            else score += 1;
        } else if (humanCount > 0 && aiCount === 0) {
            if (humanCount === 3) score -= 10000; // Defensive prioritization
            else if (humanCount === 2) score -= 10;
            else score -= 1;
        }
    }

    // Add center bonuses to prefer inner columns and lower heights
    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let z = 0; z < BOARD_SIZE; z++) {
                const c = board[x][y][z];
                if (c !== 0) {
                    const dist = Math.abs(x - 2) + Math.abs(y - 2) + Math.abs(z - 2);
                    const weight = (10 - dist);
                    if (c === aiPlayer) score += weight;
                    else score -= weight;
                }
            }
        }
    }

    return [score, false];
}

function minimax(
    board: Cell[][][], 
    depth: number, 
    alpha: number, 
    beta: number, 
    isMaximizingPlayer: boolean, 
    aiPlayer: Player, 
    humanPlayer: Player
): number {
    const [baseScore, isTerminal] = evaluateBoard(board, aiPlayer);

    if (isTerminal) {
        // Prefer winning sooner and losing later
        return baseScore > 0 ? baseScore + depth : baseScore - depth;
    }
    
    if (depth === 0) {
        return baseScore;
    }

    const moves = getValidMoves(board);
    if (moves.length === 0) return 0; // Draw

    // Move ordering drastically improves Alpha-Beta pruning speed
    moves.sort((a, b) => {
        const distA = Math.abs(a.x - 2) + Math.abs(a.y - 2) + Math.abs(a.z - 2);
        const distB = Math.abs(b.x - 2) + Math.abs(b.y - 2) + Math.abs(b.z - 2);
        return distA - distB;
    });

    if (isMaximizingPlayer) {
        let maxEval = -Infinity;
        for (let i = 0; i < moves.length; i++) {
            const move = moves[i];
            board[move.x][move.y][move.z] = aiPlayer;
            const evalVal = minimax(board, depth - 1, alpha, beta, false, aiPlayer, humanPlayer);
            board[move.x][move.y][move.z] = 0;
            maxEval = Math.max(maxEval, evalVal);
            alpha = Math.max(alpha, evalVal);
            if (beta <= alpha) break;
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        for (let i = 0; i < moves.length; i++) {
            const move = moves[i];
            board[move.x][move.y][move.z] = humanPlayer;
            const evalVal = minimax(board, depth - 1, alpha, beta, true, aiPlayer, humanPlayer);
            board[move.x][move.y][move.z] = 0;
            minEval = Math.min(minEval, evalVal);
            beta = Math.min(beta, evalVal);
            if (beta <= alpha) break;
        }
        return minEval;
    }
}

export function getBestMove(board: Cell[][][], aiPlayer: Player): {x: number, z: number} | null {
    const humanPlayer = aiPlayer === 1 ? 2 : 1;
    
    // Deep clone to prevent accidental UI mutations through proxy
    const calcBoard = board.map(sliceX => sliceX.map(sliceY => [...sliceY]));
    
    const moves = getValidMoves(calcBoard);
    if (moves.length === 0) return null;

    // Shuffle moves to add variety
    moves.sort(() => Math.random() - 0.5);

    // Center sorting optimization
    moves.sort((a, b) => {
        const distA = Math.abs(a.x - 2) + Math.abs(a.y - 2) + Math.abs(a.z - 2);
        const distB = Math.abs(b.x - 2) + Math.abs(b.y - 2) + Math.abs(b.z - 2);
        return distA - distB;
    });

    let bestScore = -Infinity;
    let bestMove = moves[0];
    const SEARCH_DEPTH = 3; // 3-Ply Deep search: AI -> Human -> AI

    for (let i = 0; i < moves.length; i++) {
        const move = moves[i];
        calcBoard[move.x][move.y][move.z] = aiPlayer;
        const score = minimax(calcBoard, SEARCH_DEPTH - 1, -Infinity, Infinity, false, aiPlayer, humanPlayer);
        calcBoard[move.x][move.y][move.z] = 0;

        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }

    return { x: bestMove.x, z: bestMove.z };
}
