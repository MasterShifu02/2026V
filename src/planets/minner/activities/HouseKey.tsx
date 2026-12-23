import { names } from "../../../app/profile";
import { useEffect, useState } from "react";
import { LooseKey } from "./KeyBow";
import "./house-key.css";

export function HouseKey() {
  const [found, setFound] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setFound(false), 2350);
    return () => clearTimeout(timer);
  }, []);

  return found ? (
    <span className="house-key" role="status">
      <LooseKey />
      <span className="winter__voice">{names.pet} fant nøkkelen!</span>
    </span>
  ) : null;
}
