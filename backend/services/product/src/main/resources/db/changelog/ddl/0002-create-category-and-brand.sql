--liquibase formatted sql

--changeset xdpsx:0002-create-category-and-brand
CREATE TABLE category (
    id               bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    parent_id        bigint,
    name             varchar(255)  NOT NULL,
    slug             varchar(255)  NOT NULL,
    seo_title        varchar(255),
    seo_description  varchar(500),
    created_at       timestamptz   NOT NULL DEFAULT now(),
    updated_at       timestamptz   NOT NULL DEFAULT now(),

    CONSTRAINT uq_category_slug UNIQUE (slug),
    CONSTRAINT fk_category_parent FOREIGN KEY (parent_id) REFERENCES category (id),
    CONSTRAINT ck_category_not_own_parent CHECK (parent_id <> id)
);

CREATE INDEX ix_category_parent ON category (parent_id);

CREATE TABLE brand (
    id          bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        varchar(255)  NOT NULL,
    slug        varchar(255)  NOT NULL,
    created_at  timestamptz   NOT NULL DEFAULT now(),
    updated_at  timestamptz   NOT NULL DEFAULT now(),

    CONSTRAINT uq_brand_slug UNIQUE (slug)
);

ALTER TABLE product
    ADD COLUMN category_id bigint,
    ADD COLUMN brand_id bigint,
    ADD CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES category (id),
    ADD CONSTRAINT fk_product_brand FOREIGN KEY (brand_id) REFERENCES brand (id);

CREATE INDEX ix_product_category ON product (category_id);
CREATE INDEX ix_product_brand ON product (brand_id);
