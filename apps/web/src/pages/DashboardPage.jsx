import { useEffect, useState } from "react";
import {
  AlertIcon,
  DashboardIcon,
  DiagnosisIcon,
  PestIcon,
  PlantIcon,
  SensorIcon,
  WaterIcon
} from "../components/Icons";

const emptyData = {
  metrics: {
    sensorNodes: 0,
    trackedPlants: 0,
    openAlerts: 0,
    waterUsedToday: "0 L"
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

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      try {
        const response = await fetch("http://localhost:4000/api/dashboard");
        const payload = await response.json();

        if (!ignore) {
          setData(payload);
        }
      } catch (error) {
        console.error("Failed to load dashboard", error);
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
    },
    {
      label: "Pest watch",
      value: "2 zones",
      note: "Monitor infestation risk",
      IconComponent: PestIcon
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
          <button className="ghost-button">Add plant</button>
          <button className="primary-button">New diagnosis</button>
        </div>
      </header>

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
            {data.tasks.map((task) => (
              <article key={task.id} className="task-item">
                <div className="task-time">{task.time}</div>
                <div>
                  <h4>{task.title}</h4>
                  <p className="muted-copy">{task.detail}</p>
                </div>
                <span className="task-dot" />
              </article>
            ))}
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
            {data.alerts.map((alert) => (
              <article key={alert.id} className="alert-item">
                <div className="alert-copy">
                  <div className="thumb-chip" aria-hidden="true">
                    {alert.plant.slice(0, 2).toUpperCase()}
                  </div>
                  <h4>{alert.plant}</h4>
                  <p className="muted-copy">{alert.detail}</p>
                </div>
                <span
                  className={`badge ${
                    alert.status === "Healthy" ? "badge-safe" : "badge-warning"
                  }`}
                >
                  {alert.status}
                </span>
              </article>
            ))}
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

          {data.diagnoses.map((item) => (
            <article key={item.id} className="diagnosis-item">
              <div className="diagnosis-topline">
                <h4>{item.name}</h4>
                <span className="confidence">{item.confidence}</span>
              </div>
              <p className="diagnosis-issue">{item.issue}</p>
              <div className="action-chip-row">
                <span className="action-chip">Inspect</span>
                <span className="action-chip">Treat</span>
                <span className="action-chip">Log</span>
              </div>
            </article>
          ))}
        </article>

        <article className="panel support-panel">
          <p className="section-kicker">User flow</p>
          <h3>Quick actions</h3>
          <div className="quick-action-grid">
            <button className="quick-tile">Check plants</button>
            <button className="quick-tile">Upload photo</button>
            <button className="quick-tile">View pests</button>
            <button className="quick-tile">Review alerts</button>
          </div>
        </article>
      </section>
    </>
  );
}
