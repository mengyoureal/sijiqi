import React, { useRef } from 'react';
import { useGameStore, BOARD_SIZE, THEMES, SPACING_XZ, PIECE_HEIGHT, PIECE_SIZE } from '../store';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';

interface PieceProps {
  x: number;
  y: number;
  z: number;
  player: number;
  isWinning: boolean;
  isLastMove: boolean;
  xRayMode: boolean;
}

export function Piece({ x, y, z, player, isWinning, isLastMove, xRayMode }: PieceProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const activeTheme = useGameStore(state => state.activeTheme);
  const triggerShake = useGameStore(state => state.triggerShake);
  const theme = THEMES[activeTheme];
  
  // Start very high above to slam down
  const yPosDest = y * SPACING_XZ; // Vertical spacing matches horizontal grid
  const startY = yPosDest + 40;
  const targetY = yPosDest;
  const currentY = useRef(startY);
  const bounceVel = useRef(0);

  const isTransparent = xRayMode && !isWinning && !isLastMove;
  const isSolid = theme.pieceMaterial === 'solid';
  
  const colorStr = player === 1 ? theme.p1Color : theme.p2Color;
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      if (Math.abs(currentY.current - targetY) > 0.01 || Math.abs(bounceVel.current) > 0.01) {
        bounceVel.current -= 1.5 * delta * 60; // heavy gravity
        currentY.current += bounceVel.current * delta * 15;
        
        if (currentY.current <= targetY) {
          // If slamming down fast, trigger screen shake
          if (bounceVel.current < -10) {
            triggerShake(0.6); // slightly stronger shake
          }
          currentY.current = targetY;
          bounceVel.current *= -0.2; // minimal bounce, feels heavy
          if (Math.abs(bounceVel.current) < 0.2) bounceVel.current = 0;
        }
        
        // The plinth represents Y=0
        meshRef.current.position.y = currentY.current + PIECE_HEIGHT / 2;
      }
      
      // Breathing effect for winning pieces
      if (isWinning && materialRef.current) {
        const t = state.clock.getElapsedTime();
        materialRef.current.emissiveIntensity = 0.5 + Math.sin(t * 5) * 0.5;
      } else if (materialRef.current) {
        materialRef.current.emissiveIntensity = isLastMove && !isSolid ? 0.3 : (isSolid ? 0 : 0.1);
      }
    }
  });

  const xPos = (x - Math.floor(BOARD_SIZE/2)) * SPACING_XZ;
  const zPos = (z - Math.floor(BOARD_SIZE/2)) * SPACING_XZ;

  return (
    <mesh
      ref={meshRef}
      position={[xPos, startY + PIECE_HEIGHT / 2, zPos]}
    >
      <RoundedBox args={[PIECE_SIZE, PIECE_HEIGHT, PIECE_SIZE]} radius={0.12} smoothness={4}>
        <meshPhysicalMaterial
          ref={materialRef}
          color={colorStr}
          emissive={colorStr}
          emissiveIntensity={isWinning ? 1.0 : (isLastMove && !isSolid ? 0.3 : (isSolid ? 0 : 0.1))}
          roughness={isSolid ? 0.6 : 0.2}
          transmission={isTransparent ? 0.9 : (isSolid ? 0 : 0.6)}
          thickness={isSolid ? 0 : 0.5}
          transparent={true}
          opacity={isTransparent ? 0.2 : 1.0}
        />
      </RoundedBox>
    </mesh>
  );
}
