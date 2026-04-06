import { Html } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useState } from "react";
import SceneCanvas from "../components/scene/SceneCanvas";
import { GreenhouseShell, GroundPlane, SensorPost } from "../components/scene/ScenePrimitives";
import use3dSupport from "../hooks/use3dSupport";

function ZoneTile({ zone, active, onSelect }) {
  const [r, g, b] = useMemo(() => {
    const hex = zone.color.replace("#", "");
    return [
      parseInt(hex.slice(0, 2), 16) / 255,
      parseInt(hex.slice(2, 4), 16) / 255,
      parseInt(hex.slice(4, 6), 16) / 255
    ];
  }, [zone.color]);

  return (
    <group position={zone.position} onClick={() => onSelect(zone)}>
      <mesh>
        <boxGeometry args={[2.2, 0.3, 1.5]} />
        <meshStandardMaterial color={zone.color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.24, 24, 24]} />
        <meshStandardMaterial color={[r * 0.8, g * 1.05, b * 0.8]} />
      </mesh>
      <mesh position={[-0.5, 0.55, 0.2]}>
        <sphereGeometry args={[0.18, 24, 24]} />
        <meshStandardMaterial color={[r * 0.7, g * 1.1, b * 0.7]} />
      </mesh>
      <mesh position={[0.55, 0.58, -0.1]}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial color={[r * 0.75, g * 1.08, b * 0.75]} />
      </mesh>
      {active ? (
        <Html position={[0, 1.25, 0]} center>
          <div className="zone-label">{zone.name}</div>
        </Html>
      ) : null}
    </group>
  );
}

function Scene({ zones, selectedZone, onSelectZone }) {
  return (
    <SceneCanvas onPointerMissed={() => onSelectZone(null)}>
      <Suspense fallback={null}>
        <GroundPlane />
        <GreenhouseShell />
        {zones.map((zone) => (
          <ZoneTile
            key={zone.id}
            zone={zone}
            active={selectedZone?.id === zone.id}
            onSelect={onSelectZone}
          />
        ))}
        <SensorPost position={[-4.8, 0, -3.8]} />
        <SensorPost position={[4.7, 0, 2.5]} />
      </Suspense>
    </SceneCanvas>
  );
}

export default function FarmViewPage() {
  const supports3d = use3dSupport();
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadFarmView() {
      try {
        setIsLoading(true);
        const response = await fetch("http://localhost:4000/api/farm-view");
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error?.message || payload.message || "Failed to load farm view.");
        }

        if (!ignore) {
          setZones(payload.zones ?? []);
          setSelectedZone(null);
          setMessage("");
        }
      } catch (error) {
        console.error("Failed to load farm view", error);
        if (!ignore) {
          setMessage(error.message || "Failed to load farm view.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadFarmView();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <header className="topbar">
        <div>
          <p className="section-kicker">3D overview</p>
          <h2>Farm view</h2>
          <p className="muted">
            {supports3d ? "Rotate the scene and select a zone." : "2D fallback enabled for this device."}
          </p>
        </div>
      </header>

      {message ? <p className="muted-copy">{message}</p> : null}

      <section className="farm-view-grid">
        <article className="panel scene-panel">
          {isLoading ? (
            <div className="empty-panel-state">Loading zones...</div>
          ) : zones.length === 0 ? (
            <div className="empty-panel-state">No zones are configured yet.</div>
          ) : supports3d ? (
            <div className="scene-wrap">
              <Scene zones={zones} selectedZone={selectedZone} onSelectZone={setSelectedZone} />
              {selectedZone ? (
                <div className="farm-zone-overlay">
                  <h3>{selectedZone.name}</h3>
                  <div className="zone-health-card">
                    <div
                      className="zone-health-ring zone-health-ring-compact"
                      style={{
                        background: `radial-gradient(circle at center, #fff7e9 54%, transparent 55%), conic-gradient(#6a8c58 0 ${selectedZone.health}%, #e7dec8 ${selectedZone.health}% 100%)`
                      }}
                    >
                      <strong>{selectedZone.health}%</strong>
                      <span>health</span>
                    </div>
                  </div>
                  <div className="zone-popup-stats">
                    <article className="zone-stat">
                      <span>Status</span>
                      <strong>{selectedZone.status}</strong>
                    </article>
                    <article className="zone-stat">
                      <span>Moisture</span>
                      <strong>{selectedZone.moisture}</strong>
                    </article>
                    <article className="zone-stat">
                      <span>Pest risk</span>
                      <strong>{selectedZone.pest}</strong>
                    </article>
                  </div>
                </div>
              ) : (
                <div className="farm-view-hint">Click a zone to view its details.</div>
              )}
            </div>
          ) : (
            <div className="fallback-grid">
              {zones.map((zone) => (
                <button
                  key={zone.id}
                  className={`fallback-zone-card ${
                    selectedZone?.id === zone.id ? "fallback-zone-card-active" : ""
                  }`}
                  onClick={() => setSelectedZone(zone)}
                >
                  <span className="fallback-zone-name">{zone.name}</span>
                  <span className="fallback-zone-status">{zone.status}</span>
                  <span className="fallback-zone-health">{zone.health}% health</span>
                </button>
              ))}
            </div>
          )}
        </article>
      </section>
    </>
  );
}
