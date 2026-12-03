"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Sparkles } from "@react-three/drei";
import type { Group } from "three";
import type { Product } from "@/lib/products";
import { PhotoPanel } from "./PhotoPanel";
import { ModelStage } from "./ModelStage";

function Sway({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.6) * 0.35;
  });
  return <group ref={ref}>{children}</group>;
}

/**
 * The 3D stage for one product.
 * - If the product has a .glb, the model is shown and can be orbited fully.
 * - Otherwise the real photo is mounted on a glowing slab that sways and can be dragged.
 */
export default function ProductScene({ product, large = false }: { product: Product; large?: boolean }) {
  const hasModel = Boolean(product.model);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.3, large ? 6.4 : 7], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
    >
      <hemisphereLight args={["#9fd8ff", "#241209", 0.9]} />
      <directionalLight position={[2.5, 3.5, 4]} intensity={1.2} />
      <pointLight position={[-3, 1.2, -2.5]} intensity={40} color={product.neon} />
      <pointLight position={[3, -1, 3]} intensity={12} />

      <Suspense fallback={null}>
        {hasModel ? (
          <ModelStage url={product.model!} />
        ) : (
          <Float speed={1.6} rotationIntensity={0.15} floatIntensity={0.5}>
            <Sway>
              <PhotoPanel src={product.image} neon={product.neon} height={large ? 3 : 2.6} />
            </Sway>
          </Float>
        )}
        <Sparkles count={large ? 40 : 18} scale={[5, 4, 3]} size={2} speed={0.3} color={product.neon} />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate={hasModel}
        autoRotateSpeed={1.4}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}
        {...(hasModel ? {} : { minAzimuthAngle: -1.1, maxAzimuthAngle: 1.1 })}
      />
    </Canvas>
  );
}
