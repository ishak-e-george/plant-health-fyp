import { useEffect, useState } from "react";

const emptyForm = {
  name: "",
  species: "",
  variety: "",
  location: "",
  zoneId: ""
};

export default function AddPlantModal({ isOpen, onClose, onPlantCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [zones, setZones] = useState([]);
  const [isLoadingZones, setIsLoadingZones] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let ignore = false;

    async function loadZones() {
      try {
        setIsLoadingZones(true);
        const response = await fetch("http://localhost:4000/api/zones");
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error?.message || payload.message || "Failed to load zones.");
        }

        if (!ignore) {
          setZones(payload);
          setMessage("");
        }
      } catch (error) {
        if (!ignore) {
          setMessage(error.message || "Failed to load zones.");
        }
      } finally {
        if (!ignore) {
          setIsLoadingZones(false);
        }
      }
    }

    loadZones();

    return () => {
      ignore = true;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value
    }));
  }

  function handleDismiss() {
    if (isSubmitting) {
      return;
    }

    setForm(emptyForm);
    setMessage("");
    onClose();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setMessage("Plant name is required.");
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");

      const response = await fetch("http://localhost:4000/api/plants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: form.name.trim(),
          species: form.species.trim() || null,
          variety: form.variety.trim() || null,
          location: form.location.trim() || null,
          zoneId: form.zoneId || null
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error?.message || payload.message || "Failed to create plant.");
      }

      setForm(emptyForm);
      onPlantCreated(payload);
      onClose();
    } catch (error) {
      setMessage(error.message || "Failed to create plant.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={handleDismiss}>
      <section
        className="panel modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-plant-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="panel-header">
          <div>
            <p className="section-kicker">Plant record</p>
            <h3 id="add-plant-title">Add plant</h3>
          </div>
          <button className="ghost-button modal-close-button" type="button" onClick={handleDismiss}>
            Close
          </button>
        </div>

        <form className="form-card" onSubmit={handleSubmit}>
          <label className="field">
            <span>Plant name</span>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Tomato Row A"
            />
          </label>

          <div className="form-grid-two">
            <label className="field">
              <span>Species</span>
              <input
                name="species"
                value={form.species}
                onChange={handleChange}
                placeholder="Tomato"
              />
            </label>

            <label className="field">
              <span>Variety</span>
              <input
                name="variety"
                value={form.variety}
                onChange={handleChange}
                placeholder="Cherry Tomato"
              />
            </label>
          </div>

          <div className="form-grid-two">
            <label className="field">
              <span>Location</span>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Greenhouse 1"
              />
            </label>

            <label className="field">
              <span>Zone</span>
              <select
                name="zoneId"
                value={form.zoneId}
                onChange={handleChange}
                disabled={isLoadingZones}
              >
                <option value="">No linked zone</option>
                {zones.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {message ? <p className="muted-copy">{message}</p> : null}

          <div className="topbar-actions">
            <button className="ghost-button" type="button" onClick={handleDismiss}>
              Cancel
            </button>
            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Create plant"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
