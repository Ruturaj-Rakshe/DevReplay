CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX "RecordingSegment_text_trgm_idx"
ON "RecordingSegment"
USING GIN ("text" gin_trgm_ops);
