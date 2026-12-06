import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import { resolveRoute } from "./routes";
import "./styles.css";

const root = document.getElementById("root");
const initialPath = root.dataset.route ?? resolveRoute(location.pathname, location.hash).path;
const app = <StrictMode><App initialPath={initialPath} /></StrictMode>;

if (root.dataset.route) hydrateRoot(root, app);
else createRoot(root).render(app);
