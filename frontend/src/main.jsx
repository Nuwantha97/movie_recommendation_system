import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Remove the boot loader once React has painted its first frame
requestAnimationFrame(() =>
  requestAnimationFrame(() => {
    const loader = document.getElementById("boot-loader");
    if (loader) {
      loader.classList.add("hide");
      setTimeout(() => loader.remove(), 300);
    }
  })
);