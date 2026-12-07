import { MapPin, Plus, Store } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { EmptyState, ErrorState, LoadingState } from "../components/AsyncState";
import { PageHeader } from "../components/PageHeader";
import { SearchField } from "../components/SearchField";
import { useServices } from "../components/ServicesProvider";
import { hoursSummary, provinceLabel, type PharmacyLocation } from "../domain/pharmacy";
import { useAsyncData } from "../hooks/useAsyncData";

export function LocationListPage() {
  const { pharmacy } = useServices();
  const loaded = useAsyncData("locations", true, () => pharmacy.listLocations());
  const [query, setQuery] = useState("");
  const locations = loaded.data ?? [];
  const filtered = useMemo(() => {
    const rows = loaded.data ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((location) =>
      [location.name, location.city, provinceLabel(location.province), location.phone, location.status]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [loaded.data, query]);
  const active = locations.filter((location) => location.status === "Active").length;

  return (
    <>
      <PageHeader
        crumbsFirst
        title="Location Management"
        subtitle="Manage pharmacy locations and branches."
        icon={<Store size={18} />}
        crumbs={[{ label: "Settings", to: "/settings/pharmacy" }, { label: "Location Management" }]}
        actions={
          <Button to="/settings/locations/new" icon={<Plus size={16} />}>
            Add Location
          </Button>
        }
      />
      <section className="fc-stats fc-stats-compact" aria-label="Location totals">
        <div className="fc-card fc-stat">
          <span className="fc-stat-icon">
            <MapPin size={18} />
          </span>
          <span>
            <strong>{loaded.data ? locations.length : "—"}</strong>
            <span>Total Locations</span>
          </span>
        </div>
        <div className="fc-card fc-stat">
          <span className="fc-stat-icon is-done">
            <Store size={18} />
          </span>
          <span>
            <strong>{loaded.data ? active : "—"}</strong>
            <span>Active Locations</span>
          </span>
        </div>
      </section>
      <section className="fc-card">
        <div className="fc-toolbar">
          <SearchField
            id="location-search"
            label="Search locations"
            value={query}
            onChange={setQuery}
            placeholder="Search name, city, province, or phone"
          />
        </div>
        {loaded.loading ? <LoadingState label="Loading locations…" /> : null}
        {loaded.error ? <ErrorState message={loaded.error} onRetry={loaded.reload} /> : null}
        {!loaded.loading && !loaded.error && filtered.length === 0 ? (
          <EmptyState message={locations.length === 0 ? "No pharmacy locations yet." : "No locations match this search."} />
        ) : null}
        {!loaded.loading && !loaded.error && filtered.length > 0 ? (
          <div className="fc-table-wrap">
            <table className="fc-table">
              <caption className="fc-sr">Pharmacy locations</caption>
              <thead>
                <tr>
                  <th scope="col">Location Name</th>
                  <th scope="col">Province</th>
                  <th scope="col">City</th>
                  <th scope="col">Phone Number</th>
                  <th scope="col">Operating Hours</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((location) => (
                  <LocationRow key={location.id} location={location} />
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </>
  );
}

function LocationRow({ location }: { location: PharmacyLocation }) {
  return (
    <tr>
      <td>{location.name}</td>
      <td>{provinceLabel(location.province)}</td>
      <td>{location.city}</td>
      <td>{location.phone || "—"}</td>
      <td>{hoursSummary(location.hours)}</td>
      <td>
        <span className={location.status === "Active" ? "fc-pill is-open" : "fc-pill is-closed"}>{location.status}</span>
      </td>
      <td className="fc-row-actions">
        <Link className="fc-text-link" to={`/settings/locations/${location.id}?view=1`}>
          View
        </Link>
        <Link className="fc-text-link" to={`/settings/locations/${location.id}`}>
          Edit
        </Link>
      </td>
    </tr>
  );
}
