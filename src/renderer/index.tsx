import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

console.log("Starting React application...");
console.log("electronAPI available:", !!window.electronAPI);

try {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Root element not found!");
  }

  const root = ReactDOM.createRoot(rootElement as HTMLElement);

  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
  console.log("React app rendered successfully");
} catch (error) {
  console.error("Error rendering React app:", error);
  document.body.innerHTML = `<div style="color: red; padding: 20px;">
    <h1>Error Loading Application</h1>
    <pre>${error}</pre>
  </div>`;
}
