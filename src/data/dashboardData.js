
import * as d3 from "d3";
import { data } from "./energy";

import {
  aggregateByYear,
  aggregateByCountry,
  getMetadata,
} from "./energyUtils";

export const globalData = aggregateByYear(data);

export const countryData = aggregateByCountry(data);

export const metadata = getMetadata(data);

export const totalConsumption = d3.sum(
  globalData,
  (d) => d.primary_energy
);

export const rawData = data;