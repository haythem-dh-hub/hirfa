"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import type { Group } from "three";
import type { Product } from "@/lib/products";
import { PhotoPanel } from "./PhotoPanel";

/** Your product photos, standing in a slowly turning ring. */
function PhotoRing({ products }: { products: Product[] }) {
  const group = useRef<Group>(null);
  const { size } = useThree();
  const wide = size.width / size.height > 1.05;
  const radius = Math.max(2.4, products.length * 0.55);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += dt * 0.25;
    g.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.1 + (wide ? 0 : 1.5);
    g.position.x = wide ? 2.4 : 0;
    g.scale.setScalar(wide ? 1 : 0.7);
    // gentle mouse parallax
    state.camera.position.x += (state.pointer.x * 1.2 - state.camera.position.x) * 0.04;
    state.camera.position.y += (0.6 - state.pointer.y * 0.8 - state.camera.position.y) * 0.04;
    state.camera.lookAt(wide ? 1 : 0, wide ? 0 : 0.8, 0);
  });

  return (
    <group ref={group}>
      {products.map((p, i) => {
        const a = (i / products.length) * Math.PI * 2;
        return (
          <group key={p.id} position={[Math.sin(a) * radius, 0, Math.cos(a) * radius]} rotation={[0, a, 0]}>
            <PhotoPanel src={p.image} neon={p.neon} height={2.2} />
          </group>
        );
      })}
    </group>
  );
}

export default function HeroScene({ products }: { products: Product[] }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0.6, 9.5], fov: 38 }} gl={{ antialias: true, alpha: true }}>
      <fog attach="fog" args={["#04060c", 8, 26]} />
      <hemisphereLight args={["#9fd8ff", "#241209", 0.9]} />
      <pointLight position={[-3, 1, -3]} intensity={60} color="#3df2e0" />
      <pointLight position={[3, -1, -2]} intensity={40} color="#ff9a4d" />
      <gridHelper args={[40, 60, "#3df2e0", "#16365a"]} position={[0, -2.2, 0]} />
      <Suspense fallback={null}>
        <PhotoRing products={products} />
        <Sparkles count={140} scale={[16, 7, 12]} size={2.5} speed={0.25} color="#7fffee" />
      </Suspense>
    </Canvas>
  );
}
