import React from "react";
import { initializeStorage } from "./shared/storage/gameSave";
import { SaveNotice } from "./shared/storage/SaveNotice";
import { withBase } from "./shared/basePath";
import { guestNames, originals, setProfile, type Names, type Memories } from "./app/profile";
import { Entrance } from "./flows/access/Entrance";
import { restore, watchPrivateSession } from "./flows/access/private";
import ReactDOM from "react-dom/client";
import "./styles.css";

document.documentElement.style.setProperty(
  "--app-pointer-cursor",
  `url("${withBase("/images/pointer.png")}"), auto`
);

const root = ReactDOM.createRoot(document.getElementById("root")!);
async function enter(names: Names, content?: Memories) {
  setProfile(names, content);
  if (content) watchPrivateSession();
  const { default: App } = await import("./App");
  root.render(<React.StrictMode><App /><SaveNotice /></React.StrictMode>);
}

async function start() {
  let content: Memories | undefined;
  let retry = false;
  try { content = await restore(); } catch { retry = true; }
  await initializeStorage(!!content);
  const guest = guestNames();
  if (content) return enter(originals, content);
  if (!retry && location.hash !== "#names") {
    return enter(guest ?? { creator: "Alex", recipient: "Robin", pet: "Luna" });
  }
  if (location.hash === "#names") history.replaceState(null, "", location.pathname + location.search);
  root.render(<Entrance enter={names => void enter(names)} retry={retry} />);
}
void start();
