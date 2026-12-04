
import { useDimensions } from "../../hooks/useDimensions";
import DonutChart from "./DonutChart";

export default function ResponsiveDonutChart({ data }) {
  const { ref, width, height } = useDimensions();

  return (
    <div ref={ref} className="chart-container">
      {width > 0 && height > 0 && (
        <DonutChart
          data={data}
          width={width}
          height={height}
        />
      )}
    </div>
  );
}
