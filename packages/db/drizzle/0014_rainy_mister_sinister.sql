ALTER TABLE "order_events" ADD COLUMN "customer_notified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "withdrawals" ADD COLUMN "owner_notified_at" timestamp with time zone;--> statement-breakpoint
-- history is not news: only what happens from here on is emailed
UPDATE "order_events" SET "customer_notified_at" = now();--> statement-breakpoint
UPDATE "withdrawals" SET "owner_notified_at" = now();
