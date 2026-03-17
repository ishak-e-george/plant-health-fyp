export function GroundPlane({ color = "#d9ccb1" }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
      <planeGeometry args={[16, 12]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

export function GreenhouseShell() {
  return (
    <group>
      <mesh position={[0, 1.5, -5.5]}>
        <boxGeometry args={[11, 3, 0.12]} />
        <meshStandardMaterial color="#8da18f" transparent opacity={0.35} />
      </mesh>
      <mesh position={[-5.4, 1.5, 0]}>
        <boxGeometry args={[0.12, 3, 11]} />
        <meshStandardMaterial color="#8da18f" transparent opacity={0.25} />
      </mesh>
      <mesh position={[5.4, 1.5, 0]}>
        <boxGeometry args={[0.12, 3, 11]} />
        <meshStandardMaterial color="#8da18f" transparent opacity={0.25} />
      </mesh>
      <mesh position={[0, 3.05, 0]}>
        <boxGeometry args={[11, 0.12, 11]} />
        <meshStandardMaterial color="#bed0bc" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

export function SensorPost({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.9, 20]} />
        <meshStandardMaterial color="#5e6f68" />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[0.26, 0.22, 0.12]} />
        <meshStandardMaterial color="#f0f1e7" />
      </mesh>
    </group>
  );
}
