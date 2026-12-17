ALTER TABLE "Grade" DROP CONSTRAINT "Grade_score_range";
ALTER TABLE "Grade" ALTER COLUMN "score" TYPE VARCHAR(5) USING "score"::text;
ALTER TABLE "Grade" ADD CONSTRAINT "Grade_score_range" CHECK (CASE WHEN "score" = '_' THEN TRUE WHEN "score" ~ '^[0-9]+(\.[0-9]{1,2})?$' THEN "score"::numeric BETWEEN 0 AND 20 ELSE FALSE END);
