import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGameStore } from '../store';
import * as THREE from 'three';

export function CameraManager() {
  const setXRay = useGameStore(state => state.setXRay);
  const wasXRay = useRef(false);
  const { camera } = useThree();

  useFrame(() => {
    // 1. X-Ray Auto Toggle
    const distance = Math.sqrt(camera.position.x**2 + camera.position.z**2);
    const angle = Math.atan2(distance, camera.position.y); // angle from Y axis
    // if angle is very small (< 15 degrees ~ 0.26 rad), auto enable X-Ray
    const isTopDown = angle < 0.26;
    if (isTopDown !== wasXRay.current) {
      wasXRay.current = isTopDown;
      setXRay(isTopDown);
    }
  });

  return null;
}

// Safely shakes the world instead of the camera to avoid fighting with OrbitControls
export function SafeShakeContainer({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);
  const cameraShake = useGameStore(state => state.cameraShake);
  const decrementShake = useGameStore(state => state.decrementShake);

  useFrame((_, delta) => {
    if (groupRef.current) {
      if (cameraShake > 0) {
        // Significantly toned down intensity. Was too violently shaking previously.
        const intensity = cameraShake * 0.15;
        groupRef.current.position.set(
          (Math.random() - 0.5) * intensity,
          (Math.random() - 0.5) * intensity * 0.5, // Less vertical shake
          (Math.random() - 0.5) * intensity
        );
        decrementShake(delta * 4); // Recover very quickly for a short, crisp "thud" effect
      } else {
        groupRef.current.position.set(0, 0, 0);
      }
    }
  });

  return <group ref={groupRef}>{children}</group>;
}

