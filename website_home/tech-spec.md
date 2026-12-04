# IntelSOC - Technical Specification

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^19.1 | UI framework |
| react-dom | ^19.1 | DOM renderer |
| three | ^0.175 | 3D engine |
| @react-three/fiber | ^9.1 | React renderer for Three.js |
| @react-three/drei | ^10.0 | Helpers (OrbitControls, Text, etc.) |
| framer-motion | ^12.9 | Scroll-driven animations, DOM transitions |
| gsap | ^3.13 | Core animation engine |
| clsx | ^2.1 | Conditional classnames |
| tailwind-merge | ^3.2 | Merge Tailwind classes |
| lucide-react | ^0.503 | Icon library |
| @fontsource/space-grotesk | ^5.2 | Heading font |
| @fontsource/jetbrains-mono | ^5.2 | Mono font |

## Component Inventory

### Layout (shared)
- `Navigation` — Minimal top bar with liquid-glass pill buttons
- `CustomCursor` — Minimal dot cursor that expands on 3D hover

### Sections
- `HeroSection` — Fullscreen black, NeuralParticleFlow + title
- `CapabilitiesSection` — Split screen, HolographicGlobe + defense module list
- `ImpactSection` — KineticDataBurst + metric cards
- `ArchitectureSection` — Scroll-pinned CoreStackReveal + flying cards
- `FooterSection` — Terminal-style grid links + CTA

### 3D Components
- `NeuralParticleFlow` — 50k instanced particles with velocity-based color
- `HolographicGlobe` — Icosahedron wireframe + shader planes
- `KineticDataBurst` — 10k particles in cylindrical explosion
- `CoreStackReveal` — Scroll-driven CPU shatter + voxel reassembly

### Reusable
- `GlassCard` — Glassmorphic card wrapper
- `MetricCard` — Animated counter card
- `DefenseModuleItem` — Hover-activated list item

## Animation Implementation

| Animation | Library | Implementation Approach |
|-----------|---------|------------------------|
| Neural Particle Flow (50k particles) | Three.js + custom update loop | InstancedMesh with per-frame position/color update in useFrame |
| Motion Trails | Canvas 2D composite | Offscreen trailCanvas with fade overlay each frame |
| Holographic Globe | Three.js + custom ShaderMaterial | IcosahedronGeometry + 8 PlaneGeometry with grid shader |
| Globe Color Shift | Three.js | Transition wireframe color on hover via lerp in useFrame |
| Kinetic Data Burst | Three.js + custom ShaderMaterial | Points with polar coordinate distribution, time-driven expansion in vertex shader |
| Core Stack Reveal | Three.js + GSAP ScrollTrigger | Timeline: BoxGeometry opacity → 1000 Box meshes center→grid → explosion; synchronized with Framer Motion cards |
| Scroll Pinning | GSAP ScrollTrigger | pin: true, scrub: true, end: "+=300%" |
| DOM Cards Fly-in | Framer Motion | useScroll + useTransform for z-depth translation |
| Navigation Hover | CSS | backdrop-filter + transition |
| Custom Cursor | Framer Motion | motion.div following mouse position |

## State & Logic

- **Scroll Progress**: Single GSAP ScrollTrigger instance drives both 3D scene and DOM overlay via onUpdate callback
- **Globe Interaction**: React state (hoveredModule) triggers color transition in useFrame via lerp
- **Cursor Tracking**: Global mousemove listener, context provider for cursor state (hovering3D boolean)

## Other Key Decisions

- **Canvas Strategy**: Single R3F Canvas spanning the full page, with section components unmounting/mounting their scenes. HTML overlays for text content.
- **Hero Particle Rendering**: InstancedMesh (not Points) for 50k particles to allow per-particle scale/rotation. Trail effect via separate Canvas 2D layer composited on top.
- **Architecture Section**: Two-layer approach — R3F canvas for 3D voxels, absolute-positioned Framer Motion divs for capability cards. Both driven by same scroll progress ref.
