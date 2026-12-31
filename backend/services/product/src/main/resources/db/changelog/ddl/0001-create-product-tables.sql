--liquibase formatted sql

--changeset xdpsx:0001-create-product-tables
CREATE TABLE product (
    id               bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name             varchar(255)  NOT NULL,
    slug             varchar(255)  NOT NULL,
    description      text,
    status           varchar(20)   NOT NULL DEFAULT 'DRAFT',
    seo_title        varchar(255),
    seo_description  varchar(500),
    created_at       timestamptz   NOT NULL DEFAULT now(),
    updated_at       timestamptz   NOT NULL DEFAULT now(),

    CONSTRAINT uq_product_slug UNIQUE (slug),
    CONSTRAINT ck_product_status CHECK (status IN ('DRAFT', 'PUBLISHED'))
);

CREATE TABLE product_option_group (
    id          bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id  bigint        NOT NULL REFERENCES product (id),
    name        varchar(100)  NOT NULL,
    position    integer       NOT NULL,

    CONSTRAINT uq_option_group_name UNIQUE (product_id, name)
);

CREATE TABLE product_option (
    id        bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_id  bigint        NOT NULL REFERENCES product_option_group (id),
    name      varchar(100)  NOT NULL,
    position  integer       NOT NULL,

    CONSTRAINT uq_option_name UNIQUE (group_id, name),
    CONSTRAINT uq_option_id_group UNIQUE (id, group_id)
);

CREATE TABLE product_variant (
    id          bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id  bigint        NOT NULL REFERENCES product (id),
    sku         varchar(100)  NOT NULL,
    price_vnd   bigint        NOT NULL,
    option_key  varchar(100)  NOT NULL,
    created_at  timestamptz   NOT NULL DEFAULT now(),
    updated_at  timestamptz   NOT NULL DEFAULT now(),

    CONSTRAINT uq_variant_sku UNIQUE (sku),
    CONSTRAINT uq_variant_option_key UNIQUE (product_id, option_key),
    CONSTRAINT ck_variant_sku_upper CHECK (sku = upper(sku)),
    CONSTRAINT ck_variant_price CHECK (price_vnd >= 0)
);

CREATE TABLE product_variant_option (
    variant_id  bigint  NOT NULL REFERENCES product_variant (id),
    group_id    bigint  NOT NULL,
    option_id   bigint  NOT NULL,

    PRIMARY KEY (variant_id, group_id),
    FOREIGN KEY (option_id, group_id) REFERENCES product_option (id, group_id)
);
