import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

<<<<<<< Updated upstream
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
=======
function FurnitureBox({ position, scale, color, label }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow scale={scale}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} />
>>>>>>> Stashed changes
      </mesh>
    </group>
  );
}

function RoomScene() {
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 5]} intensity={1.3} castShadow />
      <pointLight position={[-3, 4, -3]} intensity={0.65} />

      {/* 바닥 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7, 7]} />
        <meshStandardMaterial color="#eadbc9" roughness={0.72} />
      </mesh>

      {/* 뒤쪽 벽 */}
      <mesh position={[0, 1.75, -3.5]} receiveShadow>
        <boxGeometry args={[7, 3.5, 0.12]} />
        <meshStandardMaterial color="#fff7ed" roughness={0.8} />
      </mesh>

      {/* 왼쪽 벽 */}
      <mesh position={[-3.5, 1.75, 0]} receiveShadow>
        <boxGeometry args={[0.12, 3.5, 7]} />
        <meshStandardMaterial color="#fffaf2" roughness={0.8} />
      </mesh>

      {/* 침대 */}
      <FurnitureBox
        position={[-1.35, 0.28, -1.65]}
        scale={[2.3, 0.55, 1.55]}
        color="#f8fafc"
      />

      {/* 침대 헤드 */}
      <FurnitureBox
        position={[-1.35, 0.75, -2.45]}
        scale={[2.35, 0.85, 0.18]}
        color="#c8a27a"
      />

      {/* 소파 */}
      <FurnitureBox
        position={[1.35, 0.38, 0.9]}
        scale={[1.85, 0.75, 0.85]}
        color="#d8b99a"
      />

      {/* 테이블 */}
      <FurnitureBox
        position={[1.35, 0.25, -0.25]}
        scale={[1.15, 0.35, 0.75]}
        color="#9a6a43"
      />

      {/* 서랍장 */}
      <FurnitureBox
        position={[2.45, 0.65, -2.55]}
        scale={[1.0, 1.3, 0.48]}
        color="#b7794b"
      />

      <gridHelper args={[7, 7, "#c7a989", "#e6d3bd"]} position={[0, 0.01, 0]} />
    </>
  );
}

export default function RoomView() {
  return (
    <div className="room-view-stage">
      <Canvas
        shadows
        camera={{ position: [4.4, 3.2, 5.2], fov: 45 }}
        gl={{ antialias: true }}
      >
        <RoomScene />
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={3}
          maxDistance={11}
          target={[0, 0.65, -0.4]}
        />
<<<<<<< Updated upstream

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
=======
>>>>>>> Stashed changes
      </Canvas>
    </div>
  );
}
