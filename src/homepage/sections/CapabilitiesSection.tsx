import { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Brain, Globe as GlobeIcon, Zap, BarChart3, ShieldCheck, Rocket } from '../components/icons';

const modules = [
  { icon: Brain, label: 'Semantic Log Analysis', desc: 'Contextual log analysis using BERT-based models for semantic understanding of security events.', color: '#22d3ee' },
  { icon: GlobeIcon, label: 'Global Threat Intel', desc: 'Integration with AbuseIPDB, VirusTotal, and AlienVault OTX for real-time threat feeds.', color: '#3b82f6' },
  { icon: Zap, label: 'Automated Quarantine', desc: 'Proactive defense actions including IP blocking, account isolation, and service quarantine.', color: '#f59e0b' },
  { icon: BarChart3, label: 'Live Dashboard', desc: 'Interactive visualizations with attack trends, risk scores, and active threat monitoring.', color: '#10b981' },
  { icon: ShieldCheck, label: 'Unified Risk Scoring', desc: 'Combines AI anomaly detection with threat intelligence for accurate risk assessment.', color: '#ef4444' },
  { icon: Rocket, label: 'Lightweight Deployment', desc: 'Scalable architecture designed specifically for SMEs and academic environments.', color: '#a855f7' },
];

const gridVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const gridFragmentShader = `
  varying vec2 vUv;
  uniform vec3 uColor;
  void main() {
    float gridX = step(0.95, fract(vUv.x * 20.0));
    float gridY = step(0.95, fract(vUv.y * 20.0));
    float grid = max(gridX, gridY);
    float circle = smoothstep(0.5, 0.2, length(vUv - 0.5));
    float alpha = grid * circle * 0.4;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function HolographicGlobe({ hoveredColor }: { hoveredColor: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const wireMatRef = useRef<THREE.LineBasicMaterial>(null);
  const targetColor = useMemo(() => new THREE.Color(hoveredColor), [hoveredColor]);
  const currentColor = useMemo(() => new THREE.Color('#22d3ee'), []);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += 0.002;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.0005) * 0.1;

    if (wireMatRef.current) {
      currentColor.lerp(targetColor, 0.03);
      wireMatRef.current.color.copy(currentColor);
    }
  });

  const planes = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const rotX = (i / 8) * Math.PI;
      const rotY = i * 0.7;
      return { rotX, rotY };
    });
  }, []);

  return (
    <group ref={groupRef}>
      {/* Outer wireframe sphere */}
      <lineSegments>
        <icosahedronGeometry args={[3, 2]} />
        <lineBasicMaterial
          ref={wireMatRef}
          color="#22d3ee"
          transparent
          opacity={0.2}
        />
      </lineSegments>

      {/* Inner wireframe core */}
      <mesh>
        <icosahedronGeometry args={[2.8, 1]} />
        <meshBasicMaterial
          color="#22d3ee"
          wireframe
          transparent
          opacity={0.05}
        />
      </mesh>

      {/* Grid planes */}
      {planes.map((plane, i) => (
        <mesh key={i} rotation={[plane.rotX, plane.rotY, 0]}>
          <planeGeometry args={[5.5, 5.5]} />
          <shaderMaterial
            vertexShader={gridVertexShader}
            fragmentShader={gridFragmentShader}
            uniforms={{
              uColor: { value: new THREE.Color('#22d3ee') },
            }}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function CapabilitiesSection() {
  const [hoveredIndex, setHoveredIndex] = useState(0);
  const hoveredColor = modules[hoveredIndex]?.color || '#22d3ee';

  return (
    <section id="features" className="relative w-full min-h-screen bg-black py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          className="mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
        >
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Core Capabilities</span>
          <h2 className="mt-3 font-heading text-4xl md:text-5xl font-bold text-white uppercase">
            Global Defense Grid
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
          >
            {modules.map((mod, i) => {
              const Icon = mod.icon;
              const isActive = i === hoveredIndex;
              return (
                <motion.div
                  key={mod.label}
                  className={`p-4 rounded-lg cursor-pointer transition-all duration-300 border ${
                    isActive
                      ? 'glass border-cyan-400/30 glow-cyan'
                      : 'border-transparent hover:border-white/10'
                  }`}
                  onMouseEnter={() => setHoveredIndex(i)}
                  whileHover={{ x: 8 }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${mod.color}15` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: mod.color }} />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-white text-lg">{mod.label}</h3>
                      <p className="text-sm text-zinc-500 mt-1">{mod.desc}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          <motion.div
            className="h-[500px] lg:h-[600px]"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
          >
            <Canvas
              camera={{ position: [0, 0, 10], fov: 45 }}
              gl={{ antialias: true, alpha: true }}
              style={{ background: 'transparent' }}
            >
              <HolographicGlobe hoveredColor={hoveredColor} />
            </Canvas>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
