import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Cpu, Gauge, Lock } from '../components/icons';

const specGroups = [
  {
    icon: Cpu,
    title: 'AI & Detection Engine',
    color: '#22d3ee',
    specs: [
      { name: 'AI Model', value: 'BERT / LogBERT' },
      { name: 'Detection Accuracy', value: '99.2%' },
      { name: 'False Positive Rate', value: '< 0.8%' },
      { name: 'Context Analysis', value: 'Semantic' },
      { name: 'Anomaly Detection', value: 'Real-Time' },
    ],
  },
  {
    icon: Gauge,
    title: 'Performance & Scale',
    color: '#10b981',
    specs: [
      { name: 'Log Processing', value: '1.2k EPS' },
      { name: 'Response Time', value: '1.8s Avg' },
      { name: 'Active Rules', value: '156+' },
      { name: 'Threat Feeds', value: '3+ Sources' },
      { name: 'Uptime SLA', value: '99.99%' },
    ],
  },
  {
    icon: Lock,
    title: 'Security & Compliance',
    color: '#3b82f6',
    specs: [
      { name: 'Encryption', value: 'AES-256' },
      { name: 'Compliance', value: 'GDPR Ready' },
      { name: 'Deployment', value: 'On-Prem/Cloud' },
      { name: 'Open Source', value: '100% Free' },
      { name: 'Support', value: '24/7 Community' },
    ],
  },
];

function FloatingCubes() {
  const groupRef = useRef<THREE.Group>(null);

  const cubes = useMemo(() => {
    return Array.from({ length: 20 }, () => ({
      x: (Math.random() - 0.5) * 20,
      y: (Math.random() - 0.5) * 10,
      z: (Math.random() - 0.5) * 10 - 5,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      phase: Math.random() * Math.PI * 2,
      scale: 0.1 + Math.random() * 0.2,
      color: ['#22d3ee', '#3b82f6', '#10b981', '#f59e0b'][Math.floor(Math.random() * 4)],
    }));
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;

    groupRef.current.children.forEach((child, idx) => {
      const cube = cubes[idx];
      child.position.y = cube.y + Math.sin(time * 0.5 + cube.phase) * 0.3;
      child.rotation.x += cube.rotSpeed;
      child.rotation.y += cube.rotSpeed;
    });
  });

  return (
    <group ref={groupRef}>
      {cubes.map((cube, i) => (
        <mesh key={i} position={[cube.x, cube.y, cube.z]} scale={cube.scale}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color={cube.color} wireframe transparent opacity={0.3} />
        </mesh>
      ))}
    </group>
  );
}

export default function SpecsSection() {
  return (
    <section className="relative w-full bg-black py-24 overflow-hidden">
      {/* Background 3D cubes */}
      <div className="absolute inset-0 opacity-30">
        <Canvas
          camera={{ position: [0, 0, 15], fov: 60 }}
          gl={{ antialias: true, alpha: true }}
        >
          <FloatingCubes />
        </Canvas>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
        >
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Specifications</span>
          <h2 className="mt-3 font-heading text-4xl md:text-5xl font-bold text-white uppercase">
            Technical Specifications
          </h2>
          <p className="mt-4 text-zinc-500 max-w-lg mx-auto">
            Enterprise-grade security capabilities packaged for SMEs and academic environments.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {specGroups.map((group, gi) => {
            const Icon = group.icon;
            return (
              <motion.div
                key={group.title}
                className="glass rounded-2xl p-6 border border-white/10 hover:border-cyan-400/20 transition-all"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: gi * 0.15 }}
                whileHover={{ y: -4 }}
              >
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${group.color}15` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: group.color }} />
                  </div>
                  <h3 className="font-heading font-semibold text-white">{group.title}</h3>
                </div>

                <div className="space-y-4">
                  {group.specs.map((spec) => (
                    <div key={spec.name} className="flex justify-between items-center">
                      <span className="text-sm text-zinc-500">{spec.name}</span>
                      <span className="text-sm font-mono font-semibold text-white">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
