CREATE TABLE "balance_entries" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"customer_id" uuid NOT NULL,
	"amount_idr" numeric(24, 0) NOT NULL,
	"kind" text NOT NULL,
	"order_id" uuid,
	"withdrawal_id" uuid,
	"note" text,
	"actor" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "balance_amount_nonzero" CHECK ("balance_entries"."amount_idr" <> 0),
	CONSTRAINT "balance_kind" CHECK ("balance_entries"."kind" in ('atm_remainder','order_use','order_use_return','withdrawal','withdrawal_return','adjustment'))
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clerk_user_id" text NOT NULL,
	"email" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customers_clerk_user_id_unique" UNIQUE("clerk_user_id")
);
--> statement-breakpoint
CREATE TABLE "withdrawals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"amount_idr" numeric(24, 0) NOT NULL,
	"method" text NOT NULL,
	"details_enc" text NOT NULL,
	"status" text DEFAULT 'REQUESTED' NOT NULL,
	"admin_note" text,
	"paid_ref" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decided_at" timestamp with time zone,
	"decided_by" text,
	CONSTRAINT "withdrawals_amount_pos" CHECK ("withdrawals"."amount_idr" > 0),
	CONSTRAINT "withdrawals_method" CHECK ("withdrawals"."method" in ('bank','ewallet')),
	CONSTRAINT "withdrawals_status" CHECK ("withdrawals"."status" in ('REQUESTED','PAID','REJECTED'))
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "customer_id" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "atm_idr" numeric(24, 0);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "remainder_idr" numeric(24, 0);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "balance_used_idr" numeric(24, 0) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE "balance_entries" ADD CONSTRAINT "balance_entries_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "balance_entries" ADD CONSTRAINT "balance_entries_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "balance_entries" ADD CONSTRAINT "balance_entries_withdrawal_id_withdrawals_id_fk" FOREIGN KEY ("withdrawal_id") REFERENCES "public"."withdrawals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "withdrawals" ADD CONSTRAINT "withdrawals_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "balance_customer_idx" ON "balance_entries" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "balance_order_kind" ON "balance_entries" USING btree ("order_id","kind") WHERE "balance_entries"."order_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "balance_withdrawal_kind" ON "balance_entries" USING btree ("withdrawal_id","kind") WHERE "balance_entries"."withdrawal_id" is not null;--> statement-breakpoint
CREATE INDEX "withdrawals_status_idx" ON "withdrawals" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "withdrawals_one_open" ON "withdrawals" USING btree ("customer_id") WHERE "withdrawals"."status" = 'REQUESTED';--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "orders_customer_idx" ON "orders" USING btree ("customer_id");