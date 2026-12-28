// Shared domain types for batch/supply-chain data returned by the real API.
// (Previously duplicated inside the deleted mock-data.ts as "MockBatch" etc.)

export interface BatchEvent {
  id: string;
  eventType: string;
  actorName: string;
  actorRole: string;
  description: string;
  location: string;
  timestamp: string;
  txHash: string;
  blockNumber: number;
}

export interface LabReport {
  id: string;
  labName: string;
  testDate: string;
  overallGrade: string;
  qualityScore: number;
  heavyMetals: {
    lead: number;
    mercury: number;
    arsenic: number;
    cadmium: number;
    withinLimits: boolean;
  };
  microbialTest: {
    totalCount: number;
    ecoli: boolean;
    salmonella: boolean;
    passed: boolean;
  };
  activePotency: {
    compound: string;
    percentage: number;
    expectedMin: number;
    expectedMax: number;
    withinRange: boolean;
  };
  moistureContent: number;
  isApproved: boolean;
}

export interface SensorReading {
  timestamp: string | Date;
  temperature: number;
  humidity: number;
  light?: number;
  soilMoisture?: number;
  co2?: number;
  location?: { lat: number; lng: number; name: string };
  isAnomaly?: boolean;
}

export interface Batch {
  id: string;
  batchId: string;
  herbName: string;
  herbVariety: string;
  status: string;
  farmerName: string;
  farmerId: string;
  quantity: number;
  unit: string;
  harvestDate: string;
  geoLocation: { lat: number; lng: number; address: string };
  qualityScore?: number;
  overallGrade?: string;
  blockchainTxHash: string;
  events: BatchEvent[];
  labReport?: LabReport;
  sensorData: SensorReading[];
}

// Kept as an alias during the migration off the old "MockBatch" name so any
// stray reference fails to compile loudly rather than silently drifting.
export type MockBatch = Batch;
