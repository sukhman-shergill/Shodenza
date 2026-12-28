CREATE TABLE "compliance_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"heavy_metals" jsonb,
	"aflatoxin_b1" real,
	"microbial_cfu" real,
	"overall_pass" boolean NOT NULL,
	"submitted_by" uuid,
	"tx_hash" varchar(66),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "device_registry" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"device_id" varchar(128) NOT NULL,
	"public_key_hex" text NOT NULL,
	"secure_sketch_helper_data" jsonb,
	"batch_id" uuid,
	"enrolled_at" timestamp DEFAULT now(),
	"last_seen_at" timestamp,
	CONSTRAINT "device_registry_device_id_unique" UNIQUE("device_id")
);
--> statement-breakpoint
CREATE TABLE "dna_barcode_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"marker" varchar(10) NOT NULL,
	"raw_sequence" text NOT NULL,
	"sequence_sha256" varchar(64) NOT NULL,
	"matched_species_id" uuid,
	"percent_identity" real,
	"alignment_score" real,
	"submitted_by" uuid,
	"tx_hash" varchar(66),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "geofences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"polygon" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "herb_species" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"common_name" varchar(255) NOT NULL,
	"latin_name" varchar(255) NOT NULL,
	"its2_reference" text,
	"rbcl_reference" text,
	"isotope_range_d13c" jsonb,
	"isotope_range_d15n" jsonb,
	"isotope_range_d18o" jsonb,
	"source_citation" text,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "herb_species_latin_name_unique" UNIQUE("latin_name")
);
--> statement-breakpoint
CREATE TABLE "isotope_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"d13c" real NOT NULL,
	"d15n" real NOT NULL,
	"d18o" real NOT NULL,
	"claimed_region" varchar(255),
	"z_score_deviation" real,
	"geographic_match" boolean,
	"submitted_by" uuid,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "risk_scores" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"dna_score" real,
	"nir_score" real,
	"isotope_score" real,
	"puf_integrity_score" real,
	"compliance_score" real,
	"tamper_score" real,
	"fused_risk_score" real NOT NULL,
	"evidence_hash" varchar(64),
	"tx_hash" varchar(66),
	"computed_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sensor_telemetry" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"device_id" varchar(128) NOT NULL,
	"batch_id" uuid,
	"payload" jsonb,
	"signature_hex" text NOT NULL,
	"signature_valid" boolean NOT NULL,
	"geo_lat" real,
	"geo_lng" real,
	"recorded_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "spectral_scans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"wavelengths" jsonb NOT NULL,
	"absorbance" jsonb NOT NULL,
	"purity_index" real,
	"spectral_distance" real,
	"adulteration_flag" boolean DEFAULT false,
	"submitted_by" uuid,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tamper_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"device_id" varchar(128),
	"event_type" varchar(30) NOT NULL,
	"lat" real,
	"lng" real,
	"detail" text,
	"tx_hash" varchar(66),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "compliance_checks" ADD CONSTRAINT "compliance_checks_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compliance_checks" ADD CONSTRAINT "compliance_checks_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "device_registry" ADD CONSTRAINT "device_registry_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dna_barcode_records" ADD CONSTRAINT "dna_barcode_records_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dna_barcode_records" ADD CONSTRAINT "dna_barcode_records_matched_species_id_herb_species_id_fk" FOREIGN KEY ("matched_species_id") REFERENCES "public"."herb_species"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dna_barcode_records" ADD CONSTRAINT "dna_barcode_records_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "geofences" ADD CONSTRAINT "geofences_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "isotope_records" ADD CONSTRAINT "isotope_records_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "isotope_records" ADD CONSTRAINT "isotope_records_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "risk_scores" ADD CONSTRAINT "risk_scores_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sensor_telemetry" ADD CONSTRAINT "sensor_telemetry_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spectral_scans" ADD CONSTRAINT "spectral_scans_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spectral_scans" ADD CONSTRAINT "spectral_scans_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tamper_events" ADD CONSTRAINT "tamper_events_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "compliance_checks_batch_id_idx" ON "compliance_checks" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "device_registry_device_id_idx" ON "device_registry" USING btree ("device_id");--> statement-breakpoint
CREATE INDEX "dna_records_batch_id_idx" ON "dna_barcode_records" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "dna_records_sha256_idx" ON "dna_barcode_records" USING btree ("sequence_sha256");--> statement-breakpoint
CREATE INDEX "geofences_batch_id_idx" ON "geofences" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "herb_species_latin_name_idx" ON "herb_species" USING btree ("latin_name");--> statement-breakpoint
CREATE INDEX "isotope_records_batch_id_idx" ON "isotope_records" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "risk_scores_batch_id_idx" ON "risk_scores" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "sensor_telemetry_device_id_idx" ON "sensor_telemetry" USING btree ("device_id");--> statement-breakpoint
CREATE INDEX "sensor_telemetry_batch_id_idx" ON "sensor_telemetry" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "sensor_telemetry_recorded_at_idx" ON "sensor_telemetry" USING btree ("recorded_at");--> statement-breakpoint
CREATE INDEX "spectral_scans_batch_id_idx" ON "spectral_scans" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "tamper_events_batch_id_idx" ON "tamper_events" USING btree ("batch_id");