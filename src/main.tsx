import React from "react";
import { initializeStorage } from "./shared/storage/gameSave";
import { SaveNotice } from "./shared/storage/SaveNotice";
import App from "./App";
import { withBase } from "./shared/basePath";
import ReactDOM from "react-dom/client";
import "./styles.css";

document.documentElement.style.setProperty(
  "--app-pointer-cursor",
  `url("${withBase("/images/pointer.png")}"), auto`
);

const root = ReactDOM.createRoot(document.getElementById("root")!);
void initializeStorage().then(() =>
  root.render(
    <React.StrictMode>
      <App />
      <SaveNotice />
    </React.StrictMode>
  )
);
