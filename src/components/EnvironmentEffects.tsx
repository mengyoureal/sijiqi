import React, { useMemo } from 'react';
import { useGameStore, THEMES } from '../store';
import { Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { generateInkMountains } from '../utils/inkMountains';

export function EnvironmentEffects() {
  const activeTheme = useGameStore(state => state.activeTheme);
  const theme = THEMES[activeTheme];

  const inkTexture = useMemo(() => {
    if (activeTheme === 'zen') {
      return generateInkMountains();
    }
    return null;
  }, [activeTheme]);

  return (
    <group>
      <fog attach="fog" args={[theme.bgColor, 15, 60]} />
      
      {activeTheme === 'zen' && (
        <group>
          {/* Fireflies/floating petals effect */}
          <Sparkles 
            count={300} 
            scale={100} 
            size={5} 
            speed={0.2} 
            color="#e6ffcc" 
            opacity={0.6}
            position={[0, 10, 0]}
          />
          
          {/* Panoramic Authentic Ink Mountains */}
          {inkTexture && (
            <mesh position={[0, -5, 0]} rotation={[0, 0, 0]}>
              <cylinderGeometry args={[250, 250, 150, 64, 1, true]} />
              <meshBasicMaterial 
                map={inkTexture} 
                transparent={true} 
                side={THREE.BackSide} 
                fog={true}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Endless matte paper floor */}
          <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
             <planeGeometry args={[1000, 1000]} />
             <meshStandardMaterial color={theme.bgColor} roughness={1.0} metalness={0.0} opacity={1.0} />
          </mesh>
        </group>
      )}

      {activeTheme === 'cyberpunk' && (
        <group>
          <Stars radius={30} depth={20} count={1500} factor={4} saturation={1} fade speed={1} />
          {/* Grid lines on the ground to feel more cyber */}
          <gridHelper args={[100, 100, '#00ffcc', '#00ffcc']} position={[0, -0.9, 0]} />
        </group>
      )}

      {activeTheme === 'giiker' && (
        <group>
           <gridHelper args={[80, 40, '#444444', '#111111']} position={[0, -0.9, 0]} />
        </group>
      )}
    </group>
  );
}
