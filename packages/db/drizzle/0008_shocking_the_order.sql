CREATE TABLE "finance_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" text NOT NULL,
	"from_day" date NOT NULL,
	"to_day" date NOT NULL,
	"payload" text NOT NULL,
	"sha256" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "finance_reports_number_unique" UNIQUE("number")
);
--> statement-breakpoint
ALTER TABLE "admin_users" DROP CONSTRAINT "admin_role";--> statement-breakpoint
CREATE INDEX "finance_reports_created_idx" ON "finance_reports" USING btree ("created_at");--> statement-breakpoint
ALTER TABLE "admin_users" ADD CONSTRAINT "admin_role" CHECK ("admin_users"."role" in ('owner','operator','viewer','finance'));