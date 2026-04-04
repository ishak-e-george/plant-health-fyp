import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

export default function SceneCanvas({
  children,
  cameraPosition = [0, 6.5, 8.5],
  background = "#f3efe3",
  onPointerMissed
}) {
  return (
    <Canvas
      style={{ width: "100%", height: "100%" }}
      dpr={[1, 1.5]}
      frameloop="always"
      shadows={false}
      camera={{ position: cameraPosition, fov: 44 }}
      onPointerMissed={onPointerMissed}
    >
      <color attach="background" args={[background]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[6, 8, 4]} intensity={1.45} />
      {children}
      <OrbitControls enablePan={false} minDistance={6} maxDistance={12} maxPolarAngle={1.45} />
    </Canvas>
  );
}
