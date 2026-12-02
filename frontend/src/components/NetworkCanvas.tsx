import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

const ParticleSwarm = (props: any) => {
  const ref = useRef<THREE.Points | null>(null);
  
  const sphere = useMemo(() => {
    const points = new Float32Array(5000 * 3);
    for (let i = 0; i < 5000; i++) {
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos((Math.random() * 2) - 1);
      const r = Math.cbrt(Math.random()) * 2.5; 
      
      points[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      points[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      points[i * 3 + 2] = r * Math.cos(phi);
    }
    return points;
  }, []);

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.x -= delta / 20;
      ref.current.rotation.y -= delta / 30;
    }
    // Subtle parallax effect on scroll
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, -(window.scrollY * 0.0005), 0.1);
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled={false} {...props}>
        <PointMaterial
          transparent
          color="#66FCF1"
          size={0.015}
          sizeAttenuation={true}
          depthWrite={false}
          toneMapped={false}
        />
      </Points>
    </group>
  );
};

export const NetworkCanvas = () => {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-80" style={{ height: '100vh', position: 'fixed' }}>
      <Canvas camera={{ position: [0, 0, 2] }}>
        <ParticleSwarm />
        <EffectComposer>
          <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={2.0} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};
