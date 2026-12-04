CREATE TABLE "promo_codes" (
	"code" text PRIMARY KEY NOT NULL,
	"promo_id" uuid NOT NULL,
	"single_use" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "promos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"kind" text NOT NULL,
	"value" numeric(24, 2) NOT NULL,
	"min_usdt" numeric(28, 8) DEFAULT '0' NOT NULL,
	"expires_at" timestamp with time zone,
	"max_uses" integer,
	"per_contact_once" boolean DEFAULT true NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "promos_kind" CHECK ("promos"."kind" in ('percent','idr')),
	CONSTRAINT "promos_value_pos" CHECK ("promos"."value" > 0)
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "promo_id" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "promo_code" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "promo_title" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "promo_kind" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "promo_value" numeric(24, 2);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "promo_idr" numeric(24, 0) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE "promo_codes" ADD CONSTRAINT "promo_codes_promo_id_promos_id_fk" FOREIGN KEY ("promo_id") REFERENCES "public"."promos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "promo_codes_promo_idx" ON "promo_codes" USING btree ("promo_id");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_promo_id_promos_id_fk" FOREIGN KEY ("promo_id") REFERENCES "public"."promos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "orders_promo_idx" ON "orders" USING btree ("promo_id");