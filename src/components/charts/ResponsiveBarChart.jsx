
import { useDimensions } from "../../hooks/useDimensions";
import BarChart from "./BarChart";

export default function ResponsiveBarChart({ data, selectedCountry }) {
  const { ref, width, height } = useDimensions();

  return (
    <div ref={ref} className="chart-container">
      {width > 0 && height > 0 && (
        <BarChart
          data={data}
          width={width}
          height={height}
          selectedCountry={selectedCountry}
        />
      )}
    </div>
  );
}
