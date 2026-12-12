'use client';

import { Canvas } from '@react-three/fiber';
import { Float, RoundedBox, Sphere, Cylinder } from '@react-three/drei';

function PaletteObject() {
  return (
    <group rotation={[-0.12, -0.35, -0.16]}>
      <Float speed={1.05} rotationIntensity={0.18} floatIntensity={0.28}>
        <RoundedBox args={[2.1, 1.55, 0.18]} radius={0.38} smoothness={8} rotation={[0.06, 0, -0.12]}>
          <meshStandardMaterial color="#E7D8C2" roughness={0.72} />
        </RoundedBox>
        <Sphere args={[0.27, 32, 32]} position={[-0.63, 0.42, 0.16]} scale={[1.05, 0.9, 0.42]}><meshStandardMaterial color="#C85B3D" roughness={0.4} /></Sphere>
        <Sphere args={[0.25, 32, 32]} position={[-0.03, 0.47, 0.16]} scale={[1.05, 0.9, 0.42]}><meshStandardMaterial color="#D5A441" roughness={0.42} /></Sphere>
        <Sphere args={[0.25, 32, 32]} position={[0.57, 0.36, 0.16]} scale={[1.05, 0.9, 0.42]}><meshStandardMaterial color="#55725A" roughness={0.42} /></Sphere>
        <Sphere args={[0.25, 32, 32]} position={[-0.49, -0.18, 0.16]} scale={[1.05, 0.9, 0.42]}><meshStandardMaterial color="#4F6C8B" roughness={0.42} /></Sphere>
        <Sphere args={[0.25, 32, 32]} position={[0.15, -0.28, 0.16]} scale={[1.05, 0.9, 0.42]}><meshStandardMaterial color="#A66B82" roughness={0.42} /></Sphere>
        <Cylinder args={[0.055, 0.07, 1.85, 20]} position={[1.18, -0.05, 0.28]} rotation={[0.1, 0.12, -0.74]}>
          <meshStandardMaterial color="#B78B55" metalness={0.42} roughness={0.3} />
        </Cylinder>
        <Cylinder args={[0.09, 0.035, 0.28, 20]} position={[1.77, -0.62, 0.32]} rotation={[0.1, 0.12, -0.74]}>
          <meshStandardMaterial color="#C85B3D" roughness={0.58} />
        </Cylinder>
      </Float>
    </group>
  );
}

export default function ThreeShowcase() {
  return (
    <div className="three-showcase" aria-label="Floating 3D artist palette">
      <Canvas camera={{ position: [0, 0, 4.6], fov: 40 }} dpr={[1, 1.4]}>
        <ambientLight intensity={1.35} />
        <directionalLight position={[4, 5, 5]} intensity={2.2} color="#FFF4DF" />
        <pointLight position={[-3, -2, 2]} color="#D5A441" intensity={2.5} />
        <PaletteObject />
      </Canvas>
    </div>
  );
}
