
import * as d3 from "d3";

import { useDimensions } from "../../hooks/useDimensions";
import {
  energySources,
  sourceColors,
} from "../../data/energyUtils";
import AreaChart from "./AreaChart";

const formatSourceName = (source) =>
  source === "other_renewable"
    ? "Other renewables"
    : source[0].toUpperCase() + source.slice(1);

export default function ResponsiveAreaChart({
  data,
  selectedSource,
  selectedYear,
}) {
  const { ref, width, height } = useDimensions();
  const yearData = data.find((point) => point.year === selectedYear);
  const formatValue = d3.format(",.3~f");

  return (
    <>
      <section
        className="area-chart-details"
        aria-label={`Values for year ${selectedYear}`}
        aria-live="polite"
      >
        <div className="area-chart-details-header">
          <strong>Year {selectedYear}</strong>
          <span>Energy consumption (TWh)</span>
        </div>

        {selectedSource !== "all" && yearData && (
          <div className="area-chart-details-selected">
            <span
              className="area-chart-details-color"
              style={{ backgroundColor: sourceColors[selectedSource] }}
              aria-hidden="true"
            />
            <strong>{formatSourceName(selectedSource)}</strong>
            <span>{formatValue(yearData[selectedSource] ?? 0)} TWh</span>
          </div>
        )}

        {yearData ? (
          <ul className="area-chart-details-list">
            {energySources.map((source) => (
              <li
                key={source}
                className={
                  source === selectedSource
                    ? "area-chart-details-item is-selected"
                    : "area-chart-details-item"
                }
              >
                <span className="area-chart-details-name">
                  <span
                    className="area-chart-details-color"
                    style={{ backgroundColor: sourceColors[source] }}
                    aria-hidden="true"
                  />
                  {formatSourceName(source)}
                </span>
                <span className="area-chart-details-value">
                  {formatValue(yearData[source] ?? 0)} TWh
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="area-chart-details-empty">
            No data available for this year.
          </p>
        )}
      </section>

      <div ref={ref} className="chart-container">
        {width > 0 && height > 0 && (
          <AreaChart
            data={data}
            width={width}
            height={height}
            selectedSource={selectedSource}
            selectedYear={selectedYear}
          />
        )}
      </div>
    </>
  );
}
