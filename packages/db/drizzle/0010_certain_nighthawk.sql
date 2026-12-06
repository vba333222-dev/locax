DROP INDEX "balance_order_kind";--> statement-breakpoint
ALTER TABLE "balance_entries" ADD COLUMN "adjustment_type" text;--> statement-breakpoint
CREATE UNIQUE INDEX "balance_order_kind" ON "balance_entries" USING btree ("order_id","kind") WHERE "balance_entries"."order_id" is not null and "balance_entries"."kind" <> 'adjustment';--> statement-breakpoint
-- adjustments made before types existed are "other"
UPDATE "balance_entries" SET "adjustment_type" = 'other' WHERE "kind" = 'adjustment';--> statement-breakpoint
ALTER TABLE "balance_entries" ADD CONSTRAINT "balance_adjustment_type" CHECK (("balance_entries"."kind" = 'adjustment') = ("balance_entries"."adjustment_type" is not null) and ("balance_entries"."adjustment_type" is null or "balance_entries"."adjustment_type" in ('order_correction','compensation','cash_payout','other')));