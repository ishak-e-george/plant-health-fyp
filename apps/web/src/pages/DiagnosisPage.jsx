import { useEffect, useRef, useState } from "react";

function mapImageDiagnosisToCard(diagnosis, plantName) {
  return {
    id: diagnosis.id,
    name: plantName,
    issue: diagnosis.issueLabel,
    confidence: `${Math.round(diagnosis.confidence * 100)}%`,
    action: diagnosis.recommendation ?? "Review the uploaded image and compare it with sensor findings."
  };
}

function mapFusedDiagnosisToCard(diagnosis, plantName) {
  return {
    id: diagnosis.id,
    name: plantName,
    issue: diagnosis.likelyCause ?? diagnosis.severity,
    confidence: `${Math.round(diagnosis.confidence * 100)}%`,
    action: diagnosis.nextAction ?? diagnosis.finalSummary
  };
}

export default function DiagnosisPage() {
  const [diagnoses, setDiagnoses] = useState([]);
  const [plants, setPlants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPlantId, setSelectedPlantId] = useState("");
  const [selectedPlantName, setSelectedPlantName] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [imageName, setImageName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    let ignore = false;

    async function loadPageData() {
      try {
        setIsLoading(true);
        const [diagnosesResponse, plantsResponse] = await Promise.all([
          fetch("http://localhost:4000/api/diagnoses"),
          fetch("http://localhost:4000/api/plants")
        ]);

        const [diagnosesPayload, plantsPayload] = await Promise.all([
          diagnosesResponse.json(),
          plantsResponse.json()
        ]);

        if (!diagnosesResponse.ok || !plantsResponse.ok) {
          throw new Error(
            diagnosesPayload.error?.message ||
              diagnosesPayload.message ||
              plantsPayload.error?.message ||
              plantsPayload.message ||
              "Failed to load diagnosis data."
          );
        }

        if (!ignore) {
          setDiagnoses(diagnosesPayload);
          setPlants(plantsPayload);

          if (plantsPayload.length > 0) {
            setSelectedPlantId(plantsPayload[0].id);
            setSelectedPlantName(plantsPayload[0].name);
          }

          setMessage("");
        }
      } catch (error) {
        console.error("Failed to load diagnosis page data", error);
        if (!ignore) {
          setMessage(error.message || "Failed to load diagnosis page data.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadPageData();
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

    setSelectedFile(file);
    setSelectedImage(URL.createObjectURL(file));
    setImageName(file.name);
    setMessage("");
  }

  function handlePlantChange(event) {
    const plantId = event.target.value;
    setSelectedPlantId(plantId);

    const plant = plants.find((item) => item.id === plantId);
    setSelectedPlantName(plant?.name ?? "");
  }

  async function handleAnalyze(event) {
    event.preventDefault();

    if (!selectedPlantId || !selectedFile) {
      setMessage("Select a plant and choose an image before analysis.");
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");

      const formData = new FormData();
      formData.append("image", selectedFile);
      formData.append("sourceType", "manual_upload");

      const uploadResponse = await fetch(
        `http://localhost:4000/api/plants/${selectedPlantId}/images`,
        {
          method: "POST",
          body: formData
        }
      );

      if (!uploadResponse.ok) {
        const uploadPayload = await uploadResponse.json();
        throw new Error(uploadPayload.error?.message || uploadPayload.message || "Image upload failed.");
      }

      const uploadedImage = await uploadResponse.json();
      const diagnosisResponse = await fetch("http://localhost:4000/api/diagnoses/image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plantId: selectedPlantId,
          imageId: uploadedImage.id
        })
      });

      if (!diagnosisResponse.ok) {
        const diagnosisPayload = await diagnosisResponse.json();
        throw new Error(
          diagnosisPayload.error?.message || diagnosisPayload.message || "Image diagnosis failed."
        );
      }

      const diagnosis = await diagnosisResponse.json();
      const fusionResponse = await fetch("http://localhost:4000/api/diagnoses/fuse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plantId: selectedPlantId
        })
      });

      let diagnosisCard = mapImageDiagnosisToCard(diagnosis, selectedPlantName);

      if (fusionResponse.ok) {
        const fusedDiagnosis = await fusionResponse.json();
        diagnosisCard = mapFusedDiagnosisToCard(fusedDiagnosis, selectedPlantName);
      }

      setDiagnoses((current) => [
        diagnosisCard,
        ...current.filter((item) => item.id !== diagnosisCard.id)
      ]);
      setMessage("Image uploaded, analyzed, and fused with the latest plant state.");
    } catch (error) {
      console.error("Failed to analyze image", error);
      setMessage("Image analysis failed. Check the backend and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <header className="topbar">
        <div>
          <p className="section-kicker">Diagnosis</p>
          <h2>Diagnosis results</h2>
          <p className="muted">Photo first, answer fast.</p>
        </div>

        <div className="topbar-actions">
          <button
            className="primary-button"
            disabled={isSubmitting || plants.length === 0}
            onClick={() => fileInputRef.current?.click()}
          >
            {isSubmitting ? "Analyzing..." : "Upload image"}
          </button>
        </div>
      </header>

      <section className="content-grid">
        <article className="panel">
          <p className="section-kicker">New check</p>
          <h3>Start a diagnosis</h3>
          <form className="form-card" onSubmit={handleAnalyze}>
            <label className="field">
              <span>Plant</span>
              <select value={selectedPlantId} onChange={handlePlantChange}>
                <option value="">Select a plant</option>
                {plants.map((plant) => (
                  <option key={plant.id} value={plant.id}>
                    {plant.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Symptoms</span>
              <textarea
                rows="3"
                placeholder="Yellow leaves, dry soil, spots"
                readOnly
                value="Upload an image to run image diagnosis, then the page attempts fusion with the latest plant state."
              />
            </label>
            <label className="upload-card" htmlFor="plant-image">
              <input
                id="plant-image"
                type="file"
                accept="image/*"
                className="file-input"
                ref={fileInputRef}
                onChange={handleImageChange}
              />
              <span className="upload-title">Upload a plant photo</span>
              <span className="upload-chip">{imageName || "Choose image"}</span>
            </label>
            {selectedImage ? (
              <div className="image-preview-card">
                <img src={selectedImage} alt="Selected plant preview" />
              </div>
            ) : null}
            {message ? <p className="muted-copy">{message}</p> : null}
            <button
              className="primary-button form-button"
              type="submit"
              disabled={isSubmitting || plants.length === 0}
            >
              {isSubmitting ? "Analyzing image..." : "Analyze plant"}
            </button>
          </form>
        </article>

        <article className="panel">
          <p className="section-kicker">Latest results</p>
          <h3>Recent diagnoses</h3>
          <div className="diagnosis-stack">
            {isLoading ? (
              <p className="muted-copy">Loading diagnoses...</p>
            ) : diagnoses.length === 0 ? (
              <p className="muted-copy">No diagnoses have been generated yet.</p>
            ) : (
              diagnoses.map((item) => (
                <article key={item.id} className="diagnosis-item">
                  <div className="diagnosis-topline">
                    <h4>{item.name}</h4>
                    <span className="confidence">{item.confidence}</span>
                  </div>
                  <p className="diagnosis-issue">{item.issue}</p>
                  <div className="severity-row">
                    <span className="severity-pill severity-medium">Action needed</span>
                    <span className="muted-copy">{item.action}</span>
                  </div>
                </article>
              ))
            )}
          </div>
        </article>
      </section>
    </>
  );
}
