
import { useDimensions } from "../../hooks/useDimensions";
import LineChart from "./LineChart";

export default function ResponsiveLineChart({ data, selectedYear }) {
  const { ref, width, height } = useDimensions();

  return (
    <div ref={ref} className="chart-container">
      {width > 0 && height > 0 && (
        <LineChart
          data={data}
          width={width}
          height={height}
          selectedYear={selectedYear}
        />
      )}
    </div>
  );
}
