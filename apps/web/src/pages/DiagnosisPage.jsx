import { useEffect, useState } from "react";

export default function DiagnosisPage() {
  const [diagnoses, setDiagnoses] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageName, setImageName] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadDiagnoses() {
      try {
        const response = await fetch("http://localhost:4000/api/diagnoses");
        const payload = await response.json();

        if (!ignore) {
          setDiagnoses(payload);
        }
      } catch (error) {
        console.error("Failed to load diagnoses", error);
      }
    }

    loadDiagnoses();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (selectedImage) {
        URL.revokeObjectURL(selectedImage);
      }
    };
  }, [selectedImage]);

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (selectedImage) {
      URL.revokeObjectURL(selectedImage);
    }

    setSelectedImage(URL.createObjectURL(file));
    setImageName(file.name);
  }

  return (
    <>
      <header className="topbar">
        <div>
          <p className="section-kicker">Diagnosis</p>
          <h2>Diagnosis results</h2>
          <p className="muted">
            This page should explain the issue and recommend the next action in
            plain language.
          </p>
        </div>

        <div className="topbar-actions">
          <button className="primary-button">Upload image</button>
        </div>
      </header>

      <section className="content-grid">
        <article className="panel">
          <p className="section-kicker">New check</p>
          <h3>Start a diagnosis</h3>
          <div className="form-card">
            <label className="field">
              <span>Plant name</span>
              <input type="text" placeholder="Tomato Row A" />
            </label>
            <label className="field">
              <span>Symptoms</span>
              <textarea
                rows="4"
                placeholder="Yellow leaves, dry soil, spots on lower leaves"
              />
            </label>
            <label className="upload-card" htmlFor="plant-image">
              <input
                id="plant-image"
                type="file"
                accept="image/*"
                className="file-input"
                onChange={handleImageChange}
              />
              <span className="upload-title">Upload a plant photo</span>
              <span className="upload-copy">
                Clear photos of leaves or stems help the diagnosis page feel more
                real and useful.
              </span>
              <span className="upload-chip">
                {imageName || "Choose image"}
              </span>
            </label>
            {selectedImage ? (
              <div className="image-preview-card">
                <img src={selectedImage} alt="Selected plant preview" />
              </div>
            ) : null}
            <button className="primary-button form-button">Analyze plant</button>
          </div>
        </article>

        <article className="panel">
          <p className="section-kicker">Latest results</p>
          <h3>Recent diagnoses</h3>
          <div className="diagnosis-stack">
            {diagnoses.map((item) => (
              <article key={item.id} className="diagnosis-item">
                <div className="diagnosis-topline">
                  <h4>{item.name}</h4>
                  <span className="confidence">{item.confidence}</span>
                </div>
                <p className="diagnosis-issue">{item.issue}</p>
                <p>{item.action}</p>
              </article>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}
