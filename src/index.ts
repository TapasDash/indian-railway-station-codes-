import { stations, type Station } from "./data/stations.js";

export { stations, type Station };

// Pre-computed Maps for O(1) exact lookups
const codeToStationMap = Object.freeze(
  new Map<string, Station>(stations.map(s => [s.code, s]))
);

const nameToStationMap = Object.freeze(
  new Map<string, Station>(stations.map(s => [s.name, s]))
);

/**
 * Retrieves a station by its exact code (case-insensitive).
 * O(1) performance using a frozen Map.
 */
export const getStationByCode = (code: string): Station | undefined =>
  codeToStationMap.get(code.trim().toUpperCase());

/**
 * Retrieves a station by its exact name (case-insensitive).
 * O(1) performance using a frozen Map.
 */
export const getStationByName = (name: string): Station | undefined =>
  nameToStationMap.get(name.trim().toUpperCase());

/**
 * Searches stations by code or name using case-insensitive substring matching.
 * Returns a frozen array of matching stations.
 */
export const searchStations = (query: string): readonly Station[] => {
  const normalizedQuery = query.trim().toUpperCase();
  if (!normalizedQuery) {
    return Object.freeze([]);
  }
  return Object.freeze(
    stations.filter(
      s => s.code.includes(normalizedQuery) || s.name.includes(normalizedQuery)
    )
  );
};

/**
 * Searches stations by code using case-insensitive substring matching.
 * Returns a frozen array of matching stations.
 */
export const searchByCode = (codeQuery: string): readonly Station[] => {
  const normalizedQuery = codeQuery.trim().toUpperCase();
  if (!normalizedQuery) {
    return Object.freeze([]);
  }
  return Object.freeze(
    stations.filter(s => s.code.includes(normalizedQuery))
  );
};

/**
 * Searches stations by name using case-insensitive substring matching.
 * Returns a frozen array of matching stations.
 */
export const searchByName = (nameQuery: string): readonly Station[] => {
  const normalizedQuery = nameQuery.trim().toUpperCase();
  if (!normalizedQuery) {
    return Object.freeze([]);
  }
  return Object.freeze(
    stations.filter(s => s.name.includes(normalizedQuery))
  );
};
