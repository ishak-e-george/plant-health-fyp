import { useEffect, useState } from "react";

export default function SensorsPage() {
  const [sensors, setSensors] = useState([]);

  useEffect(() => {
    let ignore = false;

    async function loadSensors() {
      try {
        const response = await fetch("http://localhost:4000/api/sensors");
        const payload = await response.json();

        if (!ignore) {
          setSensors(payload);
        }
      } catch (error) {
        console.error("Failed to load sensors", error);
      }
    }

    loadSensors();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <header className="topbar">
        <div>
          <p className="section-kicker">Sensors</p>
          <h2>Live sensor readings</h2>
          <p className="muted">
            This page should stay visual and simple, with warnings easy to spot.
          </p>
        </div>
      </header>

      <section className="panel page-panel">
        <div className="sensor-grid">
          {sensors.map((sensor) => (
            <article key={sensor.id} className="sensor-card">
              <p className="summary-label">{sensor.name}</p>
              <strong>{sensor.reading}</strong>
              <span>{sensor.state}</span>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
