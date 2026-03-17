import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const emptyPlant = {
  name: "",
  variety: "",
  location: "",
  status: "",
  healthScore: 0,
  summary: "",
  metrics: {},
  careTips: [],
  activity: []
};

export default function PlantDetailsPage() {
  const { plantId } = useParams();
  const [plant, setPlant] = useState(emptyPlant);

  useEffect(() => {
    let ignore = false;

    async function loadPlant() {
      try {
        const response = await fetch(`http://localhost:4000/api/plants/${plantId}`);
        const payload = await response.json();

        if (!ignore) {
          setPlant(payload);
        }
      } catch (error) {
        console.error("Failed to load plant details", error);
      }
    }

    loadPlant();
    return () => {
      ignore = true;
    };
  }, [plantId]);

  return (
    <>
      <header className="topbar">
        <div>
          <p className="section-kicker">Plant details</p>
          <h2>{plant.name || "Plant profile"}</h2>
          <p className="muted">
            A focused page makes it easier for users to understand one plant at a
            time.
          </p>
        </div>

        <div className="topbar-actions">
          <Link className="ghost-button link-button" to="/plants">
            Back to plants
          </Link>
          <button className="primary-button">Run diagnosis</button>
        </div>
      </header>

      <section className="hero-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="section-kicker">Overview</p>
              <h3>{plant.variety}</h3>
            </div>
            <span
              className={`badge ${
                plant.status === "Healthy" ? "badge-safe" : "badge-warning"
              }`}
            >
              {plant.status}
            </span>
          </div>
          <p className="plant-summary">{plant.summary}</p>
          <div className="record-metrics detail-metrics">
            <div>
              <span>Location</span>
              <strong>{plant.location}</strong>
            </div>
            <div>
              <span>Health score</span>
              <strong>{plant.healthScore}%</strong>
            </div>
          </div>
        </article>

        <article className="panel weather-card">
          <p className="section-kicker">Health score</p>
          <div className="ring-wrap">
            <div
              className="health-ring"
              style={{
                background: `radial-gradient(circle at center, #fff7e9 52%, transparent 53%), conic-gradient(#5e7d4e 0 ${plant.healthScore}%, #e7dec8 ${plant.healthScore}% 100%)`
              }}
            >
              <strong>{plant.healthScore}%</strong>
              <span>current condition</span>
            </div>
          </div>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel">
          <p className="section-kicker">Live readings</p>
          <h3>Current environment</h3>
          <div className="sensor-grid detail-grid">
            {Object.entries(plant.metrics).map(([label, value]) => (
              <article key={label} className="sensor-card">
                <p className="summary-label">{label}</p>
                <strong>{value}</strong>
              </article>
            ))}
          </div>
        </article>

        <article className="panel">
          <p className="section-kicker">Recommended care</p>
          <h3>What the user should do next</h3>
          <ol className="step-list">
            {plant.careTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ol>
        </article>
      </section>

      <section className="panel page-panel">
        <p className="section-kicker">Recent activity</p>
        <h3>Latest updates</h3>
        <div className="activity-list">
          {plant.activity.map((item) => (
            <article key={item} className="activity-item">
              <span className="activity-dot" />
              <p>{item}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
