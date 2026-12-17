ALTER TABLE "audit_log" ADD COLUMN "alerted_at" timestamp with time zone;--> statement-breakpoint
-- history is not news: only sign-ins from here on are emailed
UPDATE "audit_log" SET "alerted_at" = now();
