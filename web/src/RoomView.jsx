import React, { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment } from "@react-three/drei";
import * as THREE from "three";

function Furniture({ item }) {
  const { scene } = useGLTF(item.glb_url);
  const cloned = useMemo(() => scene.clone(true), [scene]);

  const [x = 0, y = 0, z = 0] = item.position || [0, 0, 0];
  const rotY = ((item.rotation_deg || 0) * Math.PI) / 180;

  // GLB 실제 bbox → 바닥이 y=0에 오도록, xz 중심을 원점에 맞춤
  const { offset } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(cloned);
    const center = box.getCenter(new THREE.Vector3());
    return {
      offset: [-center.x, -box.min.y, -center.z], // xz 중심, y 바닥
    };
  }, [cloned]);

  return (
    <group position={[x, y, z]} rotation={[0, rotY, 0]}>
      <primitive object={cloned} position={offset} />
    </group>
  );
}

function Room({ width, depth, height }) {
  const cx = width / 2;
  const cz = depth / 2;

  return (
    <group>
      <mesh
        position={[cx, 0, cz]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#e8e0d5" />
      </mesh>

      <mesh position={[cx, height / 2, 0]} receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#f5f5f2" />
      </mesh>

      <mesh
        position={[0, height / 2, cz]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial color="#eeeee9" />
      </mesh>

      <mesh
        position={[width, height / 2, cz]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial color="#eeeee9" />
      </mesh>
    </group>
  );
}

export default function RoomView({ scene }) {
  if (!scene?.room) {
    return null;
  }

  const room = scene.room;
  const furniture = Array.isArray(scene.furniture) ? scene.furniture : [];

  const cx = room.width / 2;
  const cz = room.depth / 2;

  return (
    <div className="room-viewer">
      <Canvas
        shadows
        camera={{
          position: [cx, room.height * 1.3, room.depth * 1.7],
          fov: 50,
        }}
      >
        <ambientLight intensity={0.7} />

        <directionalLight
          position={[cx, room.height * 2.5, cz + room.depth]}
          intensity={1.0}
          castShadow
        />

        <Suspense fallback={null}>
          <Room width={room.width} depth={room.depth} height={room.height} />

          {furniture.map((item, index) => (
            <Furniture
              key={`${item.name || "furniture"}-${index}`}
              item={item}
            />
          ))}

          <Environment preset="apartment" />
        </Suspense>

        <OrbitControls target={[cx, 0.5, cz]} />
      </Canvas>
    </div>
  );
}
