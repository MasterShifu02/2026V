import { useEffect, useState } from "react";
import { getSave, updateSave } from "../../../shared/storage/gameSave";
import { LooseKey } from "./KeyBow";
import "./house-key.css";

export function HouseKey() {
  const [found, setFound] = useState(() => !getSave().minner.key);

  useEffect(() => {
    if (!found) return;
    updateSave({ minner: { key: true } });
    const timer = setTimeout(() => setFound(false), 2350);
    return () => clearTimeout(timer);
  }, [found]);

  return found ? (
    <span className="house-key" role="status">
      <LooseKey />
      <span className="winter__voice">Freia fant nøkkelen i Adis favorittsokk!</span>
    </span>
  ) : null;
}
