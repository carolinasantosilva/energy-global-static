
import * as d3 from "d3";

export const tableau10 = [
  "#4E79A7",
  "#F28E2B",
  "#E15759",
  "#76B7B2",
  "#59A14F",
  "#EDC949",
  "#AF7AA1",
  "#FF9DA7",
  "#9C755F",
  "#BAB0AC",
];

export const sourceColors = {
  coal: tableau10[0],
  oil: tableau10[1],
  gas: tableau10[2],
  nuclear: tableau10[3],
  hydro: tableau10[4],
  solar: tableau10[5],
  wind: tableau10[6],
  biofuel: tableau10[7],
  other_renewable: tableau10[8],
};

export const energySources = Object.keys(sourceColors);

// Aggregate countries by year
export function aggregateByYear(data) {
  return d3.rollups(
    data,
    (values) => {
      const result = {};

      result.primary_energy = d3.sum(
        values,
        (d) => d.primary_energy
      );

      energySources.forEach((source) => {
        result[source] = d3.sum(
          values,
          (d) => d[source]
        );
      });

      return result;
    },
    (d) => d.year
  )
  .map(([year, values]) => ({
    year,
    ...values,
  }))
  .sort((a, b) => a.year - b.year);
}

// Aggregate energy by country across all years
export function aggregateByCountry(data) {
  return d3.rollups(
    data,
    (values) => ({
      primary_energy: d3.sum(
        values,
        (d) => d.primary_energy
      ),
    }),
    (d) => d.country
  )
  .map(([country, values]) => ({
    country,
    ...values,
  }))
  .sort(
    (a, b) =>
      b.primary_energy - a.primary_energy
  );
}

// Get metadata for the filters
export function getMetadata(data) {
  return {
    countries: Array.from(
      new Set(data.map((d) => d.country))
    ).sort(),

    years: d3.extent(data, (d) => d.year),

    sources: energySources,
  };
}

// Aggregate country data differently depending on the selected country
export function getChartData(data, country) {
  const filteredData =
    country === "World"
      ? data
      : data.filter((d) => d.country === country);

  return aggregateByYear(filteredData);
}

// Calculate energy consumption by country for a particular year

export function getCountryData(data, year) {
  return d3.rollups(
    data.filter((d) => d.year === year),

    (values) => ({
      primary_energy: d3.sum(
        values,
        (d) => d.primary_energy
      ),
    }),

    (d) => d.country
  )
    .map(([country, values]) => ({
      country,
      ...values,
    }))
    .sort(
      (a, b) =>
        b.primary_energy - a.primary_energy
    );
}



export function getDonutData(data, country, year) {
  const filteredData = data.filter(
    (d) =>
      d.year === year &&
      (country === "World" || d.country === country)
  );

  return energySources.map((source) => ({
    source,
    value: d3.sum(
      filteredData,
      (d) => d[source]
    ),
  }));
}


export const renewableSources = [
  "hydro",
  "solar",
  "wind",
  "biofuel",
  "other_renewable",
];

export function getRenewableData(data, country) {
  const filteredData =
    country === "World"
      ? data
      : data.filter(d => d.country === country);

  return d3.rollups(
    filteredData,

    (values) => {
      const result = {};

      renewableSources.forEach(source => {
        result[source] = d3.sum(
          values,
          d => d[source]
        );
      });

      return result;
    },

    d => d.year
  )
    .map(([year, values]) => ({
      year,
      ...values,
    }))
    .sort((a, b) => a.year - b.year);
}
