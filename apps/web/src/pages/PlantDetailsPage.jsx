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
  activity: [],
  explanation: {
    whatHappened: "",
    likelyReason: "",
    evidence: [],
    recommendedActions: [],
    confidenceNote: ""
  }
};

export default function PlantDetailsPage() {
  const { plantId } = useParams();
  const [plant, setPlant] = useState(emptyPlant);
  const [alerts, setAlerts] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [history, setHistory] = useState({
    sensorDiagnoses: [],
    fusedDiagnoses: [],
    imageDiagnoses: []
  });

  useEffect(() => {
    let ignore = false;

    async function loadPlantRecord() {
      try {
        const [plantResponse, alertsResponse, timelineResponse, historyResponse] = await Promise.all([
          fetch(`http://localhost:4000/api/plants/${plantId}`),
          fetch(`http://localhost:4000/api/plants/${plantId}/alerts`),
          fetch(`http://localhost:4000/api/plants/${plantId}/timeline`),
          fetch(`http://localhost:4000/api/plants/${plantId}/diagnoses/history`)
        ]);

        const [plantPayload, alertsPayload, timelinePayload, historyPayload] = await Promise.all([
          plantResponse.json(),
          alertsResponse.json(),
          timelineResponse.json(),
          historyResponse.json()
        ]);

        if (!ignore) {
          setPlant(plantPayload);
          setAlerts(alertsPayload);
          setTimeline(timelinePayload);
          setHistory(historyPayload);
        }
      } catch (error) {
        console.error("Failed to load plant details", error);
      }
    }

    loadPlantRecord();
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
            This page now acts as the plant medical record view for one plant at a time.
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

      <section className="content-grid">
        <article className="panel">
          <p className="section-kicker">Grounded explanation</p>
          <h3>Why the system reached this result</h3>
          <div className="activity-list">
            <article className="activity-item">
              <span className="activity-dot" />
              <p>{plant.explanation.whatHappened}</p>
            </article>
            <article className="activity-item">
              <span className="activity-dot" />
              <p>{plant.explanation.likelyReason}</p>
            </article>
            <article className="activity-item">
              <span className="activity-dot" />
              <p>{plant.explanation.confidenceNote}</p>
            </article>
          </div>
        </article>

        <article className="panel">
          <p className="section-kicker">Evidence and actions</p>
          <h3>What supports this recommendation</h3>
          <div className="activity-list">
            {plant.explanation.evidence.map((item) => (
              <article key={item} className="activity-item">
                <span className="activity-dot" />
                <p>{item}</p>
              </article>
            ))}
            {plant.explanation.recommendedActions.map((item) => (
              <article key={item} className="activity-item">
                <span className="activity-dot" />
                <p>{item}</p>
              </article>
            ))}
          </div>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel">
          <p className="section-kicker">Alert record</p>
          <h3>Plant alerts</h3>
          <div className="alert-list">
            {alerts.length === 0 ? (
              <p className="muted-copy">No alerts have been recorded for this plant yet.</p>
            ) : (
              alerts.map((alert) => (
                <article key={alert.id} className="alert-item">
                  <div className="alert-copy">
                    <h4>{alert.alertType}</h4>
                    <p className="muted-copy">{alert.message}</p>
                  </div>
                  <span className={`badge ${alert.isRead ? "badge-safe" : "badge-warning"}`}>
                    {alert.severity}
                  </span>
                </article>
              ))
            )}
          </div>
        </article>

        <article className="panel">
          <p className="section-kicker">Diagnosis history</p>
          <h3>Recorded diagnosis streams</h3>
          <div className="activity-list">
            {history.sensorDiagnoses.map((item) => (
              <article key={item.id} className="activity-item">
                <span className="activity-dot" />
                <p>{`Sensor: ${item.label} (${item.severity})`}</p>
              </article>
            ))}
            {history.imageDiagnoses.map((item) => (
              <article key={item.id} className="activity-item">
                <span className="activity-dot" />
                <p>{`Image: ${item.issueLabel} (${Math.round(item.confidence * 100)}%)`}</p>
              </article>
            ))}
            {history.fusedDiagnoses.map((item) => (
              <article key={item.id} className="activity-item">
                <span className="activity-dot" />
                <p>{`Fused: ${item.likelyCause ?? item.severity} (${item.healthScore}% health)`}</p>
              </article>
            ))}
            {history.sensorDiagnoses.length === 0 &&
            history.imageDiagnoses.length === 0 &&
            history.fusedDiagnoses.length === 0 ? (
              <p className="muted-copy">No diagnosis history has been recorded yet.</p>
            ) : null}
          </div>
        </article>
      </section>

      <section className="panel page-panel">
        <p className="section-kicker">Plant medical record</p>
        <h3>Timeline of important events</h3>
        <div className="activity-list">
          {timeline.length === 0 ? (
            <p className="muted-copy">No timeline events have been recorded yet.</p>
          ) : (
            timeline.map((item) => (
              <article key={item.id} className="activity-item">
                <span className="activity-dot" />
                <p>{`${item.eventType.replaceAll("_", " ")} - ${new Date(item.createdAt).toLocaleString()}`}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </>
  );
}
