import { describe, it, expect } from "vitest";
import {
  getStationByCode,
  getStationByName,
  searchStations,
  searchByCode,
  searchByName,
  stations,
} from "../src/index.js";

describe("ir-codes library", () => {
  it("should have stations database frozen", () => {
    expect(Object.isFrozen(stations)).toBe(true);
    if (stations.length > 0) {
      expect(Object.isFrozen(stations[0])).toBe(true);
    }
  });

  it("should perform exact lookup by code (case-insensitive)", () => {
    const kyn = getStationByCode("kyn");
    expect(kyn).toBeDefined();
    expect(kyn?.name).toBe("KALYAN JN.");
    expect(kyn?.code).toBe("KYN");

    const unknown = getStationByCode("XYZXYZ");
    expect(unknown).toBeUndefined();
  });

  it("should perform exact lookup by name (case-insensitive)", () => {
    const kyn = getStationByName("kalyan jn.");
    expect(kyn).toBeDefined();
    expect(kyn?.code).toBe("KYN");

    const unknown = getStationByName("Non Existent Station");
    expect(unknown).toBeUndefined();
  });

  it("should search stations by substring (case-insensitive)", () => {
    const results = searchStations("delhi");
    expect(results.length).toBeGreaterThan(0);
    expect(Object.isFrozen(results)).toBe(true);
    
    // Every result should match either code or name
    results.forEach(station => {
      expect(
        station.name.includes("DELHI") || station.code.includes("DELHI")
      ).toBe(true);
    });
  });

  it("should search stations by code substring", () => {
    const results = searchByCode("nd");
    expect(results.length).toBeGreaterThan(0);
    results.forEach(station => {
      expect(station.code.includes("ND")).toBe(true);
    });
  });

  it("should search stations by name substring", () => {
    const results = searchByName("delhi");
    expect(results.length).toBeGreaterThan(0);
    results.forEach(station => {
      expect(station.name.includes("DELHI")).toBe(true);
    });
  });

  it("should return empty arrays for empty queries", () => {
    expect(searchStations("   ")).toEqual([]);
    expect(searchByCode("")).toEqual([]);
    expect(searchByName("")).toEqual([]);
  });
});
