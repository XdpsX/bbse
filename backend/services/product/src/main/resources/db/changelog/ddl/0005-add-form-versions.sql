--liquibase formatted sql

--changeset xdpsx:0005-add-form-versions
ALTER TABLE product ADD COLUMN version integer NOT NULL DEFAULT 0;
ALTER TABLE product_variant ADD COLUMN version integer NOT NULL DEFAULT 0;
ALTER TABLE category ADD COLUMN version integer NOT NULL DEFAULT 0;
ALTER TABLE brand ADD COLUMN version integer NOT NULL DEFAULT 0;
