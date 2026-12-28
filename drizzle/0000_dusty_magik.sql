CREATE TYPE "public"."batch_status" AS ENUM('harvested', 'in_transit', 'at_lab', 'tested', 'certified', 'manufactured', 'dispatched');--> statement-breakpoint
CREATE TYPE "public"."event_type" AS ENUM('genesis', 'handover', 'lab_received', 'lab_tested', 'lab_certified', 'manufactured', 'qr_generated', 'dispatched');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('farmer', 'fpo', 'lab', 'manufacturer', 'consumer', 'admin');--> statement-breakpoint
CREATE TABLE "batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" varchar(32) NOT NULL,
	"herb_name" varchar(255) NOT NULL,
	"herb_variety" varchar(255),
	"status" "batch_status" DEFAULT 'harvested' NOT NULL,
	"farmer_id" uuid,
	"quantity" real,
	"unit" varchar(20) DEFAULT 'kg',
	"harvest_date" timestamp,
	"geo_location" jsonb,
	"harvest_photo" text,
	"soil_condition" text,
	"weather_data" jsonb,
	"blockchain_tx_hash" varchar(66),
	"qr_code_url" text,
	"final_product_id" varchar(64),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "batches_batch_id_unique" UNIQUE("batch_id")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"event_type" "event_type" NOT NULL,
	"actor_id" uuid,
	"actor_role" "user_role" NOT NULL,
	"description" text,
	"location" text,
	"geo_location" jsonb,
	"metadata" jsonb,
	"tx_hash" varchar(66),
	"block_number" integer,
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "lab_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"lab_id" uuid,
	"test_date" timestamp DEFAULT now(),
	"overall_grade" varchar(2),
	"quality_score" integer,
	"heavy_metals" jsonb,
	"microbial_test" jsonb,
	"active_potency" jsonb,
	"moisture_content" real,
	"certificate_url" text,
	"notes" text,
	"is_approved" boolean DEFAULT false,
	"tx_hash" varchar(66),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sensor_readings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid,
	"sensor_type" varchar(50),
	"value" real NOT NULL,
	"unit" varchar(20),
	"location" text,
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tx_hash" varchar(66) NOT NULL,
	"block_number" integer,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"method" varchar(100) NOT NULL,
	"from_address" varchar(42) NOT NULL,
	"to_address" varchar(42) NOT NULL,
	"status" varchar(20) DEFAULT 'confirmed',
	"batch_id" varchar(32),
	"metadata" jsonb,
	CONSTRAINT "transactions_tx_hash_unique" UNIQUE("tx_hash")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password_hash" text,
	"role" "user_role" NOT NULL,
	"wallet_address" varchar(42),
	"organization" varchar(255),
	"location" text,
	"avatar_url" text,
	"is_verified" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "batches" ADD CONSTRAINT "batches_farmer_id_users_id_fk" FOREIGN KEY ("farmer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lab_reports" ADD CONSTRAINT "lab_reports_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lab_reports" ADD CONSTRAINT "lab_reports_lab_id_users_id_fk" FOREIGN KEY ("lab_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sensor_readings" ADD CONSTRAINT "sensor_readings_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "batches_batch_id_idx" ON "batches" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "batches_status_idx" ON "batches" USING btree ("status");--> statement-breakpoint
CREATE INDEX "batches_farmer_id_idx" ON "batches" USING btree ("farmer_id");--> statement-breakpoint
CREATE INDEX "batches_created_at_idx" ON "batches" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "batches_herb_name_idx" ON "batches" USING btree ("herb_name");--> statement-breakpoint
CREATE INDEX "events_batch_id_idx" ON "events" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "events_event_type_idx" ON "events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "events_timestamp_idx" ON "events" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "lab_reports_batch_id_idx" ON "lab_reports" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "lab_reports_lab_id_idx" ON "lab_reports" USING btree ("lab_id");--> statement-breakpoint
CREATE INDEX "sensor_readings_batch_id_idx" ON "sensor_readings" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "sensor_readings_type_idx" ON "sensor_readings" USING btree ("sensor_type");--> statement-breakpoint
CREATE INDEX "sensor_readings_timestamp_idx" ON "sensor_readings" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "tx_hash_idx" ON "transactions" USING btree ("tx_hash");--> statement-breakpoint
CREATE INDEX "tx_batch_idx" ON "transactions" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "tx_method_idx" ON "transactions" USING btree ("method");--> statement-breakpoint
CREATE INDEX "users_email_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "users_role_idx" ON "users" USING btree ("role");