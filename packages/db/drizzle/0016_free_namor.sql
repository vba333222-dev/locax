ALTER TABLE "order_events" ADD COLUMN "ops_notified_at" timestamp with time zone;--> statement-breakpoint
-- history is not news: only steps from here on are emailed
UPDATE "order_events" SET "ops_notified_at" = now();
