CREATE TABLE "deposit_watch_state" (
	"network_id" text NOT NULL,
	"address" text NOT NULL,
	"state" text NOT NULL,
	"last_ok_at" timestamp with time zone,
	"last_error" text,
	"scanned_to_block" bigint,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "deposit_watch_state_network_id_address_pk" PRIMARY KEY("network_id","address"),
	CONSTRAINT "watch_state" CHECK ("deposit_watch_state"."state" in ('watching','error'))
);
--> statement-breakpoint
CREATE TABLE "incoming_transfers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"network_id" text NOT NULL,
	"tx_hash" text NOT NULL,
	"log_index" integer DEFAULT 0 NOT NULL,
	"from_address" text NOT NULL,
	"to_address" text NOT NULL,
	"amount_usdt" numeric(28, 8) NOT NULL,
	"raw_value" text NOT NULL,
	"decimals" integer NOT NULL,
	"block_time" timestamp with time zone NOT NULL,
	"block_number" bigint,
	"status" text DEFAULT 'NEW' NOT NULL,
	"order_id" uuid,
	"handled_by" text,
	"handled_at" timestamp with time zone,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "incoming_tx_canonical" CHECK ("incoming_transfers"."tx_hash" = lower("incoming_transfers"."tx_hash") and "incoming_transfers"."tx_hash" !~ '^0x'),
	CONSTRAINT "incoming_status" CHECK ("incoming_transfers"."status" in ('NEW','RECORDED','DISMISSED'))
);
--> statement-breakpoint
ALTER TABLE "deposit_watch_state" ADD CONSTRAINT "deposit_watch_state_network_id_networks_id_fk" FOREIGN KEY ("network_id") REFERENCES "public"."networks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incoming_transfers" ADD CONSTRAINT "incoming_transfers_network_id_networks_id_fk" FOREIGN KEY ("network_id") REFERENCES "public"."networks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incoming_transfers" ADD CONSTRAINT "incoming_transfers_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "incoming_tx_unique" ON "incoming_transfers" USING btree ("network_id","tx_hash","log_index");--> statement-breakpoint
CREATE INDEX "incoming_status_idx" ON "incoming_transfers" USING btree ("status","block_time");