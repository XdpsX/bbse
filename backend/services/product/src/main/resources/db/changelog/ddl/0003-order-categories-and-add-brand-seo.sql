--liquibase formatted sql

--changeset xdpsx:0003-order-categories-and-add-brand-seo
ALTER TABLE brand
    ADD COLUMN seo_title varchar(255),
    ADD COLUMN seo_description varchar(500);

ALTER TABLE category ADD COLUMN position integer;

-- Keeps the order the admin UI showed until now.
UPDATE category
SET position = ordered.position
FROM (
    SELECT id, row_number() OVER (PARTITION BY parent_id ORDER BY lower(name), id) - 1 AS position
    FROM category
) ordered
WHERE ordered.id = category.id;

ALTER TABLE category ALTER COLUMN position SET NOT NULL;
