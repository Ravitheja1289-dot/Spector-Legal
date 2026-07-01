"use client";

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Grid, Environment } from '@react-three/drei';

function Scene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[0, 10, -5]} intensity={1.5} />
      
      {/* Just a clean, minimalist infinite grid */}
      <Grid 
        renderOrder={-1} 
        position={[0, -2.5, 0]} 
        infiniteGrid 
        fadeDistance={25} 
        fadeStrength={5} 
        cellSize={0.25} 
        sectionSize={1.25}
        cellColor="#1a1a1a" 
        sectionColor="#2a2a2a" 
        cellThickness={0.4}
        sectionThickness={0.6}
      />

      <Environment preset="city" />
    </>
  );
}

export default function AbstractBackground() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-90">
      <Canvas 
        camera={{ position: [0, 0, 7], fov: 45 }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
