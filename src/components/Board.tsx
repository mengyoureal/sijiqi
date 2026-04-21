import React, { useState } from 'react';
import { useGameStore, BOARD_SIZE, THEMES, SPACING_XZ, PIECE_SIZE } from '../store';
import { Piece } from './Piece';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';

export function Board() {
  const board = useGameStore(state => state.board);
  const dropPiece = useGameStore(state => state.dropPiece);
  const winningLine = useGameStore(state => state.winningLine);
  const xRayMode = useGameStore(state => state.xRayMode);
  const lastMove = useGameStore(state => state.lastMove);
  const activeTheme = useGameStore(state => state.activeTheme);
  const theme = THEMES[activeTheme];
  
  const [hoveredCell, setHoveredCell] = useState<{x: number, z: number} | null>(null);

  const pieces = [];
  for (let x = 0; x < BOARD_SIZE; x++) {
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let z = 0; z < BOARD_SIZE; z++) {
        const player = board[x][y][z];
        if (player !== 0) {
          const isWinning = winningLine?.some(pos => pos[0] === x && pos[1] === y && pos[2] === z) ?? false;
          const isLastMove = lastMove?.[0] === x && lastMove?.[1] === y && lastMove?.[2] === z;
          
          pieces.push(
            <group
              key={`${x}-${y}-${z}`}
              onClick={(e) => { e.stopPropagation(); dropPiece(x, z); }}
              onPointerOver={(e) => { e.stopPropagation(); setHoveredCell({x, z}); document.body.style.cursor = 'pointer'; }}
              onPointerOut={(e) => { e.stopPropagation(); setHoveredCell(null); document.body.style.cursor = 'auto'; }}
            >
              <Piece 
                x={x} y={y} z={z} 
                player={player} 
                isWinning={isWinning} 
                isLastMove={isLastMove}
                xRayMode={xRayMode}
              />
            </group>
          );
        }
      }
    }
  }

  // Generate base grid pads
  const offset = Math.floor(BOARD_SIZE / 2);
  const baseCells = [];
  for (let x = 0; x < BOARD_SIZE; x++) {
    for (let z = 0; z < BOARD_SIZE; z++) {
      const isHovered = hoveredCell?.x === x && hoveredCell?.z === z;
      
      baseCells.push(
        <group 
            key={`base-${x}-${z}`}
            position={[(x - offset) * SPACING_XZ, -0.05, (z - offset) * SPACING_XZ]}
            onClick={(e) => { e.stopPropagation(); dropPiece(x, z); }}
            onPointerOver={(e) => { e.stopPropagation(); setHoveredCell({x, z}); document.body.style.cursor = 'pointer'; }}
            onPointerOut={(e) => { e.stopPropagation(); setHoveredCell(null); document.body.style.cursor = 'auto'; }}
        >
          {/* Landing Pad */}
          <RoundedBox args={[SPACING_XZ * 0.9, 0.1, SPACING_XZ * 0.9]} radius={0.02} position={[0, 0, 0]}>
            <meshStandardMaterial color={theme.boardColor} roughness={0.7} metalness={0.2} />
          </RoundedBox>
          
          {/* Subtle elegant inner ring */}
          <mesh position={[0, 0.051, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[PIECE_SIZE * 0.2, PIECE_SIZE * 0.3, 32]} />
            <meshStandardMaterial 
              color={isHovered ? theme.ringHover : theme.ringColor} 
              roughness={isHovered ? 0.2 : 0.6}
              metalness={isHovered ? 0.8 : 0.4}
              side={THREE.DoubleSide} 
            />
          </mesh>
        </group>
      );
    }
  }

  return (
    <group>
      {/* MONUMENTAL Plinth / Very far base */}
      <RoundedBox args={[80, 4, 80]} radius={0.2} position={[0, -2.5, 0]}>
         <meshStandardMaterial color={theme.plinthColor} roughness={0.8} metalness={0.1} />
      </RoundedBox>

      {/* Inner focused plinth area */}
      <RoundedBox args={[SPACING_XZ * BOARD_SIZE, 0.4, SPACING_XZ * BOARD_SIZE]} radius={0.1} position={[0, -0.3, 0]}>
         <meshStandardMaterial color={theme.boardColor} roughness={0.7} metalness={0.3} />
      </RoundedBox>

      {/* Base Platform Pads */}
      <group>
        {baseCells}
      </group>
      
      {/* Pieces */}
      <group>
        {pieces}
      </group>
    </group>
  );
}
