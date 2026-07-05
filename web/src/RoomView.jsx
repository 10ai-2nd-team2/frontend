import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Bounds, Center, Html, OrbitControls, useGLTF } from "@react-three/drei";

const FALLBACK_LAYOUTS = [
  { position: [-1.35, 0.28, -1.65], scale: [2.3, 0.55, 1.55], color: "#f8fafc" },
  { position: [1.35, 0.38, 0.9], scale: [1.85, 0.75, 0.85], color: "#d8b99a" },
  { position: [1.35, 0.25, -0.25], scale: [1.15, 0.35, 0.75], color: "#9a6a43" },
  { position: [2.45, 0.65, -2.55], scale: [1.0, 1.3, 0.48], color: "#b7794b" },
];

const MODEL_LAYOUTS = [
  { position: [-1.55, 0, -1.65], rotation: [0, Math.PI / 2, 0], scale: 0.9 },
  { position: [1.35, 0, 0.95], rotation: [0, -Math.PI / 2, 0], scale: 0.9 },
  { position: [1.35, 0, -0.35], rotation: [0, 0, 0], scale: 0.75 },
  { position: [2.45, 0, -2.45], rotation: [0, -Math.PI / 4, 0], scale: 0.8 },
];

function FurnitureBox({ position, scale, color }) {
  return (
    <mesh position={position} castShadow receiveShadow scale={scale}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} />
    </mesh>
  );
}

function FurnitureModel({ item, index }) {
  const layout = MODEL_LAYOUTS[index % MODEL_LAYOUTS.length];
  const { scene } = useGLTF(item.glbUrl);

  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  return (
    <group position={layout.position} rotation={layout.rotation}>
      <Center bottom>
        <primitive object={clonedScene} scale={layout.scale} />
      </Center>
    </group>
  );
}

function RoomShell() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7, 7]} />
        <meshStandardMaterial color="#eadbc9" roughness={0.75} />
      </mesh>

      <mesh position={[0, 1.75, -3.5]} receiveShadow>
        <boxGeometry args={[7, 3.5, 0.12]} />
        <meshStandardMaterial color="#fff7ed" roughness={0.8} />
      </mesh>

      <mesh position={[-3.5, 1.75, 0]} receiveShadow>
        <boxGeometry args={[0.12, 3.5, 7]} />
        <meshStandardMaterial color="#fffaf2" roughness={0.8} />
      </mesh>

      <gridHelper args={[7, 7, "#c7a989", "#e6d3bd"]} position={[0, 0.01, 0]} />
    </>
  );
}

function RoomScene({ furnitures }) {
  const modelItems = Array.isArray(furnitures)
    ? furnitures.filter((item) => item?.glbUrl)
    : [];

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 5]} intensity={1.25} castShadow />
      <pointLight position={[-3, 4, -3]} intensity={0.55} />

      <RoomShell />

      {modelItems.length > 0 ? (
        <Bounds fit clip observe margin={1.25}>
          {modelItems.map((item, index) => (
            <Suspense
              key={item.id || item.glbUrl || index}
              fallback={
                <Html center>
                  <div className="room-view-loading">3D 모델 불러오는 중...</div>
                </Html>
              }
            >
              <FurnitureModel item={item} index={index} />
            </Suspense>
          ))}
        </Bounds>
      ) : (
        FALLBACK_LAYOUTS.map((item, index) => (
          <FurnitureBox
            key={index}
            position={item.position}
            scale={item.scale}
            color={item.color}
          />
        ))
      )}
    </>
  );
}

export default function RoomView({ furnitures = [] }) {
  return (
    <div className="room-view-stage">
      <Canvas
        shadows
        camera={{ position: [4.4, 3.2, 5.2], fov: 45 }}
        gl={{ antialias: true }}
      >
        <RoomScene furnitures={furnitures} />
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={2}
          maxDistance={12}
          target={[0, 0.65, -0.4]}
        />
      </Canvas>
    </div>
  );
}
