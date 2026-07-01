"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid, Environment, Float } from '@react-three/drei';
import * as THREE from 'three';

function Bubble({ initialPosition, scale }: { initialPosition: [number, number, number], scale: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const targetPos = useRef(new THREE.Vector3(...initialPosition));

  useFrame((state) => {
    if (!meshRef.current) return;
    
    // Rough world coordinates of the mouse
    const mouseX = state.pointer.x * 8;
    const mouseY = state.pointer.y * 6;
    
    // Get the actual world position of this bubble
    const worldPos = new THREE.Vector3();
    meshRef.current.getWorldPosition(worldPos);
    
    // Calculate distance between mouse and bubble in X/Y plane
    const dx = worldPos.x - mouseX;
    const dy = worldPos.y - mouseY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // If cursor is near (within 2.5 units), gently push the bubble away
    if (distance < 2.5) {
      const pushStrength = (2.5 - distance) * 0.15;
      targetPos.current.x = initialPosition[0] + (dx / distance) * pushStrength;
      targetPos.current.y = initialPosition[1] + (dy / distance) * pushStrength;
    } else {
      // Slowly return to its original relative position
      targetPos.current.x = initialPosition[0];
      targetPos.current.y = initialPosition[1];
    }
    
    // Smooth lerp to the target position
    meshRef.current.position.x += (targetPos.current.x - meshRef.current.position.x) * 0.04;
    meshRef.current.position.y += (targetPos.current.y - meshRef.current.position.y) * 0.04;
  });

  return (
    <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
      <mesh ref={meshRef} position={initialPosition} scale={scale}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial 
          color="#111111"
          metalness={0.9}
          roughness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.1}
          envMapIntensity={2.5}
          transmission={0.2}
          transparent={true}
          opacity={0.9}
        />
      </mesh>
    </Float>
  );
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  
  // Generate random positions for the simple bubbles
  const spheres = useMemo(() => {
    return Array.from({ length: 45 }).map(() => ({
      position: [
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 8 - 2
      ] as [number, number, number],
      scale: 0.15 + Math.random() * 0.4
    }));
  }, []);

  useFrame((state, delta) => {
    // Very slow breathing effect on lights (approx 15 seconds cycle)
    const breath = (Math.sin(state.clock.elapsedTime * 0.4) + 1) / 2; 
    
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.1 + breath * 0.6;
    }
    
    if (lightRef.current) {
      lightRef.current.intensity = 0.5 + breath * 2.0; 
    }

    if (groupRef.current) {
      // Very slowly revolve the entire group of spheres
      groupRef.current.rotation.y += delta * 0.04;
      groupRef.current.rotation.x += delta * 0.02;
    }
  });

  return (
    <>
      <ambientLight ref={ambientLightRef} intensity={0.3} />
      <pointLight ref={lightRef} position={[2, 2, 2]} intensity={1.5} color="#ffffff" distance={30} />
      <spotLight position={[-10, -10, -10]} intensity={1} color="#ffffff" />
      
      {/* Grid structure with visible lines */}
      <Grid 
        renderOrder={-1} 
        position={[0, -4, -5]} 
        rotation={[Math.PI / 2.2, 0, 0]}
        infiniteGrid 
        fadeDistance={40} 
        fadeStrength={5} 
        cellSize={0.25} 
        sectionSize={1.25}
        cellColor="#1a1a1a" 
        sectionColor="#2a2a2a" 
        cellThickness={0.4}
        sectionThickness={0.6}
      />

      <group ref={groupRef}>
        {spheres.map((props, i) => (
          <Bubble key={i} initialPosition={props.position} scale={props.scale} />
        ))}
      </group>

      <Environment preset="city" />
    </>
  );
}

export default function AbstractBackground() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-90">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <Scene />
      </Canvas>
    </div>
  );
}
