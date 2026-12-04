import { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const VOXEL_COUNT = 1000;
const GRID_SIZE = 10;

function VoxelCPU({ progress }: { progress: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const voxelsRef = useRef<THREE.InstancedMesh>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const voxelPositions = useMemo(() => {
    const positions: { x: number; y: number; z: number }[] = [];
    const step = GRID_SIZE / Math.cbrt(VOXEL_COUNT);
    let i = 0;
    for (let x = -GRID_SIZE / 2; x < GRID_SIZE / 2 && i < VOXEL_COUNT; x += step) {
      for (let y = -GRID_SIZE / 4; y < GRID_SIZE / 4 && i < VOXEL_COUNT; y += step) {
        for (let z = -GRID_SIZE / 2; z < GRID_SIZE / 2 && i < VOXEL_COUNT; z += step) {
          if (Math.random() > 0.3) {
            positions.push({ x, y, z });
            i++;
          }
        }
      }
    }
    return positions;
  }, []);

  useFrame((state) => {
    if (!groupRef.current || !voxelsRef.current || !shellRef.current || !lightRef.current) return;

    const p = Math.max(0, Math.min(1, progress));

    // Phase 1: Shell opacity (0-0.3)
    const shellOpacity = p < 0.3 ? 1 - p / 0.3 : 0;
    (shellRef.current.material as THREE.MeshBasicMaterial).opacity = shellOpacity;

    // Phase 2: Voxels from center to grid (0.3-0.6)
    // Phase 3: Explosion (0.6-1.0)
    const voxelPhase = p < 0.3 ? 0 : p < 0.6 ? (p - 0.3) / 0.3 : 1;
    const explosionFactor = p < 0.6 ? 1 : 1 + (p - 0.6) / 0.4 * 1.5;

    for (let i = 0; i < voxelPositions.length; i++) {
      const pos = voxelPositions[i];
      const targetX = pos.x * explosionFactor;
      const targetY = pos.y * explosionFactor;
      const targetZ = pos.z * explosionFactor;

      const currentX = targetX * voxelPhase;
      const currentY = targetY * voxelPhase;
      const currentZ = targetZ * voxelPhase;

      dummy.position.set(currentX, currentY, currentZ);

      const rotAmount = p > 0.6 ? (p - 0.6) * 5 : 0;
      dummy.rotation.set(
        rotAmount * Math.sin(i * 0.1),
        rotAmount * Math.cos(i * 0.1),
        rotAmount * Math.sin(i * 0.05)
      );

      const scale = voxelPhase > 0.1 ? 0.08 : 0;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      voxelsRef.current.setMatrixAt(i, dummy.matrix);
    }

    voxelsRef.current.instanceMatrix.needsUpdate = true;

    // Light color transition
    const colorT = p < 0.3 ? 0 : p < 0.6 ? (p - 0.3) / 0.3 : 1;
    const startColor = new THREE.Color('#3b82f6');
    const endColor = new THREE.Color('#22d3ee');
    lightRef.current.color.lerpColors(startColor, endColor, colorT);
    lightRef.current.intensity = 0.5 + colorT * 1.5;

    // Group rotation
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.1 + p * Math.PI;
  });

  return (
    <group ref={groupRef}>
      {/* CPU Shell */}
      <mesh ref={shellRef}>
        <boxGeometry args={[GRID_SIZE, GRID_SIZE / 2, GRID_SIZE]} />
        <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={1} />
      </mesh>

      {/* Voxels */}
      <instancedMesh ref={voxelsRef} args={[undefined, undefined, VOXEL_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.8} />
      </instancedMesh>

      {/* Point light */}
      <pointLight ref={lightRef} position={[0, 0, 0]} intensity={0.5} color="#3b82f6" distance={20} />
    </group>
  );
}

const capabilityCards = [
  {
    title: 'Data Collection',
    subtitle: 'COLLECTION LAYER',
    desc: 'Multi-source log ingestion from firewalls, endpoints, and cloud services at 1.2k EPS.',
    icon: '01',
    color: '#3b82f6',
    position: 'top-[15%] left-[5%]',
  },
  {
    title: 'AI Engine',
    subtitle: 'BERT / LOGBERT',
    desc: 'Transformer-based semantic analysis with 99.2% detection accuracy and <0.8% false positives.',
    icon: '02',
    color: '#22d3ee',
    position: 'top-[15%] right-[5%]',
  },
  {
    title: 'Rule Processing',
    subtitle: 'RULES ENGINE',
    desc: '156+ active detection rules with real-time correlation and automated response triggers.',
    icon: '03',
    color: '#f59e0b',
    position: 'bottom-[15%] left-[5%]',
  },
  {
    title: 'Live Dashboard',
    subtitle: 'VISUALIZATION',
    desc: 'Interactive real-time dashboard with attack trends, risk scores, and threat mapping.',
    icon: '04',
    color: '#10b981',
    position: 'bottom-[15%] right-[5%]',
  },
];

export default function ArchitectureSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!sectionRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: '+=300%',
      pin: true,
      scrub: 1,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="relative w-full h-screen bg-black overflow-hidden"
    >
      {/* Section header */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 text-center">
        <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">System Architecture</span>
        <h2 className="mt-2 font-heading text-3xl md:text-4xl font-bold text-white uppercase">
          Core Stack Reveal
        </h2>
      </div>

      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <Canvas
          camera={{ position: [0, 0, 18], fov: 50 }}
          gl={{ antialias: true, alpha: true }}
        >
          <VoxelCPU progress={scrollProgress} />
          <ambientLight intensity={0.2} />
        </Canvas>
      </div>

      {/* Flying capability cards */}
      <div className="absolute inset-0 pointer-events-none">
        {capabilityCards.map((card) => {
          const cardProgress = Math.max(0, Math.min(1, (scrollProgress - 0.5) * 3));

          return (
            <motion.div
              key={card.title}
              className={`absolute ${card.position} pointer-events-auto`}
              style={{
                opacity: cardProgress,
                transform: `translateZ(${(1 - cardProgress) * -500}px) scale(${0.5 + cardProgress * 0.5})`,
              }}
            >
              <div
                className="glass rounded-xl p-5 max-w-[240px] border-l-2"
                style={{ borderLeftColor: card.color }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="text-2xl font-bold font-heading"
                    style={{ color: card.color }}
                  >
                    {card.icon}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">
                    {card.subtitle}
                  </span>
                </div>
                <h3 className="font-heading font-semibold text-white mb-1">{card.title}</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">{card.desc}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Progress indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20">
        <div className="w-48 h-1 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-cyan-400 rounded-full"
            style={{ width: `${scrollProgress * 100}%` }}
          />
        </div>
        <div className="text-center mt-2 text-[10px] font-mono text-zinc-600 uppercase">
          Scroll to disassemble
        </div>
      </div>
    </section>
  );
}
