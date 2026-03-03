import React, { useState, useEffect } from "react";
import { Quote, ConfigOption } from "../types";

interface QuoteModalProps {
  quote: Quote;
  onClose: () => void;
}

const QuoteModal: React.FC<QuoteModalProps> = ({ quote, onClose }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    customerName: quote.customerName,
    customerEmail: quote.customerEmail,
    customerPhone: quote.customerPhone,
    width: quote.width.toString(),
    height: quote.height.toString(),
    frameMaterial: quote.frameMaterial,
    mountMaterial: quote.mountMaterial,
    glassType: quote.glassType,
    description: quote.description,
    notes: quote.notes,
    price: quote.price.toString(),
    status: quote.status,
    scheduledDate: quote.scheduledDate || "",
  });

  const [frameMaterials, setFrameMaterials] = useState<ConfigOption[]>([]);
  const [mountMaterials, setMountMaterials] = useState<ConfigOption[]>([]);
  const [glassTypes, setGlassTypes] = useState<ConfigOption[]>([]);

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

  const handleSave = async () => {
    try {
      const updatedQuote: Partial<Quote> = {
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
        price: parseFloat(formData.price),
        status: formData.status,
        scheduledDate: formData.scheduledDate || undefined,
      };

      await window.electronAPI.updateQuote(quote.id!, updatedQuote);
      alert("Quote updated successfully!");
      onClose();
    } catch (error) {
      console.error("Error updating quote:", error);
      alert("Error updating quote");
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-GB");
  };

  const getQuoteHtml = () => {
    // Format quote number with leading zeros for filename
    const quoteNumber = quote.id?.toString().padStart(5, "0") || "00000";
    const filename = `YBF_Quote_${quoteNumber}`;

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${filename}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            h1 { color: #2c3e50; margin-bottom: 5px; }
            h2 { color: #34495e; border-bottom: 2px solid #3498db; padding-bottom: 5px; margin-top: 30px; }
            .header { text-align: center; margin-bottom: 40px; }
            .section { margin-bottom: 30px; }
            .row { display: flex; margin-bottom: 10px; }
            .label { font-weight: bold; width: 180px; }
            .value { flex: 1; }
            .notes { background: #f5f5f5; padding: 15px; border-radius: 4px; white-space: pre-wrap; }
            .price { font-size: 24px; font-weight: bold; color: #27ae60; text-align: right; margin-top: 30px; }
            @media print {
              body { padding: 20px; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>You've Been Framed</h1>
            <p>Picture Framing Quote</p>
          </div>

          <div style="text-align: right; color: #7f8c8d; margin-bottom: 20px;">
            Quote #${quote.id}<br>
            Date: ${formatDate(quote.createdAt)}
          </div>

          <div class="section">
            <h2>Customer Information</h2>
            <div class="row">
              <div class="label">Name:</div>
              <div class="value">${quote.customerName}</div>
            </div>
            <div class="row">
              <div class="label">Email:</div>
              <div class="value">${quote.customerEmail}</div>
            </div>
            <div class="row">
              <div class="label">Phone:</div>
              <div class="value">${quote.customerPhone}</div>
            </div>
          </div>

          <div class="section">
            <h2>Frame Specifications</h2>
            <div class="row">
              <div class="label">Dimensions:</div>
              <div class="value">${quote.width}cm × ${quote.height}cm</div>
            </div>
            <div class="row">
              <div class="label">Frame Material:</div>
              <div class="value">${quote.frameMaterial}</div>
            </div>
            <div class="row">
              <div class="label">Mount Material:</div>
              <div class="value">${quote.mountMaterial}</div>
            </div>
            <div class="row">
              <div class="label">Glass Type:</div>
              <div class="value">${quote.glassType}</div>
            </div>
            ${
              quote.description
                ? `
            <div class="row">
              <div class="label">Description:</div>
              <div class="value">${quote.description}</div>
            </div>
            `
                : ""
            }
          </div>

          ${
            quote.notes
              ? `
          <div class="section">
            <h2>Notes</h2>
            <div class="notes">${quote.notes}</div>
          </div>
          `
              : ""
          }

          <div class="section">
            <h2>Status & Scheduling</h2>
            <div class="row">
              <div class="label">Status:</div>
              <div class="value">${quote.status.charAt(0).toUpperCase() + quote.status.slice(1)}</div>
            </div>
            ${
              quote.scheduledDate
                ? `
            <div class="row">
              <div class="label">Scheduled Date:</div>
              <div class="value">${quote.scheduledDate}</div>
            </div>
            `
                : ""
            }
          </div>

          <div class="price">
            Total Price: £${quote.price.toFixed(2)}
          </div>

          <div style="margin-top: 60px; text-align: center; color: #7f8c8d; font-size: 12px;">
            <p>Thank you for choosing You've Been Framed</p>
          </div>
        </body>
      </html>
    `;
  };

  const handlePrint = () => {
    // Create a new window for printing
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const printContent = getQuoteHtml();

    printWindow.document.write(printContent);
    printWindow.document.close();

    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
  };

  const handleSavePdf = async () => {
    try {
      const quoteNumber = quote.id?.toString().padStart(5, "0") || "00000";
      const filename = `YBF_Quote_${quoteNumber}.pdf`;
      const htmlContent = getQuoteHtml();

      const savedPath = await window.electronAPI.printToPdf(
        htmlContent,
        filename,
      );

      if (savedPath) {
        alert(`PDF saved successfully to:\n${savedPath}`);
      } else {
        alert("Save cancelled");
      }
    } catch (error) {
      console.error("Error saving PDF:", error);
      alert("Error saving PDF file");
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Quote #{quote.id}</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        {!isEditing ? (
          <div>
            <div className="form-section">
              <h2>Customer Information</h2>
              <p>
                <strong>Name:</strong> {quote.customerName}
              </p>
              <p>
                <strong>Email:</strong> {quote.customerEmail}
              </p>
              <p>
                <strong>Phone:</strong> {quote.customerPhone}
              </p>
            </div>

            <div className="form-section">
              <h2>Frame Specifications</h2>
              <p>
                <strong>Dimensions:</strong> {quote.width}cm × {quote.height}cm
              </p>
              <p>
                <strong>Frame Material:</strong> {quote.frameMaterial}
              </p>
              <p>
                <strong>Mount Material:</strong> {quote.mountMaterial}
              </p>
              <p>
                <strong>Glass Type:</strong> {quote.glassType}
              </p>
              <p>
                <strong>Description:</strong> {quote.description || "N/A"}
              </p>
            </div>

            <div className="form-section">
              <h2>Details</h2>
              <p>
                <strong>Notes:</strong>
              </p>
              <p
                style={{
                  whiteSpace: "pre-wrap",
                  background: "#f5f5f5",
                  padding: "10px",
                  borderRadius: "4px",
                }}
              >
                {quote.notes || "No notes"}
              </p>
              <p>
                <strong>Price:</strong> £{quote.price.toFixed(2)}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                {quote.status.charAt(0).toUpperCase() + quote.status.slice(1)}
              </p>
              {quote.scheduledDate && (
                <p>
                  <strong>Scheduled Date:</strong> {quote.scheduledDate}
                </p>
              )}
              <p>
                <strong>Created:</strong> {formatDate(quote.createdAt)}
              </p>
              <p>
                <strong>Last Updated:</strong> {formatDate(quote.updatedAt)}
              </p>
            </div>

            <div className="button-group">
              <button
                className="btn-primary"
                onClick={() => setIsEditing(true)}
              >
                Edit Quote
              </button>
              <button className="btn-success" onClick={handlePrint}>
                Print Quote
              </button>
              <button className="btn-success" onClick={handleSavePdf}>
                Save as PDF
              </button>
              <button className="btn-secondary" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
          >
            <div className="form-section">
              <h2>Customer Information</h2>
              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-section">
              <h2>Frame Specifications</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>Width (cm)</label>
                  <input
                    type="number"
                    name="width"
                    value={formData.width}
                    onChange={handleChange}
                    step="0.05"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Height (cm)</label>
                  <input
                    type="number"
                    name="height"
                    value={formData.height}
                    onChange={handleChange}
                    step="0.05"
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Frame Material</label>
                <select
                  name="frameMaterial"
                  value={formData.frameMaterial}
                  onChange={handleChange}
                  required
                >
                  {frameMaterials.map((material) => (
                    <option key={material.id} value={material.name}>
                      {material.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Mount Material</label>
                <select
                  name="mountMaterial"
                  value={formData.mountMaterial}
                  onChange={handleChange}
                  required
                >
                  {mountMaterials.map((material) => (
                    <option key={material.id} value={material.name}>
                      {material.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Glass Type</label>
                <select
                  name="glassType"
                  value={formData.glassType}
                  onChange={handleChange}
                  required
                >
                  {glassTypes.map((glass) => (
                    <option key={glass.id} value={glass.name}>
                      {glass.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-section">
              <h2>Additional Details</h2>
              <div className="form-group">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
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
                  <label>Price (£)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    step="0.01"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="button-group">
              <button type="submit" className="btn-success">
                Save Changes
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default QuoteModal;
