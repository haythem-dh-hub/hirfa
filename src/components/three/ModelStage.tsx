"use client";

import { Bounds, Center, useGLTF } from "@react-three/drei";

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

/** Auto-fits any .glb into view, centred. */
export function ModelStage({ url }: { url: string }) {
  return (
    <Bounds fit clip observe margin={1.3}>
      <Center>
        <Model url={url} />
      </Center>
    </Bounds>
  );
}
