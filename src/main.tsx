import React from "react";
import App from "./App";
import { withBase } from "./shared/basePath";
import ReactDOM from "react-dom/client";
import "./styles.css";

document.documentElement.style.setProperty(
  "--app-pointer-cursor",
  `url("${withBase("/images/pointer.png")}"), auto`
);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
