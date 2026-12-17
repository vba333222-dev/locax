ALTER TABLE "incoming_transfers" ADD COLUMN "owner_notified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "owner_notified_at" timestamp with time zone;--> statement-breakpoint
-- history is not news: only orders and transfers from here on are emailed
UPDATE "incoming_transfers" SET "owner_notified_at" = now();--> statement-breakpoint
UPDATE "orders" SET "owner_notified_at" = now();
