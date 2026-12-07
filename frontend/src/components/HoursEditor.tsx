import type { DayHours } from "../domain/pharmacy";

export function HoursEditor({
  hours,
  onChange,
  error,
  disabled = false,
}: {
  hours: DayHours[];
  onChange: (hours: DayHours[]) => void;
  error?: string | null;
  disabled?: boolean;
}) {
  function update(day: DayHours["day"], patch: Partial<DayHours>) {
    onChange(hours.map((item) => (item.day === day ? { ...item, ...patch } : item)));
  }

  return (
    <div className="fc-hours">
      <table className="fc-table fc-table-compact">
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Opening Time</th>
            <th scope="col">Closing Time</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {hours.map((day) => (
            <tr key={day.day}>
              <th scope="row">{day.day}</th>
              <td>
                {day.open ? (
                  <input
                    className="fc-input"
                    type="time"
                    aria-label={`${day.day} opening time`}
                    value={day.opensAt}
                    disabled={disabled}
                    onChange={(event) => update(day.day, { opensAt: event.target.value })}
                  />
                ) : (
                  <input className="fc-input" aria-label={`${day.day} opening time`} value="--" disabled />
                )}
              </td>
              <td>
                {day.open ? (
                  <input
                    className="fc-input"
                    type="time"
                    aria-label={`${day.day} closing time`}
                    value={day.closesAt}
                    disabled={disabled}
                    onChange={(event) => update(day.day, { closesAt: event.target.value })}
                  />
                ) : (
                  <input className="fc-input" aria-label={`${day.day} closing time`} value="--" disabled />
                )}
              </td>
              <td>
                <button
                  type="button"
                  className={day.open ? "fc-pill is-open" : "fc-pill is-closed"}
                  aria-pressed={day.open}
                  disabled={disabled}
                  onClick={() =>
                    update(day.day, {
                      open: !day.open,
                      opensAt: day.open ? "" : day.opensAt || "09:00",
                      closesAt: day.open ? "" : day.closesAt || "18:00",
                    })
                  }
                >
                  {day.open ? "Open" : "Closed"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {error ? (
        <p className="fc-field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
