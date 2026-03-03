import React, { useState, useEffect } from "react";
import { Quote, ConfigOption } from "../types";

const NewQuote: React.FC = () => {
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    width: "",
    height: "",
    frameMaterial: "",
    mountMaterial: "",
    glassType: "",
    description: "",
    notes: "",
    price: "",
    status: "quote" as "quote" | "job" | "completed",
    scheduledDate: "",
  });

  const [frameMaterials, setFrameMaterials] = useState<ConfigOption[]>([]);
  const [mountMaterials, setMountMaterials] = useState<ConfigOption[]>([]);
  const [glassTypes, setGlassTypes] = useState<ConfigOption[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    loadConfigOptions();
  }, []);

  const loadConfigOptions = async () => {
    try {
      const frames = await window.electronAPI.getConfigOptions("frame");
      const mounts = await window.electronAPI.getConfigOptions("mount");
      const glass = await window.electronAPI.getConfigOptions("glass");

      setFrameMaterials(frames);
      setMountMaterials(mounts);
      setGlassTypes(glass);
    } catch (error) {
      console.error("Error loading config options:", error);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const calculatePrice = () => {
    const widthCm = parseFloat(formData.width) || 0;
    const heightCm = parseFloat(formData.height) || 0;

    // Convert cm to meters for calculation
    const widthM = widthCm / 100;
    const heightM = heightCm / 100;
    const perimeterM = (widthM + heightM) * 2;
    const areaM2 = widthM * heightM;

    const frameOption = frameMaterials.find(
      (f) => f.name === formData.frameMaterial,
    );
    const mountOption = mountMaterials.find(
      (m) => m.name === formData.mountMaterial,
    );
    const glassOption = glassTypes.find((g) => g.name === formData.glassType);

    let price = 0;

    if (frameOption) {
      price += perimeterM * frameOption.pricePerUnit;
    }

    if (mountOption) {
      price += areaM2 * mountOption.pricePerUnit;
    }

    if (glassOption) {
      price += areaM2 * glassOption.pricePerUnit;
    }

    setFormData((prev) => ({
      ...prev,
      price: price.toFixed(2),
    }));
  };

  useEffect(() => {
    if (
      formData.width &&
      formData.height &&
      formData.frameMaterial &&
      formData.mountMaterial &&
      formData.glassType &&
      frameMaterials.length > 0 &&
      mountMaterials.length > 0 &&
      glassTypes.length > 0
    ) {
      calculatePrice();
    }
  }, [
    formData.width,
    formData.height,
    formData.frameMaterial,
    formData.mountMaterial,
    formData.glassType,
    frameMaterials,
    mountMaterials,
    glassTypes,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const quote: Omit<Quote, "id" | "createdAt" | "updatedAt"> = {
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        width: parseFloat(formData.width),
        height: parseFloat(formData.height),
        frameMaterial: formData.frameMaterial,
        mountMaterial: formData.mountMaterial,
        glassType: formData.glassType,
        description: formData.description,
        notes: formData.notes,
        price: parseFloat(formData.price) || 0,
        status: formData.status,
        scheduledDate: formData.scheduledDate || undefined,
      };

      await window.electronAPI.createQuote(quote);

      // Reset form
      setFormData({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        width: "",
        height: "",
        frameMaterial: "",
        mountMaterial: "",
        glassType: "",
        description: "",
        notes: "",
        price: "",
        status: "quote",
        scheduledDate: "",
      });

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Error creating quote:", error);
      alert("Error creating quote. Please try again.");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Create New Quote</h1>
        <p>Enter customer details and frame specifications</p>
      </div>

      {showSuccess && (
        <div
          style={{
            background: "#27ae60",
            color: "white",
            padding: "15px",
            borderRadius: "4px",
            marginBottom: "20px",
          }}
        >
          Quote created successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-container">
        <div className="form-section">
          <h2>Customer Information</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Customer Name *</label>
              <input
                type="text"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                name="customerEmail"
                value={formData.customerEmail}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="customerPhone"
                value={formData.customerPhone}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Frame Specifications</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Width (cm) *</label>
              <input
                type="number"
                name="width"
                value={formData.width}
                onChange={handleChange}
                step="0.05"
                min="0"
                required
              />
            </div>
            <div className="form-group">
              <label>Height (cm) *</label>
              <input
                type="number"
                name="height"
                value={formData.height}
                onChange={handleChange}
                step="0.05"
                min="0"
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Frame Material *</label>
              <select
                name="frameMaterial"
                value={formData.frameMaterial}
                onChange={handleChange}
                required
              >
                <option value="">Select frame material</option>
                {frameMaterials.map((material) => (
                  <option key={material.id} value={material.name}>
                    {material.name} (£{material.pricePerUnit.toFixed(2)}/m)
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Mount Material *</label>
              <select
                name="mountMaterial"
                value={formData.mountMaterial}
                onChange={handleChange}
                required
              >
                <option value="">Select mount material</option>
                {mountMaterials.map((material) => (
                  <option key={material.id} value={material.name}>
                    {material.name} (£{material.pricePerUnit.toFixed(2)}/m²)
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Glass Type *</label>
              <select
                name="glassType"
                value={formData.glassType}
                onChange={handleChange}
                required
              >
                <option value="">Select glass type</option>
                {glassTypes.map((glass) => (
                  <option key={glass.id} value={glass.name}>
                    {glass.name} (£{glass.pricePerUnit.toFixed(2)}/m²)
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group full-width">
              <label>Description</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief description of the framing project"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Additional Details</h2>
          <div className="form-row">
            <div className="form-group full-width">
              <label>Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Any additional notes or special requirements..."
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Status *</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
              >
                <option value="quote">Quote</option>
                <option value="job">Confirmed Job</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Scheduled Date</label>
              <input
                type="date"
                name="scheduledDate"
                value={formData.scheduledDate}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Price (£) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
            </div>
          </div>
        </div>

        <div className="button-group">
          <button type="submit" className="btn-primary">
            Create Quote
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              if (confirm("Are you sure you want to clear the form?")) {
                setFormData({
                  customerName: "",
                  customerEmail: "",
                  customerPhone: "",
                  width: "",
                  height: "",
                  frameMaterial: "",
                  mountMaterial: "",
                  glassType: "",
                  description: "",
                  notes: "",
                  price: "",
                  status: "quote",
                  scheduledDate: "",
                });
              }
            }}
          >
            Clear Form
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewQuote;
