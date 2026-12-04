CREATE TYPE "public"."order_status" AS ENUM('PENDING_DEPOSIT', 'DEPOSIT_RECEIVED', 'UNDER_REVIEW', 'REQUOTE_REQUIRED', 'APPROVED', 'PAYING_OUT', 'COMPLETED', 'REJECTED', 'REFUNDED', 'EXPIRED', 'CANCELLED');--> statement-breakpoint
CREATE TABLE "admin_sessions" (
	"id_hash" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text DEFAULT 'viewer' NOT NULL,
	"disabled" boolean DEFAULT false NOT NULL,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email"),
	CONSTRAINT "admin_role" CHECK ("admin_users"."role" in ('owner','operator','viewer'))
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"actor" text NOT NULL,
	"action" text NOT NULL,
	"target" text,
	"detail" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "locations" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"delivery" boolean DEFAULT false NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"courier_fee_idr" numeric(24, 0) DEFAULT '0' NOT NULL,
	CONSTRAINT "locations_fee_nonneg" CHECK ("locations"."courier_fee_idr" >= 0)
);
--> statement-breakpoint
CREATE TABLE "networks" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"standard" text NOT NULL,
	"enabled" boolean DEFAULT false NOT NULL,
	"fee_amount" numeric(28, 8) NOT NULL,
	"fee_denomination" text DEFAULT 'USDT' NOT NULL,
	"deposit_address" text,
	"min_confirmations" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "networks_fee_denom" CHECK ("networks"."fee_denomination" in ('USDT','IDR')),
	CONSTRAINT "networks_fee_nonneg" CHECK ("networks"."fee_amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "order_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"order_id" uuid NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"actor" text NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"status" "order_status" DEFAULT 'PENDING_DEPOSIT' NOT NULL,
	"network_id" text NOT NULL,
	"payout_method" text NOT NULL,
	"location_slug" text,
	"usdt_amount" numeric(28, 8) NOT NULL,
	"usdt_to_send" numeric(28, 8) NOT NULL,
	"rate_idr" numeric(20, 4) NOT NULL,
	"rate_source" text NOT NULL,
	"rate_basis" text NOT NULL,
	"rate_transport" text NOT NULL,
	"rate_age_ms" integer NOT NULL,
	"gross_idr" numeric(24, 0) NOT NULL,
	"service_fee_idr" numeric(24, 0) NOT NULL,
	"network_fee_idr" numeric(24, 0) NOT NULL,
	"courier_fee_idr" numeric(24, 0) NOT NULL,
	"payout_idr" numeric(24, 0) NOT NULL,
	"fee_mode" text NOT NULL,
	"service_percent" numeric(8, 4),
	"quote_snapshot" jsonb NOT NULL,
	"quote_expires_at" timestamp with time zone NOT NULL,
	"quote_version" integer DEFAULT 1 NOT NULL,
	"deposit_address" text NOT NULL,
	"deposit_tx_hash" text,
	"deposit_received_usdt" numeric(28, 8),
	"customer_name" text NOT NULL,
	"customer_contact" text NOT NULL,
	"payout_details_enc" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "orders_reference_unique" UNIQUE("reference"),
	CONSTRAINT "orders_method" CHECK ("orders"."payout_method" in ('cash','bank','ewallet')),
	CONSTRAINT "orders_amounts_pos" CHECK ("orders"."usdt_amount" > 0 and "orders"."usdt_to_send" >= "orders"."usdt_amount" and "orders"."rate_idr" > 0),
	CONSTRAINT "orders_idr_nonneg" CHECK ("orders"."gross_idr" >= 0 and "orders"."service_fee_idr" >= 0 and "orders"."network_fee_idr" >= 0 and "orders"."courier_fee_idr" >= 0 and "orders"."payout_idr" > 0)
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" text DEFAULT 'system' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "admin_sessions" ADD CONSTRAINT "admin_sessions_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_events" ADD CONSTRAINT "order_events_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_network_id_networks_id_fk" FOREIGN KEY ("network_id") REFERENCES "public"."networks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_location_slug_locations_slug_fk" FOREIGN KEY ("location_slug") REFERENCES "public"."locations"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "admin_sessions_user_idx" ON "admin_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_created_idx" ON "audit_log" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "order_events_order_idx" ON "order_events" USING btree ("order_id","created_at");--> statement-breakpoint
CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");--> statement-breakpoint
CREATE INDEX "orders_expiry_idx" ON "orders" USING btree ("status","quote_expires_at");--> statement-breakpoint
CREATE INDEX "orders_created_idx" ON "orders" USING btree ("created_at");