import { Html } from "@react-three/drei";
import { Suspense, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SceneCanvas from "../components/scene/SceneCanvas";
import { GroundPlane } from "../components/scene/ScenePrimitives";
import use3dSupport from "../hooks/use3dSupport";

const fallbackSensors = [
  {
    id: "sensor-a",
    name: "Zone A Moisture",
    reading: "41%",
    state: "Good",
    position: [-3.6, 0.5, -2.8]
  }
];

function SensorNode({ sensor, active, onSelect }) {
  const color =
    sensor.state === "Low" || sensor.state === "Refill soon"
      ? "#d28b53"
      : sensor.state === "Warm"
        ? "#bfa36b"
        : "#6d9b66";

  return (
    <group position={sensor.position} onClick={() => onSelect(sensor)}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 1.1, 20]} />
        <meshStandardMaterial color="#586964" />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[0.45, 0.34, 0.2]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.2, 0.12]}>
        <planeGeometry args={[0.18, 0.1]} />
        <meshStandardMaterial color="#f6f2e7" />
      </mesh>
      {active ? (
        <Html position={[0, 1.65, 0]} center>
          <div className="zone-label">{sensor.name}</div>
        </Html>
      ) : null}
    </group>
  );
}

function SensorScene({ sensors, selectedSensor, onSelectSensor }) {
  return (
    <SceneCanvas cameraPosition={[0, 7, 8]} background="#f1ede2">
      <Suspense fallback={null}>
        <GroundPlane color="#d7ccb6" />
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.7, 0.7, 0.9, 28]} />
          <meshStandardMaterial color="#7a8b7f" />
        </mesh>
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.36, 28]} />
          <meshStandardMaterial color="#d0d7c3" />
        </mesh>
        {sensors.map((sensor) => (
          <SensorNode
            key={sensor.id}
            sensor={sensor}
            active={selectedSensor?.id === sensor.id}
            onSelect={onSelectSensor}
          />
        ))}
      </Suspense>
    </SceneCanvas>
  );
}

export default function SensorViewPage() {
  const navigate = useNavigate();
  const supports3d = use3dSupport();
  const [sensors, setSensors] = useState(fallbackSensors);
  const [selectedSensor, setSelectedSensor] = useState(fallbackSensors[0]);

  useEffect(() => {
    let ignore = false;

    async function loadSensorView() {
      try {
        const response = await fetch("http://localhost:4000/api/sensor-view");
        const payload = await response.json();

        if (!ignore && payload.sensors?.length) {
          setSensors(payload.sensors);
          setSelectedSensor(payload.sensors[0]);
        }
      } catch (error) {
        console.error("Failed to load sensor view", error);
      }
    }

    loadSensorView();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <header className="topbar">
        <div>
          <p className="section-kicker">3D sensors</p>
          <h2>Sensor view</h2>
          <p className="muted">
            {supports3d ? "Inspect node placement and current readings." : "2D fallback enabled for this device."}
          </p>
        </div>
      </header>

      <section className="farm-view-grid">
        <article className="panel scene-panel">
          {supports3d ? (
            <div className="scene-wrap">
              <SensorScene
                sensors={sensors}
                selectedSensor={selectedSensor}
                onSelectSensor={setSelectedSensor}
              />
            </div>
          ) : (
            <div className="fallback-grid">
              {sensors.map((sensor) => (
                <button
                  key={sensor.id}
                  className={`fallback-zone-card ${
                    selectedSensor?.id === sensor.id ? "fallback-zone-card-active" : ""
                  }`}
                  onClick={() => setSelectedSensor(sensor)}
                >
                  <span className="fallback-zone-name">{sensor.name}</span>
                  <span className="fallback-zone-status">{sensor.state}</span>
                  <span className="fallback-zone-health">{sensor.reading}</span>
                </button>
              ))}
            </div>
          )}
        </article>

        <aside className="panel zone-panel">
          <p className="section-kicker">Selected sensor</p>
          <h3>{selectedSensor?.name}</h3>
          <div className="zone-stat-grid">
            <article className="zone-stat">
              <span>Reading</span>
              <strong>{selectedSensor?.reading}</strong>
            </article>
            <article className="zone-stat">
              <span>State</span>
              <strong>{selectedSensor?.state}</strong>
            </article>
            <article className="zone-stat">
              <span>Use</span>
              <strong>Live monitoring</strong>
            </article>
          </div>
          <div className="quick-action-grid">
            <button className="quick-tile" onClick={() => navigate("/sensors")}>
              Open 2D sensors
            </button>
            <button className="quick-tile" onClick={() => navigate("/farm-view")}>
              Open farm view
            </button>
            <button className="quick-tile" onClick={() => navigate("/dashboard")}>
              Back to dashboard
            </button>
          </div>
        </aside>
      </section>
    </>
  );
}
