
import { useEffect, useRef } from "react";
import * as d3 from "d3";

import {
  renewableSources,
  sourceColors,
} from "../../data/energyUtils";

export default function LineChart({
  data,
  width,
  height,
  selectedYear,
}) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!data.length || width <= 0 || height <= 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // 1. Margins and dimensions
    const margin = {
      top: 20,
      right: 25,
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

    // 2. X scale
    const x = d3.scaleLinear()
      .domain(d3.extent(data, d => d.year))
      .range([0, innerWidth]);

    // 3. Y scale
    const maxY = d3.max(
      data,
      d => d3.max(
        renewableSources,
        source => d[source] || 0
      )
    ) || 0;

    const y = d3.scaleLinear()
      .domain([0, maxY * 1.1])
      .nice()
      .range([innerHeight, 0]);

    // 4. Create line generator
    const line = d3.line()
      .x(d => x(d.year))
      .y(d => y(d.value))
      .curve(d3.curveMonotoneX);

    // 5. Draw grid
    chart
      .append("g")
      .attr("class", "grid")
      .call(
        d3.axisLeft(y)
          .ticks(5)
          .tickSize(-innerWidth)
          .tickFormat("")
      )
      .call(g => g.select(".domain").remove());

    const selectedData = data.find((d) => d.year === selectedYear);

    // 6. Draw one line for each renewable source
    renewableSources.forEach(source => {

      const sourceData = data.map(d => ({
        year: d.year,
        value: d[source] || 0,
      }));

      chart
        .append("path")
        .datum(sourceData)
        .attr("fill", "none")
        .attr("stroke", sourceColors[source])
        .attr("stroke-width", 2.5)
        .attr("stroke-linejoin", "round")
        .attr("stroke-linecap", "round")
        .attr("d", line);

    });

    const lineLabels = renewableSources
      .map(source => ({
        source,
        y: y(data[data.length - 1][source] || 0),
      }))
      .sort((a, b) => a.y - b.y);
    const labelGap = 14;

    lineLabels.forEach((label, index) => {
      label.y = Math.max(
        label.y,
        index === 0 ? 8 : lineLabels[index - 1].y + labelGap
      );
    });

    const labelOverflow =
      lineLabels[lineLabels.length - 1].y - (innerHeight - 4);
    if (labelOverflow > 0) {
      lineLabels.forEach(label => {
        label.y -= labelOverflow;
      });
    }

    chart
      .selectAll(".line-label")
      .data(lineLabels)
      .join("text")
      .attr("class", "line-label")
      .attr("x", innerWidth - 6)
      .attr("y", d => d.y)
      .attr("text-anchor", "end")
      .attr("fill", d => sourceColors[d.source])
      .attr("font-size", 15)
      .attr("font-weight", 600)
      .text(d => d.source.replaceAll("_", " "));

    if (selectedData) {
      chart
        .append("line")
        .attr("class", "selected-year-line")
        .attr("x1", x(selectedYear))
        .attr("x2", x(selectedYear))
        .attr("y1", 0)
        .attr("y2", innerHeight)
        .attr("stroke", "#888")
        .attr("stroke-dasharray", "4 4");

      chart
        .selectAll(".selected-year-marker")
        .data(
          renewableSources.map((source) => ({
            source,
            value: selectedData[source] || 0,
          }))
        )
        .join("circle")
        .attr("class", "selected-year-marker")
        .attr("cx", x(selectedYear))
        .attr("cy", (d) => y(d.value))
        .attr("r", 4)
        .attr("fill", (d) => sourceColors[d.source])
        .attr("stroke", "white")
        .attr("stroke-width", 1.5);
    }

    // 7. X axis
    chart
      .append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(
        d3.axisBottom(x)
          .ticks(Math.max(2, Math.floor(innerWidth / 90)))
          .tickFormat(d3.format("d"))
      );

    // 8. Y axis
    chart
      .append("g")
      .call(
        d3.axisLeft(y)
          .ticks(5)
          .tickFormat(d3.format("~s"))
      );

    // 9. Axis labels
    chart
      .append("text")
      .attr("x", innerWidth / 2)
      .attr("y", innerHeight + 40)
      .attr("text-anchor", "middle")
      .attr("fill", "#666")
      .attr("font-size", 15)
      .text("Year");

    chart
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerHeight / 2)
      .attr("y", -48)
      .attr("text-anchor", "middle")
      .attr("fill", "#666")
      .attr("font-size", 15)
      .text("Energy consumption (TWh)");

  }, [data, width, height, selectedYear]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
    />
  );
}
