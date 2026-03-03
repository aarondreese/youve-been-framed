import React, { useState, useEffect } from "react";
import { ConfigOption } from "../types";

const Configuration: React.FC = () => {
  const [frameMaterials, setFrameMaterials] = useState<ConfigOption[]>([]);
  const [mountMaterials, setMountMaterials] = useState<ConfigOption[]>([]);
  const [glassTypes, setGlassTypes] = useState<ConfigOption[]>([]);

  const [newOption, setNewOption] = useState({
    type: "frame" as "frame" | "mount" | "glass",
    name: "",
    pricePerUnit: "",
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    pricePerUnit: "",
  });

  useEffect(() => {
    loadAllOptions();
  }, []);

  const loadAllOptions = async () => {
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

  const handleAddOption = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await window.electronAPI.createConfigOption({
        type: newOption.type,
        name: newOption.name,
        pricePerUnit: parseFloat(newOption.pricePerUnit),
        active: true,
      });

      setNewOption({
        type: "frame",
        name: "",
        pricePerUnit: "",
      });

      loadAllOptions();
    } catch (error) {
      console.error("Error adding option:", error);
      alert("Error adding option");
    }
  };

  const handleStartEdit = (option: ConfigOption) => {
    setEditingId(option.id!);
    setEditFormData({
      name: option.name,
      pricePerUnit: option.pricePerUnit.toString(),
    });
  };

  const handleSaveEdit = async (id: number) => {
    try {
      await window.electronAPI.updateConfigOption(id, {
        name: editFormData.name,
        pricePerUnit: parseFloat(editFormData.pricePerUnit),
      });

      setEditingId(null);
      loadAllOptions();
    } catch (error) {
      console.error("Error updating option:", error);
      alert("Error updating option");
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditFormData({
      name: "",
      pricePerUnit: "",
    });
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this option?")) {
      try {
        await window.electronAPI.deleteConfigOption(id);
        loadAllOptions();
      } catch (error) {
        console.error("Error deleting option:", error);
        alert("Error deleting option");
      }
    }
  };

  const renderOptionsTable = (
    options: ConfigOption[],
    title: string,
    unit: string,
  ) => (
    <div className="config-section">
      <h3>{title}</h3>
      {options.length === 0 ? (
        <p style={{ color: "#7f8c8d" }}>No options configured</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Price ({unit})</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {options.map((option) => (
              <tr key={option.id}>
                <td>
                  {editingId === option.id ? (
                    <input
                      type="text"
                      value={editFormData.name}
                      onChange={(e) =>
                        setEditFormData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                    />
                  ) : (
                    option.name
                  )}
                </td>
                <td>
                  {editingId === option.id ? (
                    <input
                      type="number"
                      step="0.01"
                      value={editFormData.pricePerUnit}
                      onChange={(e) =>
                        setEditFormData((prev) => ({
                          ...prev,
                          pricePerUnit: e.target.value,
                        }))
                      }
                    />
                  ) : (
                    `£${option.pricePerUnit.toFixed(2)}`
                  )}
                </td>
                <td>
                  {editingId === option.id ? (
                    <div className="action-buttons">
                      <button
                        className="btn-success"
                        onClick={() => handleSaveEdit(option.id!)}
                      >
                        Save
                      </button>
                      <button
                        className="btn-secondary"
                        onClick={handleCancelEdit}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="action-buttons">
                      <button
                        className="btn-primary"
                        onClick={() => handleStartEdit(option)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-danger"
                        onClick={() => handleDelete(option.id!)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>Configuration</h1>
        <p>Manage frame materials, mounts, and glass types</p>
      </div>

      <div className="form-container" style={{ marginBottom: "30px" }}>
        <h2 style={{ marginBottom: "20px" }}>Add New Option</h2>
        <form onSubmit={handleAddOption}>
          <div className="form-row">
            <div className="form-group">
              <label>Type *</label>
              <select
                value={newOption.type}
                onChange={(e) =>
                  setNewOption((prev) => ({
                    ...prev,
                    type: e.target.value as "frame" | "mount" | "glass",
                  }))
                }
                required
              >
                <option value="frame">Frame Material</option>
                <option value="mount">Mount Material</option>
                <option value="glass">Glass Type</option>
              </select>
            </div>
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                value={newOption.name}
                onChange={(e) =>
                  setNewOption((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g., Oak Wood, Standard Glass"
                required
              />
            </div>
            <div className="form-group">
              <label>
                Price (
                {newOption.type === "frame" ? "£/linear meter" : "£/sq meter"})
                *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={newOption.pricePerUnit}
                onChange={(e) =>
                  setNewOption((prev) => ({
                    ...prev,
                    pricePerUnit: e.target.value,
                  }))
                }
                placeholder="0.00"
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Add Option
          </button>
        </form>
      </div>

      {renderOptionsTable(frameMaterials, "Frame Materials", "£/m")}
      {renderOptionsTable(mountMaterials, "Mount Materials", "£/m²")}
      {renderOptionsTable(glassTypes, "Glass Types", "£/m²")}
    </div>
  );
};

export default Configuration;
