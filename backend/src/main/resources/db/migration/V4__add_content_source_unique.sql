ALTER TABLE content
    ADD CONSTRAINT uk_content_source_item UNIQUE (source_code, source_item_id);
