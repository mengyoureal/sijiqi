/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Grid } from '@react-three/drei';
import { Board } from './components/Board';
import { Sidebar } from './components/Sidebar';
import { MainMenu } from './components/MainMenu';
import { useGameStore, BOARD_SIZE, THEMES } from './store';
import { CameraManager, SafeShakeContainer } from './components/CameraWatcher';
import { EnvironmentEffects } from './components/EnvironmentEffects';
import { AiController } from './components/AiController';
import * as THREE from 'three';

export default function App() {
  const toggleXRay = useGameStore(state => state.toggleXRay);
  const setXRay = useGameStore(state => state.setXRay);
  const gameStatus = useGameStore(state => state.gameStatus);
  const activeTheme = useGameStore(state => state.activeTheme);
  const theme = THEMES[activeTheme];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setXRay(true);
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setXRay(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      document.body.style.cursor = 'auto';
    };
  }, [setXRay]);

  return (
    <div className="w-full h-screen font-sans overflow-hidden flex relative" style={{ backgroundColor: theme.bgColor }}>
      {gameStatus === 'menu' && <MainMenu />}
      
      <AiController />

      <Canvas 
        camera={{ position: [14, 5, 17], fov: 45 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <color attach="background" args={[theme.bgColor]} />
        
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} />
        <spotLight position={[-10, 10, -5]} intensity={1} angle={0.5} penumbra={1} />
        
        <CameraManager />

        <SafeShakeContainer>
          <EnvironmentEffects />
          <Board />
        </SafeShakeContainer>

        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          maxPolarAngle={Math.PI / 2 - 0.05} // Prevent going strictly below the floor
          minPolarAngle={0}
          minDistance={5}
          maxDistance={40}
        />
        
        <Environment preset={theme.env} />
      </Canvas>
      {gameStatus === 'playing' && <Sidebar />}
    </div>
  );
}
