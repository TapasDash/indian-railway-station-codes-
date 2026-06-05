import fs from "fs";
import path from "path";

const DATA_URL = "https://rct.indianrail.gov.in/rct/casedata.stnhelp?txtstnname=&btnGo=Go";
const OUTPUT_DIR = path.resolve("src/data");
const OUTPUT_FILE = path.join(OUTPUT_DIR, "stations.ts");

async function main() {
  console.log("Fetching railway stations list...");
  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch stations: ${response.statusText}`);
  }
  
  const html = await response.text();
  console.log(`Fetched HTML of length ${html.length}. Parsing...`);

  // Regular expression to match station links
  const regex = /<a href="javascript:f\('([^']*)'\)">([^<]+)<\/a>/gi;
  const matches = [...html.matchAll(regex)];

  // Map to clean stations array
  const stations = matches
    .map(match => {
      const codeParam = match[1].trim().toUpperCase();
      const text = match[2].trim();
      const parts = text.split("-");
      const codePart = parts[0].trim().toUpperCase();
      const namePart = parts.slice(1).join("-").trim().toUpperCase();

      // Use the code from parameter if present, otherwise fallback to text prefix
      const code = codeParam || codePart;
      return {
        name: namePart,
        code: code,
      };
    })
    .filter(stn => stn.name && stn.code);

  // Remove duplicates by station code (keep the first occurrence)
  const seenCodes = new Set<string>();
  const uniqueStations = stations.filter(stn => {
    if (seenCodes.has(stn.code)) return false;
    seenCodes.add(stn.code);
    return true;
  });

  // Sort stations by name for predictability
  uniqueStations.sort((a, b) => a.name.localeCompare(b.name));

  console.log(`Processed ${uniqueStations.length} unique stations.`);

  // Create src/data directory if it doesn't exist
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Generate source file with frozen structures
  const codeContent = `// This file is auto-generated. Do not edit manually.
export interface Station {
  readonly name: string;
  readonly code: string;
}

const rawStations: Station[] = [
${uniqueStations.map(s => `  { name: ${JSON.stringify(s.name)}, code: ${JSON.stringify(s.code)} }`).join(",\n")}
];

// Freeze all elements and the array at runtime to avoid TypeScript complexity limits
rawStations.forEach(s => Object.freeze(s));

export const stations: readonly Station[] = Object.freeze(rawStations);
`;

  fs.writeFileSync(OUTPUT_FILE, codeContent, "utf-8");
  console.log(`Successfully generated ${OUTPUT_FILE}`);
}

main().catch(err => {
  console.error("Error generating stations list:", err);
  process.exit(1);
});
