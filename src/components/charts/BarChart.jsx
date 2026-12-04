
import { useEffect, useRef } from "react";
import * as d3 from "d3";

import { tableau10 } from "../../data/energyUtils";

export default function BarChart({
  data,
  width,
  height,
  selectedCountry,
}) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!data.length || width <= 0 || height <= 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // 1. Margins and dimensions
    const margin = {
      top: 10,
      right: 55,
      bottom: 30,
      left: 105,
    };

    const worldData = data.find((d) => d.country === "World");
    const countries = data.filter((d) => d.country !== "World");
    const topCountries = countries.slice(0, 10);
    const selectedCountryData = countries.find(
      (d) => d.country === selectedCountry
    );
    const chartData = [
      ...(worldData ? [worldData] : []),
      ...topCountries,
      ...(selectedCountryData &&
      !topCountries.some((d) => d.country === selectedCountry)
        ? [selectedCountryData]
        : []),
    ];

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    if (innerWidth <= 0 || innerHeight <= 0) return;

    const chart = svg
      .append("g")
      .attr(
        "transform",
        `translate(${margin.left},${margin.top})`
      );

    // 2. Scales
    const x = d3.scaleLinear()
      .domain([
        0,
        (d3.max(chartData, d => d.primary_energy) || 0) * 1.1
      ])
      .nice()
      .range([0, innerWidth]);

    const y = d3.scaleBand()
      .domain(chartData.map(d => d.country))
      .range([0, innerHeight])
      .padding(0.25);

    // 3. Draw bars
    chart
      .selectAll(".bar")
      .data(chartData)
      .join("rect")
      .attr("class", "bar")
      .attr("x", 0)
      .attr("y", d => y(d.country))
      .attr("width", d => x(d.primary_energy))
      .attr("height", y.bandwidth())
      .attr("fill", d =>
        d.country === selectedCountry ? tableau10[2] : tableau10[0]
      )
      .attr("rx", 3);

    // 4. Country axis
    chart
      .append("g")
      .call(d3.axisLeft(y).tickSize(0))
      .call(g => g.select(".domain").remove());

    // 5. Consumption axis
    chart
      .append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(
        d3.axisBottom(x)
          .ticks(5)
          .tickFormat(d3.format("~s"))
      );

    // 6. Values at the end of bars
    chart
      .selectAll(".bar-label")
      .data(chartData)
      .join("text")
      .attr("class", "bar-label")
      .attr("x", d => x(d.primary_energy) + 5)
      .attr("y", d => y(d.country) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("font-size", 10)
      .attr("fill", "#666")
      .text(d => d3.format("~s")(d.primary_energy));

  }, [data, width, height, selectedCountry]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
    />
  );
}
