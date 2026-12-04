
import { useEffect, useRef } from "react";
import * as d3 from "d3";

import { sourceColors } from "../../data/energyUtils";

export default function DonutChart({ data, width, height }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (width <= 0 || height <= 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Remove sources with zero consumption
    const filteredData = data.filter(d => d.value > 0);

    if (!filteredData.length) return;

    // 1. Calculate dimensions
    const radius = Math.min(width, height) / 2 - 15;

    if (radius <= 0) return;

    // 2. Create chart group
    const chart = svg
      .append("g")
      .attr(
        "transform",
        `translate(${width / 2},${height / 2})`
      );

    // 3. Create pie generator
    const pie = d3.pie()
      .value(d => d.value)
      .sort(null);

    const pieData = pie(filteredData);

    // 4. Create arc generator
    const arc = d3.arc()
      .innerRadius(radius * 0.55)
      .outerRadius(radius);

    // 5. Draw donut segments
    chart
      .selectAll(".arc")
      .data(pieData)
      .join("path")
      .attr("class", "arc")
      .attr("d", arc)
      .attr("fill", d => sourceColors[d.data.source])
      .attr("stroke", "white")
      .attr("stroke-width", 2);

    // 6. Calculate total
    const total = d3.sum(
      filteredData,
      d => d.value
    );

    // 7. Add total in the center
    chart
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "-0.2em")
      .attr("font-size", 20)
      .attr("font-weight", 700)
      .attr("fill", "#333")
      .text(d3.format(".3s")(total));

    chart
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "1.5em")
      .attr("font-size", 10)
      .attr("fill", "#888")
      .text("TWh");

  }, [data, width, height]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
    />
  );
}
