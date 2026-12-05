CREATE TABLE "cash_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"occurred_on" date NOT NULL,
	"direction" text NOT NULL,
	"category" text NOT NULL,
	"amount_idr" numeric(24, 0) NOT NULL,
	"note" text NOT NULL,
	"reverses_id" uuid,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cash_direction" CHECK ("cash_entries"."direction" in ('in','out')),
	CONSTRAINT "cash_category" CHECK (category in ('operational','courier','bank_atm_fees','salary','marketing','other','capital','other_income')),
	CONSTRAINT "cash_amount_pos" CHECK ("cash_entries"."amount_idr" > 0),
	CONSTRAINT "cash_note_len" CHECK (char_length("cash_entries"."note") between 1 and 200)
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "deposit_rate_idr" numeric(20, 4);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "deposit_rate_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "complete_rate_idr" numeric(20, 4);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "complete_rate_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "cash_entries" ADD CONSTRAINT "cash_entries_reverses_id_cash_entries_id_fk" FOREIGN KEY ("reverses_id") REFERENCES "public"."cash_entries"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cash_entries_day_idx" ON "cash_entries" USING btree ("occurred_on");--> statement-breakpoint
CREATE UNIQUE INDEX "cash_entries_reverses_unique" ON "cash_entries" USING btree ("reverses_id");