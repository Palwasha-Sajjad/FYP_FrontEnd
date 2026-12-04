import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';

const techItems = [
  { name: 'Python', color: '#3b82f6' },
  { name: 'Flask', color: '#ffffff' },
  { name: 'PostgreSQL', color: '#3b82f6' },
  { name: 'BERT / LogBERT', color: '#f59e0b' },
  { name: 'React.js', color: '#22d3ee' },
  { name: 'Plotly.js', color: '#a855f7' },
];

const archModules = [
  'Data Collection', 'Data Storage', 'Rule Engine', 'Threat Analysis',
  'AI Detection', 'Risk Scoring', 'Response System', 'Dashboard', 'Notifications',
];

function FloatingSpheres() {
  const groupRef = useRef<THREE.Group>(null);

  const spheres = useMemo(() => {
    return techItems.map((item, i) => {
      const angle = (i / techItems.length) * Math.PI * 2;
      const radius = 3 + Math.random() * 1;
      return {
        ...item,
        x: Math.cos(angle) * radius,
        y: (Math.random() - 0.5) * 3,
        z: Math.sin(angle) * radius,
        phase: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.5,
      };
    });
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;

    groupRef.current.children.forEach((child, i) => {
      const s = spheres[i];
      child.position.y = s.y + Math.sin(time * s.speed + s.phase) * 0.5;
      child.rotation.y = time * 0.2;
      child.rotation.x = time * 0.1;
    });

    groupRef.current.rotation.y = time * 0.05;
  });

  return (
    <group ref={groupRef}>
      {spheres.map((sphere, i) => (
        <mesh key={i} position={[sphere.x, sphere.y, sphere.z]}>
          <sphereGeometry args={[0.4, 32, 32]} />
          <meshStandardMaterial
            color={sphere.color}
            emissive={sphere.color}
            emissiveIntensity={0.5}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function TechSection() {
  return (
    <section id="tech" className="relative w-full bg-black py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
        >
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Technology Stack</span>
          <h2 className="mt-3 font-heading text-4xl md:text-5xl font-bold text-white uppercase">
            Built with Modern Technologies
          </h2>
        </motion.div>

        {/* 3D Floating Tech Spheres */}
        <motion.div
          className="h-[300px] md:h-[400px] mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <Canvas
            camera={{ position: [0, 0, 10], fov: 50 }}
            gl={{ antialias: true, alpha: true }}
          >
            <FloatingSpheres />
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
          </Canvas>
        </motion.div>

        {/* Tech tags */}
        <motion.div
          className="flex flex-wrap justify-center gap-3 mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {techItems.map((tech, i) => (
            <motion.span
              key={tech.name}
              className="px-5 py-2.5 rounded-lg glass text-sm font-mono text-zinc-300 border border-white/10 hover:border-cyan-400/50 transition-colors cursor-default"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.05, borderColor: tech.color }}
            >
              {tech.name}
            </motion.span>
          ))}
        </motion.div>

        {/* Architecture modules */}
        <motion.div
          className="rounded-2xl p-8 md:p-12 border border-white/10 bg-zinc-950/50"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h3 className="text-center text-xs font-mono text-zinc-500 uppercase tracking-widest mb-8">
            System Architecture Modules
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {archModules.map((mod, i) => (
              <motion.div
                key={mod}
                className="px-4 py-3 rounded-lg bg-zinc-900/80 border border-white/5 text-center text-sm font-mono text-zinc-400 hover:border-cyan-400/30 hover:text-cyan-400 transition-all cursor-default"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -2 }}
              >
                {mod}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
