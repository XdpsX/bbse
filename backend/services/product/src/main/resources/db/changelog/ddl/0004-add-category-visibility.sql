--liquibase formatted sql

--changeset xdpsx:0004-add-category-visibility
ALTER TABLE category ADD COLUMN visible boolean NOT NULL DEFAULT true;
