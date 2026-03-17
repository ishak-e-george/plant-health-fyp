import { Html } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import SceneCanvas from "../components/scene/SceneCanvas";
import { GreenhouseShell, GroundPlane, SensorPost } from "../components/scene/ScenePrimitives";
import use3dSupport from "../hooks/use3dSupport";

const fallbackZones = [
  {
    id: "zone-a",
    plantId: 1,
    name: "Tomato Row A",
    position: [-3.4, 0.35, -1.8],
    color: "#d8a85a",
    health: 72,
    moisture: "24%",
    pest: "Medium",
    status: "Needs water"
  }
];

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
    <group position={zone.position} onClick={() => onSelect(zone)} onPointerOver={(event) => event.stopPropagation()}>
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
    <SceneCanvas>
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
  const navigate = useNavigate();
  const supports3d = use3dSupport();
  const [zones, setZones] = useState(fallbackZones);
  const [selectedZone, setSelectedZone] = useState(fallbackZones[0]);

  useEffect(() => {
    let ignore = false;

    async function loadFarmView() {
      try {
        const response = await fetch("http://localhost:4000/api/farm-view");
        const payload = await response.json();

        if (!ignore && payload.zones?.length) {
          setZones(payload.zones);
          setSelectedZone(payload.zones[0]);
        }
      } catch (error) {
        console.error("Failed to load farm view", error);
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

      <section className="farm-view-grid">
        <article className="panel scene-panel">
          {supports3d ? (
            <div className="scene-wrap">
              <Scene zones={zones} selectedZone={selectedZone} onSelectZone={setSelectedZone} />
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

        <aside className="panel zone-panel">
          <p className="section-kicker">Selected zone</p>
          <h3>{selectedZone?.name}</h3>
          <div className="zone-health-card">
            <div
              className="zone-health-ring"
              style={{
                background: `radial-gradient(circle at center, #fff7e9 54%, transparent 55%), conic-gradient(#6a8c58 0 ${selectedZone?.health ?? 0}%, #e7dec8 ${selectedZone?.health ?? 0}% 100%)`
              }}
            >
              <strong>{selectedZone?.health}%</strong>
              <span>health</span>
            </div>
          </div>
          <div className="zone-stat-grid">
            <article className="zone-stat">
              <span>Status</span>
              <strong>{selectedZone?.status}</strong>
            </article>
            <article className="zone-stat">
              <span>Moisture</span>
              <strong>{selectedZone?.moisture}</strong>
            </article>
            <article className="zone-stat">
              <span>Pest risk</span>
              <strong>{selectedZone?.pest}</strong>
            </article>
          </div>
          <div className="quick-action-grid">
            <button
              className="quick-tile"
              onClick={() => navigate(`/plants/${selectedZone?.plantId ?? 1}`)}
            >
              Open plant record
            </button>
            <button className="quick-tile" onClick={() => navigate("/diagnosis")}>
              Run diagnosis
            </button>
            <button className="quick-tile" onClick={() => navigate("/pest-control")}>
              Inspect pests
            </button>
            <button className="quick-tile" onClick={() => navigate("/sensors")}>
              View sensors
            </button>
          </div>
        </aside>
      </section>
    </>
  );
}
