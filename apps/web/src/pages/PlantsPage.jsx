import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function PlantsPage() {
  const [plants, setPlants] = useState([]);

  useEffect(() => {
    let ignore = false;

    async function loadPlants() {
      try {
        const response = await fetch("http://localhost:4000/api/plants");
        const payload = await response.json();

        if (!ignore) {
          setPlants(payload);
        }
      } catch (error) {
        console.error("Failed to load plants", error);
      }
    }

    loadPlants();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <header className="topbar">
        <div>
          <p className="section-kicker">Plants</p>
          <h2>Plant records</h2>
          <p className="muted">Tap a plant to inspect it.</p>
        </div>

        <div className="topbar-actions">
          <button className="primary-button">Add plant</button>
        </div>
      </header>

      <section className="panel page-panel">
        <div className="list-grid">
          {plants.map((plant) => (
            <article key={plant.id} className="record-card">
              <div className="plant-photo" aria-hidden="true">
                {plant.name.slice(0, 1)}
              </div>
              <div className="record-header">
                <div>
                  <h3>{plant.name}</h3>
                  <p>{plant.location}</p>
                </div>
                <span
                  className={`badge ${
                    plant.status === "Healthy" ? "badge-safe" : "badge-warning"
                  }`}
                >
                  {plant.status}
                </span>
              </div>
              <div className="record-metrics">
                <div>
                  <span>Moisture</span>
                  <strong>{plant.moisture}</strong>
                  <div className="mini-meter">
                    <span style={{ width: plant.moisture }} />
                  </div>
                </div>
                <div>
                  <span>Updated</span>
                  <strong>{plant.lastUpdated}</strong>
                </div>
              </div>
              <Link className="text-link" to={`/plants/${plant.id}`}>
                Open plant details
              </Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
