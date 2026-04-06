import { Html } from "@react-three/drei";
import { Suspense, useEffect, useState } from "react";
import SceneCanvas from "../components/scene/SceneCanvas";
import { GroundPlane } from "../components/scene/ScenePrimitives";
import use3dSupport from "../hooks/use3dSupport";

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
    <SceneCanvas
      cameraPosition={[0, 7, 8]}
      background="#f1ede2"
      onPointerMissed={() => onSelectSensor(null)}
    >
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
  const supports3d = use3dSupport();
  const [sensors, setSensors] = useState([]);
  const [selectedSensor, setSelectedSensor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadSensorView() {
      try {
        setIsLoading(true);
        const response = await fetch("http://localhost:4000/api/sensor-view");
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error?.message || payload.message || "Failed to load sensor view.");
        }

        if (!ignore) {
          setSensors(payload.sensors ?? []);
          setSelectedSensor(null);
          setMessage("");
        }
      } catch (error) {
        console.error("Failed to load sensor view", error);
        if (!ignore) {
          setMessage(error.message || "Failed to load sensor view.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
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

      {message ? <p className="muted-copy">{message}</p> : null}

      <section className="farm-view-grid">
        <article className="panel scene-panel">
          {isLoading ? (
            <div className="empty-panel-state">Loading sensor nodes...</div>
          ) : sensors.length === 0 ? (
            <div className="empty-panel-state">No sensor nodes are available yet.</div>
          ) : supports3d ? (
            <div className="scene-wrap">
              <SensorScene
                sensors={sensors}
                selectedSensor={selectedSensor}
                onSelectSensor={setSelectedSensor}
              />
              {selectedSensor ? (
                <div className="farm-zone-overlay">
                  <h3>{selectedSensor.name}</h3>
                  <div className="zone-popup-stats">
                    <article className="zone-stat">
                      <span>Reading</span>
                      <strong>{selectedSensor.reading}</strong>
                    </article>
                    <article className="zone-stat">
                      <span>State</span>
                      <strong>{selectedSensor.state}</strong>
                    </article>
                    <article className="zone-stat">
                      <span>Use</span>
                      <strong>Live monitoring</strong>
                    </article>
                  </div>
                </div>
              ) : (
                <div className="farm-view-hint">Click a sensor to view its details.</div>
              )}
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
      </section>
    </>
  );
}
