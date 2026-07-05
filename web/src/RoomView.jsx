import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

function FurnitureBox({ position, scale, color }) {
  return (
    <mesh position={position} castShadow receiveShadow scale={scale}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} />
    </mesh>
  );
}

function RoomScene() {
  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 5]} intensity={1.25} castShadow />
      <pointLight position={[-3, 4, -3]} intensity={0.55} />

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

      <FurnitureBox position={[-1.35, 0.28, -1.65]} scale={[2.3, 0.55, 1.55]} color="#f8fafc" />
      <FurnitureBox position={[-1.35, 0.75, -2.45]} scale={[2.35, 0.85, 0.18]} color="#c8a27a" />
      <FurnitureBox position={[1.35, 0.38, 0.9]} scale={[1.85, 0.75, 0.85]} color="#d8b99a" />
      <FurnitureBox position={[1.35, 0.25, -0.25]} scale={[1.15, 0.35, 0.75]} color="#9a6a43" />
      <FurnitureBox position={[2.45, 0.65, -2.55]} scale={[1.0, 1.3, 0.48]} color="#b7794b" />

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
      </Canvas>
    </div>
  );
}
