import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// ─── Enums ───
export const userRoleEnum = pgEnum("user_role", [
  "farmer",
  "fpo",
  "lab",
  "manufacturer",
  "consumer",
  "admin",
]);

export const batchStatusEnum = pgEnum("batch_status", [
  "harvested",
  "in_transit",
  "at_lab",
  "tested",
  "certified",
  "manufactured",
  "dispatched",
  "quarantined",
]);

export const eventTypeEnum = pgEnum("event_type", [
  "genesis",
  "handover",
  "lab_received",
  "lab_tested",
  "lab_certified",
  "manufactured",
  "qr_generated",
  "dispatched",
]);

// ─── Users Table ───
export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    passwordHash: text("password_hash"),
    role: userRoleEnum("role").notNull(),
    walletAddress: varchar("wallet_address", { length: 42 }),
    organization: varchar("organization", { length: 255 }),
    location: text("location"),
    avatarUrl: text("avatar_url"),
    isVerified: boolean("is_verified").default(false),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("users_email_idx").on(table.email),
    index("users_role_idx").on(table.role),
  ],
);

// ─── Batches Table ───
export const batches = pgTable(
  "batches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: varchar("batch_id", { length: 32 }).notNull().unique(),
    herbName: varchar("herb_name", { length: 255 }).notNull(),
    herbVariety: varchar("herb_variety", { length: 255 }),
    status: batchStatusEnum("status").notNull().default("harvested"),
    farmerId: uuid("farmer_id").references(() => users.id, {
      onDelete: "set null",
    }),
    quantity: real("quantity"),
    unit: varchar("unit", { length: 20 }).default("kg"),
    harvestDate: timestamp("harvest_date"),
    geoLocation: jsonb("geo_location").$type<{
      lat: number;
      lng: number;
      address: string;
    }>(),
    harvestPhoto: text("harvest_photo"),
    soilCondition: text("soil_condition"),
    weatherData: jsonb("weather_data").$type<{
      temp: number;
      humidity: number;
      rainfall: number;
    }>(),
    blockchainTxHash: varchar("blockchain_tx_hash", { length: 66 }),
    qrCodeUrl: text("qr_code_url"),
    finalProductId: varchar("final_product_id", { length: 64 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("batches_batch_id_idx").on(table.batchId),
    index("batches_status_idx").on(table.status),
    index("batches_farmer_id_idx").on(table.farmerId),
    index("batches_created_at_idx").on(table.createdAt),
    index("batches_herb_name_idx").on(table.herbName),
  ],
);

// ─── Supply Chain Events ───
export const events = pgTable(
  "events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: uuid("batch_id")
      .references(() => batches.id, { onDelete: "cascade" })
      .notNull(),
    eventType: eventTypeEnum("event_type").notNull(),
    actorId: uuid("actor_id").references(() => users.id, {
      onDelete: "set null",
    }),
    actorRole: userRoleEnum("actor_role").notNull(),
    description: text("description"),
    location: text("location"),
    geoLocation: jsonb("geo_location").$type<{
      lat: number;
      lng: number;
    }>(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    txHash: varchar("tx_hash", { length: 66 }),
    blockNumber: integer("block_number"),
    timestamp: timestamp("timestamp").defaultNow(),
  },
  (table) => [
    index("events_batch_id_idx").on(table.batchId),
    index("events_event_type_idx").on(table.eventType),
    index("events_timestamp_idx").on(table.timestamp),
  ],
);

// ─── Lab Reports ───
export const labReports = pgTable(
  "lab_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: uuid("batch_id")
      .references(() => batches.id, { onDelete: "cascade" })
      .notNull(),
    labId: uuid("lab_id").references(() => users.id, { onDelete: "set null" }),
    testDate: timestamp("test_date").defaultNow(),
    overallGrade: varchar("overall_grade", { length: 2 }), // A+, A, B, C, D, F
    qualityScore: integer("quality_score"), // 0-100
    heavyMetals: jsonb("heavy_metals").$type<{
      lead: number;
      mercury: number;
      arsenic: number;
      cadmium: number;
      withinLimits: boolean;
    }>(),
    microbialTest: jsonb("microbial_test").$type<{
      totalCount: number;
      ecoli: boolean;
      salmonella: boolean;
      passed: boolean;
    }>(),
    activePotency: jsonb("active_potency").$type<{
      compound: string;
      percentage: number;
      expectedMin: number;
      expectedMax: number;
      withinRange: boolean;
    }>(),
    moistureContent: real("moisture_content"),
    certificateUrl: text("certificate_url"),
    notes: text("notes"),
    isApproved: boolean("is_approved").default(false),
    txHash: varchar("tx_hash", { length: 66 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("lab_reports_batch_id_idx").on(table.batchId),
    index("lab_reports_lab_id_idx").on(table.labId),
  ],
);

// ─── Reference Herb Species Registry ───
// Starter reference library for real DNA-barcode / isotope-range matching.
// Sequences/ranges are drawn from literature already cited in the IDF
// (Chen et al. 2010 ITS2 barcode paper; CBOL Plant Working Group rbcL paper)
// and are meant to be replaced/expanded with the lab's own GenBank/IRMS data.
export const herbSpecies = pgTable(
  "herb_species",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    commonName: varchar("common_name", { length: 255 }).notNull(),
    latinName: varchar("latin_name", { length: 255 }).notNull().unique(),
    its2Reference: text("its2_reference"),
    rbclReference: text("rbcl_reference"),
    isotopeRangeD13C: jsonb("isotope_range_d13c").$type<{
      min: number;
      max: number;
    }>(),
    isotopeRangeD15N: jsonb("isotope_range_d15n").$type<{
      min: number;
      max: number;
    }>(),
    isotopeRangeD18O: jsonb("isotope_range_d18o").$type<{
      min: number;
      max: number;
    }>(),
    sourceCitation: text("source_citation"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("herb_species_latin_name_idx").on(table.latinName)],
);

// ─── DNA Metabarcoding Records (Molecular Identity Layer) ───
export const dnaBarcodeRecords = pgTable(
  "dna_barcode_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: uuid("batch_id")
      .references(() => batches.id, { onDelete: "cascade" })
      .notNull(),
    marker: varchar("marker", { length: 10 }).notNull(), // "its2" | "rbcl"
    rawSequence: text("raw_sequence").notNull(),
    sequenceSha256: varchar("sequence_sha256", { length: 64 }).notNull(),
    matchedSpeciesId: uuid("matched_species_id").references(
      () => herbSpecies.id,
      { onDelete: "set null" },
    ),
    percentIdentity: real("percent_identity"),
    alignmentScore: real("alignment_score"),
    submittedBy: uuid("submitted_by").references(() => users.id, {
      onDelete: "set null",
    }),
    txHash: varchar("tx_hash", { length: 66 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("dna_records_batch_id_idx").on(table.batchId),
    index("dna_records_sha256_idx").on(table.sequenceSha256),
  ],
);

// ─── PUF-Bound Device Registry (Hardware Root-of-Trust) ───
export const deviceRegistry = pgTable(
  "device_registry",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    deviceId: varchar("device_id", { length: 128 }).notNull().unique(),
    // Ed25519 public key (hex) derived on-device from the fuzzy-extractor
    // output at enrollment. Only the public key ever leaves the device —
    // the server never holds a shared secret, so there's nothing here to leak.
    publicKeyHex: text("public_key_hex").notNull(),
    secureSketchHelperData: jsonb("secure_sketch_helper_data").$type<{
      helperHex: string;
      codewordLengthBits: number;
    }>(),
    batchId: uuid("batch_id").references(() => batches.id, {
      onDelete: "set null",
    }),
    enrolledAt: timestamp("enrolled_at").defaultNow(),
    lastSeenAt: timestamp("last_seen_at"),
  },
  (table) => [index("device_registry_device_id_idx").on(table.deviceId)],
);

// ─── IoT Sensor Telemetry (PUF-Signed) ───
export const sensorTelemetry = pgTable(
  "sensor_telemetry",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    deviceId: varchar("device_id", { length: 128 }).notNull(),
    batchId: uuid("batch_id").references(() => batches.id, {
      onDelete: "cascade",
    }),
    payload: jsonb("payload").$type<{
      temperature?: number;
      humidity?: number;
      soilMoisture?: number;
      soilPh?: number;
      nitrogen?: number;
      phosphorus?: number;
      potassium?: number;
    }>(),
    signatureHex: text("signature_hex").notNull(),
    signatureValid: boolean("signature_valid").notNull(),
    geoLat: real("geo_lat"),
    geoLng: real("geo_lng"),
    recordedAt: timestamp("recorded_at").defaultNow(),
  },
  (table) => [
    index("sensor_telemetry_device_id_idx").on(table.deviceId),
    index("sensor_telemetry_batch_id_idx").on(table.batchId),
    index("sensor_telemetry_recorded_at_idx").on(table.recordedAt),
  ],
);

// ─── Geofences & Tamper Events (Smart Logistics & Anti-Tamper) ───
export const geofences = pgTable(
  "geofences",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: uuid("batch_id")
      .references(() => batches.id, { onDelete: "cascade" })
      .notNull(),
    polygon: jsonb("polygon").$type<{ lat: number; lng: number }[]>().notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("geofences_batch_id_idx").on(table.batchId)],
);

export const tamperEvents = pgTable(
  "tamper_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: uuid("batch_id")
      .references(() => batches.id, { onDelete: "cascade" })
      .notNull(),
    deviceId: varchar("device_id", { length: 128 }),
    eventType: varchar("event_type", { length: 30 }).notNull(), // geofence_breach | signature_invalid
    lat: real("lat"),
    lng: real("lng"),
    detail: text("detail"),
    txHash: varchar("tx_hash", { length: 66 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("tamper_events_batch_id_idx").on(table.batchId)],
);

// ─── NIR Spectral Scans (Spectroscopic & Quality Enforcement Layer) ───
export const spectralScans = pgTable(
  "spectral_scans",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: uuid("batch_id")
      .references(() => batches.id, { onDelete: "cascade" })
      .notNull(),
    wavelengths: jsonb("wavelengths").$type<number[]>().notNull(),
    absorbance: jsonb("absorbance").$type<number[]>().notNull(),
    purityIndex: real("purity_index"),
    spectralDistance: real("spectral_distance"),
    adulterationFlag: boolean("adulteration_flag").default(false),
    submittedBy: uuid("submitted_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("spectral_scans_batch_id_idx").on(table.batchId)],
);

// ─── Stable Isotope Records (Geographic Terroir Verification) ───
export const isotopeRecords = pgTable(
  "isotope_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: uuid("batch_id")
      .references(() => batches.id, { onDelete: "cascade" })
      .notNull(),
    d13C: real("d13c").notNull(),
    d15N: real("d15n").notNull(),
    d18O: real("d18o").notNull(),
    claimedRegion: varchar("claimed_region", { length: 255 }),
    zScoreDeviation: real("z_score_deviation"),
    geographicMatch: boolean("geographic_match"),
    submittedBy: uuid("submitted_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("isotope_records_batch_id_idx").on(table.batchId)],
);

// ─── Pharmacopoeia Compliance Checks (API-Compliant Smart Contract Layer) ───
export const complianceChecks = pgTable(
  "compliance_checks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: uuid("batch_id")
      .references(() => batches.id, { onDelete: "cascade" })
      .notNull(),
    heavyMetals: jsonb("heavy_metals").$type<{
      pb: { value: number; limit: number; pass: boolean };
      as: { value: number; limit: number; pass: boolean };
      cd: { value: number; limit: number; pass: boolean };
      hg: { value: number; limit: number; pass: boolean };
    }>(),
    aflatoxinB1: real("aflatoxin_b1"),
    microbialCfu: real("microbial_cfu"),
    overallPass: boolean("overall_pass").notNull(),
    submittedBy: uuid("submitted_by").references(() => users.id, {
      onDelete: "set null",
    }),
    txHash: varchar("tx_hash", { length: 66 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("compliance_checks_batch_id_idx").on(table.batchId)],
);

// ─── Multi-Modal Adulteration Risk Scores (AI Fusion Layer) ───
export const riskScores = pgTable(
  "risk_scores",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batchId: uuid("batch_id")
      .references(() => batches.id, { onDelete: "cascade" })
      .notNull(),
    dnaScore: real("dna_score"),
    nirScore: real("nir_score"),
    isotopeScore: real("isotope_score"),
    pufIntegrityScore: real("puf_integrity_score"),
    complianceScore: real("compliance_score"),
    tamperScore: real("tamper_score"),
    fusedRiskScore: real("fused_risk_score").notNull(),
    evidenceHash: varchar("evidence_hash", { length: 64 }),
    txHash: varchar("tx_hash", { length: 66 }),
    computedAt: timestamp("computed_at").defaultNow(),
  },
  (table) => [index("risk_scores_batch_id_idx").on(table.batchId)],
);

// ─── Blockchain Transactions Table ───
export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    txHash: varchar("tx_hash", { length: 66 }).notNull().unique(),
    blockNumber: integer("block_number"),
    timestamp: timestamp("timestamp").defaultNow().notNull(),
    method: varchar("method", { length: 100 }).notNull(),
    fromAddress: varchar("from_address", { length: 42 }).notNull(),
    toAddress: varchar("to_address", { length: 42 }).notNull(),
    status: varchar("status", { length: 20 }).default("confirmed"),
    batchId: varchar("batch_id", { length: 32 }),
    metadata: jsonb("metadata"),
  },
  (table) => [
    index("tx_hash_idx").on(table.txHash),
    index("tx_batch_idx").on(table.batchId),
    index("tx_method_idx").on(table.method),
  ],
);
