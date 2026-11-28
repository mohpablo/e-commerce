CREATE INDEX product_name_fts_idx 
  ON "Product" USING GIN (to_tsvector('english', "name"));

CREATE INDEX product_desc_fts_idx 
  ON "Product" USING GIN (to_tsvector('english', coalesce("description", '')));