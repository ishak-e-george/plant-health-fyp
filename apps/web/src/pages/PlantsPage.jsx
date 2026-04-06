import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AddPlantModal from "../components/AddPlantModal";

export default function PlantsPage() {
  const [plants, setPlants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddPlantOpen, setIsAddPlantOpen] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadPlants() {
      try {
        setIsLoading(true);
        const response = await fetch("http://localhost:4000/api/plants");
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error?.message || payload.message || "Failed to load plants.");
        }

        if (!ignore) {
          setPlants(payload);
          setMessage("");
        }
      } catch (error) {
        console.error("Failed to load plants", error);
        if (!ignore) {
          setMessage(error.message || "Failed to load plants from the backend.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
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
          <button className="primary-button" onClick={() => setIsAddPlantOpen(true)}>
            Add plant
          </button>
        </div>
      </header>

      {message ? <p className="muted-copy">{message}</p> : null}

      <section className="panel page-panel">
        <div className="list-grid">
          {isLoading ? (
            <article className="record-card record-card-empty">
              <h3>Loading plants...</h3>
              <p>Fetching plant records from the backend.</p>
            </article>
          ) : plants.length === 0 ? (
            <article className="record-card record-card-empty">
              <h3>No plants yet</h3>
              <p>Create the first plant record to start monitoring and diagnosis.</p>
            </article>
          ) : (
            plants.map((plant) => (
              <article key={plant.id} className="record-card">
                <div className="plant-photo" aria-hidden="true">
                  {plant.name.slice(0, 1)}
                </div>
                <div className="record-header">
                  <div>
                    <h3>{plant.name}</h3>
                    <p>{plant.location || "Location not set"}</p>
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
                      <span style={{ width: plant.moisture === "--" ? "0%" : plant.moisture }} />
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
            ))
          )}
        </div>
      </section>

      <AddPlantModal
        isOpen={isAddPlantOpen}
        onClose={() => setIsAddPlantOpen(false)}
        onPlantCreated={(plant) => {
          setMessage(`Plant "${plant.name}" created successfully.`);
          setPlants((current) => [
            {
              ...plant,
              status: "Healthy",
              moisture: "--",
              lastUpdated: "No readings yet"
            },
            ...current
          ]);
        }}
      />
    </>
  );
}
