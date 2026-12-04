
import { useEffect, useRef } from "react";
import * as d3 from "d3";

import { sourceColors } from "../../data/energyUtils";

export default function AreaChart({
  data,
  width,
  height,
  selectedSource,
  selectedYear,
}) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!data.length || width <= 0 || height <= 0) return;

    const svg = d3.select(svgRef.current);

    svg.selectAll("*").remove();

    // 1. Chart dimensions
    const margin = {
      top: 20,
      right: 20,
      bottom: 45,
      left: 65,
    };

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    if (innerWidth <= 0 || innerHeight <= 0) return;

    const chart = svg
      .append("g")
      .attr(
        "transform",
        `translate(${margin.left},${margin.top})`
      );

    // 2. Determine which sources to display
    const keys =
      selectedSource === "all"
        ? Object.keys(sourceColors)
        : [selectedSource];

    // 3. Create stacked data
    const stack = d3.stack()
      .keys(keys);

    const stackedData = stack(data);

    // 4. X scale
    const x = d3.scaleLinear()
      .domain(d3.extent(data, d => d.year))
      .range([0, innerWidth]);

    // 5. Y scale
    const maxY = d3.max(
      stackedData,
      layer => d3.max(layer, d => d[1])
    ) || 0;

    const y = d3.scaleLinear()
      .domain([0, maxY * 1.05])
      .nice()
      .range([innerHeight, 0]);

    // 6. Area generator
    const area = d3.area()
      .x(d => x(d.data.year))
      .y0(d => y(d[0]))
      .y1(d => y(d[1]))
      .curve(d3.curveMonotoneX);

    // 7. Draw areas
    chart
      .selectAll(".area")
      .data(stackedData)
      .join("path")
      .attr("class", "area")
      .attr("d", area)
      .attr("fill", d => sourceColors[d.key])
      .attr("opacity", 0.9)
      .attr("stroke", "white")
      .attr("stroke-width", 0.4);

    // 8. X axis
    const xAxis = d3.axisBottom(x)
      .ticks(Math.max(2, Math.floor(innerWidth / 90)))
      .tickFormat(d3.format("d"));

    chart
      .append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(xAxis);

    // 9. Y axis
    const yAxis = d3.axisLeft(y)
      .ticks(5)
      .tickFormat(d3.format("~s"));

    chart
      .append("g")
      .call(yAxis);

    // 10. Grid lines
    chart
      .append("g")
      .attr("class", "grid")
      .call(
        d3.axisLeft(y)
          .ticks(5)
          .tickSize(-innerWidth)
          .tickFormat("")
      )
      .lower();

    // 11. Selected year marker
    const selectedData = data.find(
      d => d.year === selectedYear
    );

    if (selectedData) {
      const selectedTotal = d3.sum(
        keys,
        key => selectedData[key] || 0
      );

      const markerValue =
        selectedSource === "all"
          ? selectedTotal
          : selectedData[selectedSource] || 0;

      chart
        .append("line")
        .attr("x1", x(selectedYear))
        .attr("x2", x(selectedYear))
        .attr("y1", 0)
        .attr("y2", innerHeight)
        .attr("stroke", "#333")
        .attr("stroke-dasharray", "4 4");

      chart
        .append("circle")
        .attr("cx", x(selectedYear))
        .attr("cy", y(markerValue))
        .attr("r", 4)
        .attr("fill", "#333")
        .attr("stroke", "white")
        .attr("stroke-width", 2);
    }

    // 12. Axis labels
    chart
      .append("text")
      .attr("x", innerWidth / 2)
      .attr("y", innerHeight + 40)
      .attr("text-anchor", "middle")
      .attr("fill", "#666")
      .attr("font-size", 11)
      .text("Year");

    chart
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerHeight / 2)
      .attr("y", -48)
      .attr("text-anchor", "middle")
      .attr("fill", "#666")
      .attr("font-size", 11)
      .text("Energy consumption (TWh)");

  }, [data, width, height, selectedSource, selectedYear]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
    />
  );
}
