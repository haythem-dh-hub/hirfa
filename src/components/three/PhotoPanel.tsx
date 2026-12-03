"use client";

import { Edges, useTexture } from "@react-three/drei";

type Props = {
  src: string;
  neon: string;
  /** Height of the panel in scene units. Width follows the photo's aspect ratio. */
  height?: number;
};

/**
 * A real product photo mounted on a thin slab with a glowing edge.
 * This is what turns an ordinary photo into a 3D object you can turn around.
 */
export function PhotoPanel({ src, neon, height = 2.6 }: Props) {
  const tex = useTexture(src);
  const img = tex.image as { width?: number; height?: number } | undefined;
  const aspect = img?.width && img?.height ? img.width / img.height : 0.8;
  const w = Math.min(height * aspect, 3.4);

  return (
    <group>
      <mesh>
        <boxGeometry args={[w, height, 0.07]} />
        <meshStandardMaterial color="#0a1224" metalness={0.6} roughness={0.35} />
        <Edges color={neon} threshold={15} />
      </mesh>
      <mesh position={[0, 0, 0.037]}>
        <planeGeometry args={[w * 0.95, height * 0.95]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.037]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[w * 0.95, height * 0.95]} />
        <meshBasicMaterial map={tex} toneMapped={false} color="#556" />
      </mesh>
    </group>
  );
}
