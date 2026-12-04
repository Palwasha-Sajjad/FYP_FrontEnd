import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';

const PARTICLE_COUNT = 15000;

function NeuralParticles() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colors = useMemo(() => new Float32Array(PARTICLE_COUNT * 3), []);

  const particleData = useMemo(() => {
    const data = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      data.push({
        t: i * 0.005,
        speed: 0.5 + Math.random() * 1.5,
        spreadY: (Math.random() - 0.5) * 0.15,
        spreadZ: (Math.random() - 0.5) * 0.1,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return data;
  }, []);

  const color1 = useMemo(() => new THREE.Color('#3b82f6'), []);
  const color2 = useMemo(() => new THREE.Color('#10b981'), []);
  const color3 = useMemo(() => new THREE.Color('#22d3ee'), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const pd = particleData[i];
      const t = pd.t + time * 0.02 * pd.speed;

      const x = ((t * 0.3) % 14) - 7;
      const z = Math.sin(pd.t * 3 + time * 0.3) * 1.5 + pd.spreadZ;
      const y = Math.sin(pd.t * 2 + time * 0.2) * 0.8 + pd.spreadY;

      const scale = 0.3 + Math.abs(Math.sin(pd.t + time * 0.5)) * 1.2;

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(scale * 0.02);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);

      const scaleNorm = scale / 1.5;
      if (scaleNorm > 0.7) {
        tempColor.copy(color3);
      } else if (scaleNorm > 0.4) {
        tempColor.lerpColors(color1, color2, scaleNorm);
      } else {
        tempColor.copy(color1);
      }
      tempColor.toArray(colors, i * 3);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    meshRef.current.instanceColor!.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PARTICLE_COUNT]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
      <instancedBufferAttribute
        attach="instanceColor"
        args={[colors, 3]}
      />
    </instancedMesh>
  );
}

function StarField() {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(2000 * 3);
    const vel = new Float32Array(2000);
    for (let i = 0; i < 2000; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 5;
      vel[i] = 0.5 + Math.random() * 3;
    }
    return [pos, vel];
  }, []);

  useFrame(() => {
    if (!pointsRef.current) return;
    const posArray = pointsRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < 2000; i++) {
      posArray[i * 3] += velocities[i] * 0.003;
      if (posArray[i * 3] > 20) {
        posArray[i * 3] = -20;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        color="#ffffff"
        transparent
        opacity={0.4}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function AnimatedCounter({ target, suffix = '', decimals = 0 }: { target: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let current = 0;
    const increment = target / 120;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = current.toFixed(decimals) + suffix;
    }, 16);
    return () => clearInterval(timer);
  }, [target, suffix, decimals]);

  return <span ref={ref}>0{suffix}</span>;
}

export default function HeroSection() {
  return (
    <section className="relative w-full h-screen bg-black overflow-hidden">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
      >
        <NeuralParticles />
        <StarField />
        <ambientLight intensity={0.5} />
      </Canvas>

      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6">
        <motion.div
          className="flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">System Operational</span>
        </motion.div>

        <motion.h1
          className="font-heading text-5xl md:text-7xl lg:text-8xl font-bold text-center uppercase tracking-tight leading-none"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <span className="text-white">Intelligence</span>
          <br />
          <span className="text-cyan-400 text-glow-cyan">At The Edge</span>
        </motion.h1>

        <motion.p
          className="mt-6 text-sm md:text-base font-mono text-zinc-500 text-center uppercase tracking-widest max-w-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          AI-Driven Threat Detection // Real-Time Response
        </motion.p>

        <motion.div
          className="mt-10 flex gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.6 }}
        >
          <button className="px-6 py-3 bg-cyan-400 text-black font-semibold text-sm rounded hover:bg-cyan-300 transition-colors uppercase tracking-wider">
            Start Free Trial
          </button>
          <button className="px-6 py-3 glass text-white font-semibold text-sm rounded hover:bg-white/10 transition-colors uppercase tracking-wider">
            View Demo
          </button>
        </motion.div>

        <motion.div
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold font-heading text-white">
              <AnimatedCounter target={1247} suffix="+" />
            </div>
            <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mt-1">Threats Blocked</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold font-heading text-white">
              <AnimatedCounter target={99.2} suffix="%" decimals={1} />
            </div>
            <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mt-1">AI Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold font-heading text-cyan-400 text-glow-cyan">
              <AnimatedCounter target={1.8} suffix="s" decimals={1} />
            </div>
            <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mt-1">Response Time</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold font-heading text-white">
              <AnimatedCounter target={156} />
            </div>
            <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mt-1">Active Rules</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
