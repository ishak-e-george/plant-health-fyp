const pestItems = [
  {
    zone: "Tomato Row A",
    risk: "Medium",
    pest: "Aphid activity",
    action: "Inspect undersides of leaves and isolate heavily affected stems."
  },
  {
    zone: "Rose Pot 12",
    risk: "Low",
    pest: "No active infestation",
    action: "Continue visual checks every 2 days."
  },
  {
    zone: "Cucumber Bed",
    risk: "High",
    pest: "Whitefly warning",
    action: "Add sticky traps and review nearby leaves for clusters."
  }
];

export default function PestControlPage() {
  return (
    <>
      <header className="topbar">
        <div>
          <p className="section-kicker">Pest control</p>
          <h2>Pest monitoring</h2>
          <p className="muted">Spot risk fast.</p>
        </div>
      </header>

      <section className="content-grid">
        <article className="panel">
          <p className="section-kicker">Risk overview</p>
          <h3>Current pest status</h3>
          <div className="summary-grid summary-grid-compact">
            <article className="summary-card pest-summary">
              <p className="summary-label">High risk zones</p>
              <strong>1</strong>
              <span>Immediate inspection needed</span>
            </article>
            <article className="summary-card pest-summary">
              <p className="summary-label">Medium risk zones</p>
              <strong>1</strong>
              <span>Monitor again today</span>
            </article>
            <article className="summary-card pest-summary">
              <p className="summary-label">Protected plants</p>
              <strong>14</strong>
              <span>No active pest warning</span>
            </article>
          </div>
        </article>

        <article className="panel support-panel">
          <p className="section-kicker">Recommended routine</p>
          <h3>What to do</h3>
          <div className="quick-action-grid">
            <button className="quick-tile">Inspect leaves</button>
            <button className="quick-tile">Upload photo</button>
            <button className="quick-tile">Add trap</button>
            <button className="quick-tile">Apply treatment</button>
          </div>
        </article>
      </section>

      <section className="panel page-panel">
        <p className="section-kicker">Active monitoring</p>
        <h3>Pest alerts by zone</h3>
        <div className="alert-list">
          {pestItems.map((item) => (
            <article key={item.zone} className="alert-item">
              <div className="alert-copy">
                <div className="thumb-chip pest-thumb" aria-hidden="true">
                  {item.zone.slice(0, 1)}
                </div>
                <h4>{item.zone}</h4>
                <p className="diagnosis-issue">{item.pest}</p>
                <p className="muted-copy">{item.action}</p>
              </div>
              <span
                className={`badge ${
                  item.risk === "Low" ? "badge-safe" : "badge-warning"
                }`}
              >
                {item.risk} risk
              </span>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
