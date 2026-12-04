ALTER TABLE "orders" DROP CONSTRAINT "orders_idr_nonneg";--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "spread_idr" numeric(24, 0) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "spread_percent" numeric(8, 4) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_idr_nonneg" CHECK ("orders"."gross_idr" >= 0 and "orders"."spread_idr" >= 0 and "orders"."service_fee_idr" >= 0 and "orders"."network_fee_idr" >= 0 and "orders"."courier_fee_idr" >= 0 and "orders"."payout_idr" > 0);