
export default function Filters({
  countries,
  sources,
  selectedCountry,
  setSelectedCountry,
  selectedSource,
  setSelectedSource,
  selectedYear,
  setSelectedYear,
  minYear,
  maxYear,
}) {
  return (
    <section className="filters-panel">

      <div className="filter-group">
        <label htmlFor="country">Country</label>

        <select
          id="country"
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
        >
          <option value="World">World</option>

          {countries.map((country) => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="source">Energy source</label>

        <select
          id="source"
          value={selectedSource}
          onChange={(e) => setSelectedSource(e.target.value)}
        >
          <option value="all">All sources</option>

          {sources.map((source) => (
            <option key={source} value={source}>
              {source.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>

      <div className="year-filter">
        <div className="year-label">
          <label htmlFor="year">Selected year</label>
          <strong>{selectedYear}</strong>
        </div>

        <input
          id="year"
          type="range"
          min={minYear}
          max={maxYear}
          step="1"
          value={selectedYear}
          onChange={(e) =>
            setSelectedYear(Number(e.target.value))
          }
        />

        <div className="year-range">
          <span>{minYear}</span>
          <span>{maxYear}</span>
        </div>
      </div>

    </section>
  );
}
