import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertIcon,
  DashboardIcon,
  DiagnosisIcon,
  PlantIcon,
  SensorIcon,
  WaterIcon
} from "../components/Icons";
import AddPlantModal from "../components/AddPlantModal";

const emptyData = {
  metrics: {
    sensorNodes: 0,
    trackedPlants: 0,
    openAlerts: 0,
    waterUsedToday: "Not tracked yet"
  },
  moistureTrend: [],
  tasks: [],
  alerts: [],
  diagnoses: [],
  healthOverview: {
    overallHealth: 0,
    healthyPlants: 0,
    needAction: 0
  }
};

function SummaryCard({ label, value, note, IconComponent }) {
  return (
    <article className="panel summary-card">
      <div className="card-icon">
        <IconComponent />
      </div>
      <p className="summary-label">{label}</p>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState(emptyData);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddPlantOpen, setIsAddPlantOpen] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      try {
        setIsLoading(true);
        const response = await fetch("http://localhost:4000/api/dashboard");
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error?.message || payload.message || "Failed to load dashboard data.");
        }

        if (!ignore) {
          setData(payload);
          setMessage("");
        }
      } catch (error) {
        console.error("Failed to load dashboard", error);
        if (!ignore) {
          setMessage(error.message || "Failed to load dashboard data from the backend.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      ignore = true;
    };
  }, []);

  const summaryCards = [
    {
      label: "Plants under care",
      value: data.metrics.trackedPlants,
      note: "Live view of monitored plants",
      IconComponent: PlantIcon
    },
    {
      label: "Sensor nodes",
      value: data.metrics.sensorNodes,
      note: "Connected and reporting",
      IconComponent: SensorIcon
    },
    {
      label: "Active alerts",
      value: data.metrics.openAlerts,
      note: "Items that need a user action",
      IconComponent: AlertIcon
    },
    {
      label: "Water used today",
      value: data.metrics.waterUsedToday,
      note: "Helps track irrigation efficiency",
      IconComponent: WaterIcon
    }
  ];

  return (
    <>
      <header className="topbar">
        <div>
          <p className="section-kicker">Overview</p>
          <h2>Garden dashboard</h2>
          <p className="muted">Healthy, warning, act now.</p>
        </div>

        <div className="topbar-actions">
          <button className="ghost-button" onClick={() => setIsAddPlantOpen(true)}>
            Add plant
          </button>
          <Link className="primary-button link-button" to="/diagnosis">
            New diagnosis
          </Link>
        </div>
      </header>

      {message ? <p className="muted-copy">{message}</p> : null}

      <section className="summary-grid">
        {summaryCards.map((card) => (
          <SummaryCard key={card.label} {...card} />
        ))}
      </section>

      <section className="hero-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="section-kicker">Visual trend</p>
              <h3>Weekly moisture trend</h3>
            </div>
            <DashboardIcon />
          </div>

          {isLoading ? (
            <div className="empty-panel-state">Loading dashboard data...</div>
          ) : data.moistureTrend.length === 0 ? (
            <div className="empty-panel-state">
              No moisture history yet. Ingest readings to build the trend chart.
            </div>
          ) : (
            <div className="trend-chart" aria-label="Weekly moisture trend">
              {data.moistureTrend.map((item) => (
                <div key={item.day} className="trend-column">
                  <div
                    className="trend-bar"
                    style={{ height: `${item.value}%` }}
                    title={`${item.day}: ${item.value}%`}
                  />
                  <strong>{item.value}%</strong>
                  <span>{item.day}</span>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="panel weather-card">
          <p className="section-kicker">Quick health view</p>
          <h3>Current system balance</h3>
          <div className="ring-wrap">
            <div className="health-ring">
              <strong>{data.healthOverview.overallHealth}%</strong>
              <span>overall health</span>
            </div>
          </div>
          <div className="mini-stats">
            <div>
              <span>Healthy plants</span>
              <strong>{data.healthOverview.healthyPlants}</strong>
            </div>
            <div>
              <span>Need action</span>
              <strong>{data.healthOverview.needAction}</strong>
            </div>
          </div>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="section-kicker">Today</p>
              <h3>Priority tasks</h3>
            </div>
            <DiagnosisIcon />
          </div>

          <div className="task-list">
            {isLoading ? (
              <p className="muted-copy">Loading tasks...</p>
            ) : data.tasks.length === 0 ? (
              <p className="muted-copy">No open tasks right now.</p>
            ) : (
              data.tasks.map((task) => (
                <article key={task.id} className="task-item">
                  <div className="task-time">{task.time}</div>
                  <div>
                    <h4>{task.title}</h4>
                    <p className="muted-copy">{task.detail}</p>
                  </div>
                  <span className="task-dot" />
                </article>
              ))
            )}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="section-kicker">Attention</p>
              <h3>Plant health alerts</h3>
            </div>
            <AlertIcon />
          </div>

          <div className="alert-list">
            {isLoading ? (
              <p className="muted-copy">Loading alerts...</p>
            ) : data.alerts.length === 0 ? (
              <p className="muted-copy">No unread alerts right now.</p>
            ) : (
              data.alerts.map((alert) => (
                <article key={alert.id} className="alert-item">
                  <div className="alert-copy">
                    <div className="thumb-chip" aria-hidden="true">
                      {alert.plant.slice(0, 2).toUpperCase()}
                    </div>
                    <h4>{alert.plant}</h4>
                    <p className="muted-copy">{alert.detail}</p>
                  </div>
                  <span className={`badge ${alert.status === "healthy" ? "badge-safe" : "badge-warning"}`}>
                    {alert.status}
                  </span>
                </article>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="content-grid bottom-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="section-kicker">Recent results</p>
              <h3>Latest diagnoses</h3>
            </div>
          </div>

          {isLoading ? (
            <p className="muted-copy">Loading diagnoses...</p>
          ) : data.diagnoses.length === 0 ? (
            <p className="muted-copy">No diagnoses have been generated yet.</p>
          ) : (
            data.diagnoses.map((item) => (
              <article key={item.id} className="diagnosis-item">
                <div className="diagnosis-topline">
                  <h4>{item.name}</h4>
                  <span className="confidence">{item.confidence}</span>
                </div>
                <p className="diagnosis-issue">{item.issue}</p>
                <div className="severity-row">
                  <span className="severity-pill severity-medium">Next action</span>
                  <span className="muted-copy">{item.action}</span>
                </div>
              </article>
            ))
          )}
        </article>

        <article className="panel support-panel">
          <p className="section-kicker">User flow</p>
          <h3>Quick actions</h3>
          <div className="quick-action-grid">
            <Link className="quick-tile" to="/plants">
              Check plants
            </Link>
            <Link className="quick-tile" to="/diagnosis">
              Upload photo
            </Link>
            <Link className="quick-tile" to="/farm-view">
              View farm
            </Link>
            <Link className="quick-tile" to="/sensor-view">
              Review sensors
            </Link>
          </div>
        </article>
      </section>

      <AddPlantModal
        isOpen={isAddPlantOpen}
        onClose={() => setIsAddPlantOpen(false)}
        onPlantCreated={(plant) => {
          setMessage(`Plant "${plant.name}" created successfully.`);
          setData((current) => ({
            ...current,
            metrics: {
              ...current.metrics,
              trackedPlants: current.metrics.trackedPlants + 1
            }
          }));
        }}
      />
    </>
  );
}
