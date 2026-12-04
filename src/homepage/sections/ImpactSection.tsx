import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';

const BURST_COUNT = 8000;

const burstVertexShader = `
  attribute float randomAngle;
  attribute float colorType;
  attribute vec3 basePosition;
  uniform float uTime;
  varying float vColorType;
  varying float vAlpha;

  void main() {
    vColorType = colorType;
    float expansion = 1.0 + sin(uTime * 0.5 + randomAngle) * 0.8;
    vec3 pos = basePosition * expansion;
    vAlpha = 0.4 + 0.6 * sin(uTime * 0.3 + randomAngle);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (2.0 + colorType) * (1.0 + 0.5 * sin(uTime + randomAngle));
  }
`;

const burstFragmentShader = `
  varying float vColorType;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float alpha = (1.0 - dist * 2.0) * vAlpha;

    vec3 color;
    if (vColorType < 0.5) {
      color = vec3(0.937, 0.267, 0.267); // Critical red
    } else if (vColorType < 1.5) {
      color = vec3(0.961, 0.616, 0.043); // High amber
    } else {
      color = vec3(0.063, 0.725, 0.506); // Clear green
    }

    gl_FragColor = vec4(color, alpha);
  }
`;

function DataBurst() {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { basePositions, randomAngles, colorTypes } = useMemo(() => {
    const bp = new Float32Array(BURST_COUNT * 3);
    const ra = new Float32Array(BURST_COUNT);
    const ct = new Float32Array(BURST_COUNT);

    for (let i = 0; i < BURST_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r = 1 + Math.random() * 2.5;
      bp[i * 3] = r * Math.cos(theta);
      bp[i * 3 + 1] = (Math.random() - 0.5) * 5;
      bp[i * 3 + 2] = r * Math.sin(theta);
      ra[i] = Math.random() * Math.PI * 2;
      ct[i] = Math.floor(Math.random() * 3);
    }

    return { basePositions: bp, randomAngles: ra, colorTypes: ct };
  }, []);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.001;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[basePositions, 3]} />
        <bufferAttribute attach="attributes-basePosition" args={[basePositions, 3]} />
        <bufferAttribute attach="attributes-randomAngle" args={[randomAngles, 1]} />
        <bufferAttribute attach="attributes-colorType" args={[colorTypes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={burstVertexShader}
        fragmentShader={burstFragmentShader}
        uniforms={{
          uTime: { value: 0 },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

const metrics = [
  { label: 'THREATS BLOCKED', value: '1.2M+', color: '#ef4444' },
  { label: 'RESPONSE TIME', value: '0.8ms', color: '#22d3ee' },
  { label: 'UPTIME SLA', value: '99.99%', color: '#10b981' },
  { label: 'FALSE POSITIVE', value: '<0.8%', color: '#f59e0b' },
];

export default function ImpactSection() {
  return (
    <section className="relative w-full min-h-screen bg-black py-24 overflow-hidden">
      {/* Background code lines */}
      <div className="absolute inset-0 opacity-5 overflow-hidden pointer-events-none">
        <div className="font-mono text-xs text-emerald-400 whitespace-pre leading-relaxed p-8">
          {`{"timestamp":"2025-01-15T10:23:45Z","level":"ALERT","event":"brute_force_detected","source_ip":"192.168.1.45","severity":"high","action":"ip_blocked"}
{"timestamp":"2025-01-15T10:23:46Z","level":"INFO","event":"log_ingested","source":"firewall","eps":1200,"buffer":0.02}
{"timestamp":"2025-01-15T10:23:47Z","level":"WARNING","event":"anomaly_score_spike","module":"bert_engine","score":0.89,"threshold":0.75}
{"timestamp":"2025-01-15T10:23:48Z","level":"ALERT","event":"malware_signature","file_hash":"a3f5c8...","action":"quarantine"}
{"timestamp":"2025-01-15T10:23:49Z","level":"INFO","event":"threat_intel_sync","sources":["abuseipdb","virustotal","otx"],"rules_updated":3}
{"timestamp":"2025-01-15T10:23:50Z","level":"CRITICAL","event":"lateral_movement","source_ip":"10.0.0.15","target":"dc01","action":"isolation"}
{"timestamp":"2025-01-15T10:23:51Z","level":"INFO","event":"dashboard_update","active_alerts":12,"resolved":1567,"trend":"stable"}
{"timestamp":"2025-01-15T10:23:52Z","level":"ALERT","event":"brute_force_detected","source_ip":"203.0.113.7","severity":"high","action":"ip_blocked"}`}
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
        >
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Impact Metrics</span>
          <h2 className="mt-3 font-heading text-4xl md:text-5xl font-bold text-white uppercase">
            Kinetic Threat Visualizer
          </h2>
        </motion.div>

        <div className="relative h-[500px] md:h-[600px]">
          <Canvas
            camera={{ position: [0, 0, 10], fov: 50 }}
            gl={{ antialias: true, alpha: true }}
            style={{ background: 'transparent' }}
          >
            <DataBurst />
          </Canvas>

          {/* Floating metric cards */}
          <div className="absolute inset-0 pointer-events-none">
            {metrics.map((metric, i) => {
              const positions = [
                'top-[10%] left-[5%]',
                'top-[15%] right-[5%]',
                'bottom-[15%] left-[8%]',
                'bottom-[10%] right-[8%]',
              ];
              return (
                <motion.div
                  key={metric.label}
                  className={`absolute ${positions[i]} pointer-events-auto`}
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.15, duration: 0.5 }}
                >
                  <div className="glass rounded-xl p-4 md:p-6 min-w-[140px]">
                    <div
                      className="text-2xl md:text-3xl font-bold font-heading"
                      style={{ color: metric.color, textShadow: `0 0 20px ${metric.color}40` }}
                    >
                      {metric.value}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mt-1">
                      {metric.label}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
