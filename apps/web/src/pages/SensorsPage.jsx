import { useEffect, useState } from "react";

export default function SensorsPage() {
  const [sensors, setSensors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadSensors() {
      try {
        setIsLoading(true);
        const response = await fetch("http://localhost:4000/api/sensors");
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error?.message || payload.message || "Failed to load sensors.");
        }

        if (!ignore) {
          setSensors(payload);
          setMessage("");
        }
      } catch (error) {
        console.error("Failed to load sensors", error);
        if (!ignore) {
          setMessage(error.message || "Failed to load sensors.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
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

      {message ? <p className="muted-copy">{message}</p> : null}

      <section className="panel page-panel">
        <div className="sensor-grid">
          {isLoading ? (
            <div className="empty-panel-state">Loading sensors...</div>
          ) : sensors.length === 0 ? (
            <div className="empty-panel-state">No sensor nodes are reporting yet.</div>
          ) : (
            sensors.map((sensor) => (
              <article key={sensor.id} className="sensor-card">
                <p className="summary-label">{sensor.name}</p>
                <strong>{sensor.reading}</strong>
                <span>{sensor.state}</span>
              </article>
            ))
          )}
        </div>
      </section>
    </>
  );
}
