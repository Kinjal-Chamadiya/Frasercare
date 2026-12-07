import { ChevronDown, MapPin } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { provinceLabel } from "../domain/pharmacy";
import { useAsyncData } from "../hooks/useAsyncData";
import { Menu, MenuItem } from "./Menu";
import { usePharmacySelection, useServices } from "./ServicesProvider";

export function LocationSwitcher() {
  const navigate = useNavigate();
  const { pharmacy } = useServices();
  const { locationId, revision } = usePharmacySelection();
  const locations = useAsyncData(`locations|${revision}`, true, () => pharmacy.listLocations());
  const [known, setKnown] = useState(locations.data ?? []);
  if (locations.data && locations.data !== known) setKnown(locations.data);
  const [error, setError] = useState<string | null>(null);
  const rows = locations.data ?? known;
  const current = rows.find((location) => location.id === locationId);

  return (
    <Menu
      label="Location"
      align="end"
      trigger={({ open, toggle }) => (
        <button type="button" className="fc-lang" aria-expanded={open} aria-haspopup="menu" onClick={toggle}>
          <MapPin size={16} aria-hidden="true" />
          <span className="fc-switch-label">{current?.name ?? "Location"}</span>
          <ChevronDown size={14} />
        </button>
      )}
    >
      {locations.error ? <MenuItem disabled>{locations.error}</MenuItem> : null}
      {error ? <MenuItem disabled>{error}</MenuItem> : null}
      {rows.map((location) => (
        <MenuItem
          key={location.id}
          onClick={() => {
            try {
              pharmacy.selectLocation(location.id);
              setError(null);
              navigate(`/settings/locations/${location.id}?view=1`);
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : "That location is not available.");
            }
          }}
        >
          <span>
            {location.name}
            {location.id === locationId ? " · Current" : ""}
            <small>
              {location.city}, {provinceLabel(location.province)}
            </small>
          </span>
        </MenuItem>
      ))}
    </Menu>
  );
}
