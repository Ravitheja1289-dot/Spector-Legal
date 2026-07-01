"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid, Environment, Float, Cylinder, Cone, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

function FountainPen(props: any) {
  const mainColor = "#111111";
  const accentColor = "#c5a059";

  return (
    <group {...props}>
      {/* Pen Body */}
      <Cylinder args={[0.2, 0.2, 2, 32]} position={[0, 1, 0]}>
        <meshStandardMaterial color={mainColor} metalness={0.5} roughness={0.2} />
      </Cylinder>
      
      {/* Pen Cap / Accent Ring Top */}
      <Cylinder args={[0.22, 0.22, 0.15, 32]} position={[0, 1.8, 0]}>
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.1} />
      </Cylinder>
      
      {/* Accent Ring Bottom */}
      <Cylinder args={[0.22, 0.22, 0.05, 32]} position={[0, 0.1, 0]}>
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.1} />
      </Cylinder>

      {/* Nib Base */}
      <Cone args={[0.2, 0.3, 32]} position={[0, -0.15, 0]} rotation={[Math.PI, 0, 0]}>
        <meshStandardMaterial color={mainColor} metalness={0.8} roughness={0.1} />
      </Cone>
      
      {/* Nib Tip */}
      <Cone args={[0.15, 0.5, 32]} position={[0, -0.4, 0]} rotation={[Math.PI, 0, 0]}>
        <meshStandardMaterial color={accentColor} metalness={0.9} roughness={0.1} />
      </Cone>
    </group>
  );
}

function LawScroll(props: any) {
  const mainColor = "#111111";
  const accentColor = "#c5a059";
  const paperColor = "#e6d5b8"; // Parchment variation

  return (
    <group {...props}>
      {/* Main Scroll Body (Rolled up paper) */}
      <Cylinder args={[0.4, 0.4, 2.5, 32]} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={paperColor} roughness={0.9} />
      </Cylinder>
      
      {/* Inner Stick */}
      <Cylinder args={[0.15, 0.15, 3.2, 16]} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={mainColor} roughness={0.6} />
      </Cylinder>
      
      {/* Stick Finial Left */}
      <Cylinder args={[0.25, 0.25, 0.1, 16]} position={[-1.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.6} />
      </Cylinder>

      {/* Stick Finial Right */}
      <Cylinder args={[0.25, 0.25, 0.1, 16]} position={[1.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.6} />
      </Cylinder>
      
      {/* Ribbon (Wrapped around the scroll) */}
      <Cylinder args={[0.42, 0.42, 0.3, 32]} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={accentColor} roughness={0.4} metalness={0.3} />
      </Cylinder>
    </group>
  );
}

function CourthousePillar({ mainColor = "#111111", accentColor = "#c5a059", ...props }: any) {
  return (
    <group {...props}>
      {/* Base */}
      <RoundedBox args={[1.2, 0.5, 1.2]} position={[0, 0.25, 0]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color={accentColor} roughness={0.7} metalness={0.2} />
      </RoundedBox>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.55, 0.6, 0.2, 16]} />
        <meshStandardMaterial color={mainColor} roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Pillar Body */}
      <mesh position={[0, 3.2, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 5, 16]} />
        <meshStandardMaterial color={mainColor} roughness={0.6} metalness={0.1} />
      </mesh>

      {/* Capital (Top) */}
      <mesh position={[0, 5.8, 0]}>
        <cylinderGeometry args={[0.6, 0.55, 0.2, 16]} />
        <meshStandardMaterial color={mainColor} roughness={0.7} metalness={0.2} />
      </mesh>
      <RoundedBox args={[1.2, 0.5, 1.2]} position={[0, 6.15, 0]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color={accentColor} roughness={0.7} metalness={0.2} />
      </RoundedBox>
    </group>
  );
}

function Briefcase({ mainColor = "#111111", accentColor = "#c5a059", ...props }: any) {
  return (
    <group {...props}>
      {/* Main Body */}
      <RoundedBox args={[2.5, 1.8, 0.8]} position={[0, 1, 0]} radius={0.15} smoothness={4}>
        <meshStandardMaterial color={mainColor} roughness={0.8} metalness={0.1} />
      </RoundedBox>

      {/* Accent Band (Center Seam) */}
      <RoundedBox args={[2.55, 1.85, 0.1]} position={[0, 1, 0]} radius={0.04} smoothness={4}>
        <meshStandardMaterial color={mainColor} roughness={0.9} metalness={0.1} />
      </RoundedBox>

      {/* Handle Base Connectors */}
      <RoundedBox args={[0.2, 0.1, 0.2]} position={[-0.4, 1.95, 0]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={accentColor} roughness={0.4} metalness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.2, 0.1, 0.2]} position={[0.4, 1.95, 0]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={accentColor} roughness={0.4} metalness={0.8} />
      </RoundedBox>
      
      {/* Handle Bar */}
      <mesh position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 1, 8]} />
        <meshStandardMaterial color={mainColor} roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Handle Sides */}
      <mesh position={[-0.4, 2.1, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.3, 8]} />
        <meshStandardMaterial color={mainColor} roughness={0.8} metalness={0.1} />
      </mesh>
      <mesh position={[0.4, 2.1, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.3, 8]} />
        <meshStandardMaterial color={mainColor} roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Front Locks */}
      <RoundedBox args={[0.25, 0.2, 0.05]} position={[-0.6, 1.7, 0.42]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.25, 0.2, 0.05]} position={[0.6, 1.7, 0.42]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.8} />
      </RoundedBox>

      {/* Back Hinges */}
      <RoundedBox args={[0.25, 0.2, 0.05]} position={[-0.6, 1.7, -0.42]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.25, 0.2, 0.05]} position={[0.6, 1.7, -0.42]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.8} />
      </RoundedBox>
    </group>
  );
}

function LawBook(props: any) {
  const mainColor = "#111111";
  const accentColor = "#c5a059";
  const pageColor = "#e8e5df";

  return (
    <group {...props}>
      {/* Top Cover */}
      <RoundedBox args={[2, 0.05, 3]} position={[0, 0.25, 0]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
      </RoundedBox>
      
      {/* Bottom Cover */}
      <RoundedBox args={[2, 0.05, 3]} position={[0, -0.25, 0]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
      </RoundedBox>
      
      {/* Spine */}
      <RoundedBox args={[0.05, 0.55, 3]} position={[-0.975, 0, 0]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
      </RoundedBox>
      
      {/* Pages */}
      <RoundedBox args={[1.9, 0.45, 2.9]} position={[0.025, 0, 0]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={pageColor} roughness={0.8} />
      </RoundedBox>
      
      {/* Gold Accents on Spine */}
      <RoundedBox args={[0.02, 0.56, 0.1]} position={[-1.01, 0, 0.8]} radius={0.005} smoothness={1}>
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </RoundedBox>
      <RoundedBox args={[0.02, 0.56, 0.1]} position={[-1.01, 0, -0.8]} radius={0.005} smoothness={1}>
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </RoundedBox>
      <RoundedBox args={[0.02, 0.56, 0.1]} position={[-1.01, 0, 0]} radius={0.005} smoothness={1}>
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </RoundedBox>
    </group>
  );
}

function ScaleOfJustice(props: any) {
  const mainColor = "#111111";
  const accentColor = "#c5a059";

  const renderPan = (position: [number, number, number]) => (
    <group position={position}>
      {/* Strings/Chains */}
      <mesh position={[0.4, -1.5, 0]} rotation={[0, 0, 0.26]}>
        <cylinderGeometry args={[0.015, 0.015, 3.1, 8]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[-0.4, -1.5, 0]} rotation={[0, 0, -0.26]}>
        <cylinderGeometry args={[0.015, 0.015, 3.1, 8]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.5, 0.4]} rotation={[0.26, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 3.1, 8]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.5, -0.4]} rotation={[-0.26, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 3.1, 8]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Pan */}
      <mesh position={[0, -3, 0]}>
        <cylinderGeometry args={[0.8, 0.6, 0.15, 32]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Connection hook */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );

  return (
    <group {...props}>
      {/* Base */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.5, 0.4, 32]} />
        <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[1, 1.2, 0.2, 32]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Center Pillar */}
      <mesh position={[0, 2.4, 0]}>
        <cylinderGeometry args={[0.15, 0.25, 4, 16]} />
        <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
      </mesh>
      
      {/* Top Cap / Finial */}
      <mesh position={[0, 4.6, 0]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Crossbeam */}
      <mesh position={[0, 4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 4.6, 16]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Crossbeam end caps */}
      <mesh position={[-2.3, 4, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[2.3, 4, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Left Scale Assembly */}
      {renderPan([-2.2, 4, 0])}

      {/* Right Scale Assembly */}
      {renderPan([2.2, 4, 0])}
    </group>
  );
}

function Gavel(props: any) {
  const groupRef = useRef<THREE.Group>(null);
  const mainColor = "#111111"; 
  const accentColor = "#c5a059"; 

  return (
    <group ref={groupRef} {...props}>
      {/* --- Handle --- */}
      <mesh position={[0, -1.2, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 2.4, 32]} />
        <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.15, 0.08, 0.4, 32]} />
        <meshStandardMaterial color={accentColor} roughness={0.2} metalness={0.8} />
      </mesh>
      <mesh position={[0, -2.2, 0]}>
        <torusGeometry args={[0.13, 0.03, 16, 32]} />
        <meshStandardMaterial color={accentColor} roughness={0.2} metalness={0.8} />
      </mesh>
      <mesh position={[0, -2.4, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.4, 32]} />
        <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, -2.6, 0]}>
        <sphereGeometry args={[0.14, 32, 16]} />
        <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
      </mesh>

      {/* --- Head --- */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.35, 0.35, 1.8, 32]} />
        <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.36, 0.36, 0.4, 32]} />
        <meshStandardMaterial color={accentColor} roughness={0.2} metalness={0.8} />
      </mesh>
      <group position={[0.9, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.38, 0.35, 0.1, 32]} />
          <meshStandardMaterial color={accentColor} roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.3, 0.38, 0.1, 32]} />
          <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
        </mesh>
      </group>
      <group position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.38, 0.35, 0.1, 32]} />
          <meshStandardMaterial color={accentColor} roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.3, 0.38, 0.1, 32]} />
          <meshStandardMaterial color={mainColor} roughness={0.4} metalness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

function LawItem({ 
  initialPosition, 
  scale, 
  initialRotation,
  type 
}: { 
  initialPosition: [number, number, number], 
  scale: number, 
  initialRotation: [number, number, number],
  type: 'gavel' | 'scale' | 'book' | 'pillar' | 'briefcase' | 'pen' | 'scroll'
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetPos = useRef(new THREE.Vector3(...initialPosition));

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    const mouseX = state.pointer.x * 8;
    const mouseY = state.pointer.y * 6;
    
    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    
    const dx = worldPos.x - mouseX;
    const dy = worldPos.y - mouseY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 2.5) {
      const pushStrength = (2.5 - distance) * 0.15;
      targetPos.current.x = initialPosition[0] + (dx / distance) * pushStrength;
      targetPos.current.y = initialPosition[1] + (dy / distance) * pushStrength;
    } else {
      targetPos.current.x = initialPosition[0];
      targetPos.current.y = initialPosition[1];
    }
    
    groupRef.current.position.x += (targetPos.current.x - groupRef.current.position.x) * 0.04;
    groupRef.current.position.y += (targetPos.current.y - groupRef.current.position.y) * 0.04;

    groupRef.current.rotation.x += delta * 0.2;
    groupRef.current.rotation.y += delta * 0.3;
  });

  return (
    <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
      <group ref={groupRef} position={initialPosition} scale={scale} rotation={initialRotation}>
        {type === 'gavel' && <Gavel />}
        {type === 'scale' && <ScaleOfJustice position={[0, -2, 0]} scale={0.5} />}
        {type === 'book' && <LawBook />}
        {type === 'pillar' && <CourthousePillar position={[0, -3, 0]} scale={0.6} />}
        {type === 'briefcase' && <Briefcase />}
        {type === 'pen' && <FountainPen scale={1.2} />}
        {type === 'scroll' && <LawScroll scale={0.8} />}
      </group>
    </Float>
  );
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  
  const items = useMemo(() => {
    // Spheres are completely removed from the ecosystem!
    const types: Array<'gavel' | 'scale' | 'book' | 'pillar' | 'briefcase' | 'pen' | 'scroll'> = 
      ['gavel', 'scale', 'book', 'pillar', 'briefcase', 'pen', 'scroll'];
    
    return Array.from({ length: 24 }).map(() => {
      const type = types[Math.floor(Math.random() * types.length)];
      return {
        position: [
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 10 - 2
        ] as [number, number, number],
        // Dramatically increased base and randomized scale
        scale: 0.35 + Math.random() * 0.40, 
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI] as [number, number, number],
        type
      };
    });
  }, []);

  useFrame((state, delta) => {
    const breath = (Math.sin(state.clock.elapsedTime * 0.4) + 1) / 2; 
    
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.1 + breath * 0.6;
    }
    
    if (lightRef.current) {
      lightRef.current.intensity = 0.5 + breath * 2.0; 
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.04;
      groupRef.current.rotation.x += delta * 0.02;
    }
  });

  return (
    <>
      <ambientLight ref={ambientLightRef} intensity={0.3} />
      <pointLight ref={lightRef} position={[2, 2, 2]} intensity={1.5} color="#ffffff" distance={30} />
      <spotLight position={[-10, -10, -10]} intensity={1} color="#ffffff" />
      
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
        {items.map((props, i) => (
          <LawItem 
            key={i} 
            initialPosition={props.position} 
            scale={props.scale} 
            initialRotation={props.rotation}
            type={props.type}
          />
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
