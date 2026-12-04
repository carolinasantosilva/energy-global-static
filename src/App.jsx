
import { useMemo, useState } from "react";
import * as d3 from "d3";

import Header from "./components/Header";
import StatCard from "./components/StatCard";
import Filters from "./components/Filters";
import { sourceColors } from "./data/energyUtils";

import ResponsiveAreaChart from "./components/charts/ResponsiveAreaChart";
import ResponsiveBarChart from "./components/charts/ResponsiveBarChart";
import ResponsiveDonutChart from "./components/charts/ResponsiveDonutChart";
import ResponsiveLineChart from "./components/charts/ResponsiveLineChart";

import {
  metadata,
  totalConsumption,
  rawData,
} from "./data/dashboardData";


import { getChartData,
  getCountryData,
  getDonutData,
  getRenewableData,
 } from "./data/energyUtils";

import "./styles/dashboard.css";

function App() {
  // React state
  const [selectedCountry, setSelectedCountry] =
    useState("World");

  const [selectedSource, setSelectedSource] =
    useState("all");

  const [selectedYear, setSelectedYear] =
    useState(metadata.years[1]);

  // Prepare chart data whenever the country changes
  const chartData = useMemo(() => {
    return getChartData(rawData, selectedCountry);
  }, [selectedCountry]);

  // Prepare renewable data whenever the country changes
  const renewableData = useMemo(() => {
  return getRenewableData(rawData, selectedCountry);
}, [selectedCountry]);

// Top 10 countries for the selected year
const barData = useMemo(() => {
  return getCountryData(rawData, selectedYear);
}, [selectedYear]);

// Energy mix for the selected country and year
const donutData = useMemo(() => {
  return getDonutData(
    rawData,
    selectedCountry,
    selectedYear
  );
}, [selectedCountry, selectedYear]);

  const formatNumber = d3.format(",.0f");

  const firstYear = metadata.years[0];
  const lastYear = metadata.years[1];

  return (
    <main className="dashboard">

      <Header />

      {/* KPI CARDS */}

      <section className="stats-grid">

        <StatCard
          title="Global consumption"
          value={`${formatNumber(totalConsumption)} TWh`}
          description="Cumulative consumption across all years"
        />

        <StatCard
          title="Energy sources"
          value={metadata.sources.length}
          description="Coal, oil, gas, nuclear and renewables"
        />

        <StatCard
          title="Years covered"
          value={lastYear - firstYear + 1}
          description={`${firstYear} – ${lastYear}`}
        />

      </section>

      {/* FILTERS */}

      <Filters
        countries={metadata.countries}
        sources={metadata.sources}
        selectedCountry={selectedCountry}
        setSelectedCountry={setSelectedCountry}
        selectedSource={selectedSource}
        setSelectedSource={setSelectedSource}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        minYear={firstYear}
        maxYear={lastYear}
      />

      {/* STACKED AREA CHART */}

      <section className="chart-card">

        <div className="chart-header">
          <div>
           <h3>
  {selectedCountry === "World"
    ? "Global energy consumption"
    : `Energy consumption in ${selectedCountry}`}
</h3>

            <p>
              Energy consumption by source over time
              (TWh)
            </p>
          </div>

          <span className="chart-period">
            {firstYear} – {lastYear}
          </span>
        </div>

        <ResponsiveAreaChart
          data={chartData}
          selectedSource={selectedSource}
          selectedYear={selectedYear}
        />

        <div className="chart-legend">
          {metadata.sources
            .filter(source =>
              selectedSource === "all" ||
              selectedSource === source
            )
            .map(source => (
              <div key={source} className="legend-item">
                <span
  className="legend-color"
  style={{
    backgroundColor: sourceColors[source]
  }}
/>

                {source.replaceAll("_", " ")}
              </div>
            ))}
        </div>

      </section>


{/* BAR AND DONUT CHARTS */}

<section className="dashboard-grid">

  {/* BAR CHART */}

  <div className="chart-card">

    <div className="chart-header">
      <div>
        <h3>Top 10 energy consumers</h3>

        <p>
          Countries ranked by consumption in {selectedYear}
        </p>
      </div>
    </div>

    <ResponsiveBarChart
      data={barData}
      selectedCountry={selectedCountry}
    />

  </div>

  {/* DONUT CHART */}

  <div className="chart-card">

    <div className="chart-header">
      <div>
        <h3>Energy mix</h3>

        <p>
          {selectedCountry} · {selectedYear}
        </p>
      </div>
    </div>

    <ResponsiveDonutChart data={donutData} />

    <div className="chart-legend">

      {donutData
        .filter(d => d.value > 0)
        .map(d => (
          <div key={d.source} className="legend-item">

            <span
              className="legend-color"
              style={{
                backgroundColor: sourceColors[d.source]
              }}
            />

            {d.source.replaceAll("_", " ")}

          </div>
        ))}

    </div>

  </div>

</section>


{/* RENEWABLE ENERGY LINE CHART */}

<section className="chart-card">

  <div className="chart-header">
    <div>
      <h3>Renewable energy growth</h3>

      <p>
        Evolution of renewable energy consumption
        by source (TWh)
      </p>
    </div>

    <span className="chart-period">
      {metadata.years[0]} – {metadata.years[1]}
    </span>
  </div>

  <ResponsiveLineChart
    data={renewableData}
    selectedYear={selectedYear}
  />

</section>

    </main>
  );
}

export default App;
