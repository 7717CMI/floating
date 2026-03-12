const fs = require('fs');
const path = require('path');

// Years: 2021-2033
const years = [2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033];

// Japan-only geography (no regions)
const geography = "Japan";

// New segment definitions with market share splits
const segmentTypes = {
  "By Floating Hotel Format / Business Model": {
    "Moored Yacht Hotels": 0.20,
    "Moored Ship / Vessel Conversion Hotels": 0.18,
    "Floating Resort Platforms": 0.17,
    "Houseboat Hotels": 0.18,
    "Hotel Barges / River Floating Hotels": 0.15,
    "Workforce / Contract Floatels": 0.12
  },
  "By Primary Customer Segment": {
    "Leisure FIT Travelers": 0.22,
    "Luxury Experience Travelers": 0.18,
    "Corporate / MICE Guests": 0.16,
    "Tour Group / Package Travelers": 0.18,
    "Extended-Stay Guests": 0.14,
    "Workforce / Institutional Guests": 0.12
  },
  "By Revenue / Booking Model": {
    "Direct Room Revenue Model": 0.22,
    "OTA-Led Booking Model": 0.20,
    "Tour Operator / Package Model": 0.18,
    "Corporate Contract Model": 0.15,
    "Charter / Full Buyout Model": 0.13,
    "Long-Term Block Booking / Lease Model": 0.12
  },
  "By Price Positioning": {
    "Economy": 0.12,
    "Midscale": 0.16,
    "Upper Midscale": 0.18,
    "Upscale": 0.22,
    "Luxury": 0.20,
    "Ultra-Luxury": 0.12
  },
  "By Stay Duration": {
    "Short Stay (1–2 Nights)": 0.30,
    "Medium Stay (3–6 Nights)": 0.35,
    "Extended Stay (7+ Nights)": 0.22,
    "Long-Term Contract Stay": 0.13
  }
};

// Japan base value (USD Million) for 2021
const baseValue = 320;

// Growth rate (CAGR) for Japan
const growthRate = 0.105;

// Segment-specific growth multipliers (relative to regional base CAGR)
const segmentGrowthMultipliers = {
  "By Floating Hotel Format / Business Model": {
    "Moored Yacht Hotels": 1.10,
    "Moored Ship / Vessel Conversion Hotels": 1.05,
    "Floating Resort Platforms": 1.20,
    "Houseboat Hotels": 0.95,
    "Hotel Barges / River Floating Hotels": 0.90,
    "Workforce / Contract Floatels": 1.15
  },
  "By Primary Customer Segment": {
    "Leisure FIT Travelers": 1.08,
    "Luxury Experience Travelers": 1.18,
    "Corporate / MICE Guests": 1.05,
    "Tour Group / Package Travelers": 0.95,
    "Extended-Stay Guests": 1.10,
    "Workforce / Institutional Guests": 1.00
  },
  "By Revenue / Booking Model": {
    "Direct Room Revenue Model": 1.05,
    "OTA-Led Booking Model": 1.25,
    "Tour Operator / Package Model": 0.95,
    "Corporate Contract Model": 1.00,
    "Charter / Full Buyout Model": 1.12,
    "Long-Term Block Booking / Lease Model": 1.08
  },
  "By Price Positioning": {
    "Economy": 0.85,
    "Midscale": 0.95,
    "Upper Midscale": 1.05,
    "Upscale": 1.10,
    "Luxury": 1.18,
    "Ultra-Luxury": 1.25
  },
  "By Stay Duration": {
    "Short Stay (1–2 Nights)": 0.92,
    "Medium Stay (3–6 Nights)": 1.05,
    "Extended Stay (7+ Nights)": 1.15,
    "Long-Term Contract Stay": 1.10
  }
};

// Volume multiplier: units per USD Million (room nights per $1M for floating hotels)
const volumePerMillionUSD = 800;

// Seeded pseudo-random for reproducibility
let seed = 42;
function seededRandom() {
  seed = (seed * 16807 + 0) % 2147483647;
  return (seed - 1) / 2147483646;
}

function addNoise(value, noiseLevel = 0.03) {
  return value * (1 + (seededRandom() - 0.5) * 2 * noiseLevel);
}

function roundTo1(val) {
  return Math.round(val * 10) / 10;
}

function roundToInt(val) {
  return Math.round(val);
}

function generateTimeSeries(baseValue, growthRate, roundFn) {
  const series = {};
  for (let i = 0; i < years.length; i++) {
    const year = years[i];
    const rawValue = baseValue * Math.pow(1 + growthRate, i);
    series[year] = roundFn(addNoise(rawValue));
  }
  return series;
}

function generateData(isVolume) {
  const data = {};
  const roundFn = isVolume ? roundToInt : roundTo1;
  const multiplier = isVolume ? volumePerMillionUSD : 1;
  const japanBase = baseValue * multiplier;

  // Generate Japan-only data
  data[geography] = {};
  for (const [segType, segments] of Object.entries(segmentTypes)) {
    data[geography][segType] = {};
    for (const [segName, share] of Object.entries(segments)) {
      const segGrowth = growthRate * segmentGrowthMultipliers[segType][segName];
      const segBase = japanBase * share;
      data[geography][segType][segName] = generateTimeSeries(segBase, segGrowth, roundFn);
    }
  }

  return data;
}

// Generate both datasets
seed = 42;
const valueData = generateData(false);
seed = 7777;
const volumeData = generateData(true);

// Write files
const outDir = path.join(__dirname, 'public', 'data');
fs.writeFileSync(path.join(outDir, 'value.json'), JSON.stringify(valueData, null, 2));
fs.writeFileSync(path.join(outDir, 'volume.json'), JSON.stringify(volumeData, null, 2));

console.log('Generated value.json and volume.json successfully');
console.log('Geographies:', Object.keys(valueData));
console.log('Segment types:', Object.keys(valueData['Japan']));
console.log('Sample - Japan, By Floating Hotel Format / Business Model:', JSON.stringify(valueData['Japan']['By Floating Hotel Format / Business Model'], null, 2));
