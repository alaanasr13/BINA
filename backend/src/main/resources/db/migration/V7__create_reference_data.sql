CREATE TABLE materials (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    code        VARCHAR(50)  NOT NULL,
    name        VARCHAR(150) NOT NULL,
    category    ENUM('MASONRY', 'CEMENT', 'AGGREGATE', 'CONCRETE', 'STEEL', 'TILE', 'STONE', 'PLASTER', 'PAINT') NOT NULL,
    unit        ENUM('PIECE', 'BAG', 'M', 'M2', 'M3', 'KG', 'TON', 'LITER') NOT NULL,
    description VARCHAR(500) NULL,
    active      BOOLEAN      NOT NULL,
    created_at  DATETIME(6)  NOT NULL,
    updated_at  DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_materials_code UNIQUE (code)
);

CREATE INDEX idx_materials_category ON materials (category);

CREATE TABLE material_prices (
    id             BIGINT         NOT NULL AUTO_INCREMENT,
    material_id    BIGINT         NOT NULL,
    unit_price     DECIMAL(14, 2) NOT NULL,
    currency       CHAR(3)        NOT NULL,
    unit           ENUM('PIECE', 'BAG', 'M', 'M2', 'M3', 'KG', 'TON', 'LITER') NOT NULL,
    source         VARCHAR(250)   NOT NULL,
    effective_from DATE           NOT NULL,
    created_at     DATETIME(6)    NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_material_prices_material_date UNIQUE (material_id, effective_from),
    CONSTRAINT chk_material_prices_non_negative CHECK (unit_price >= 0),
    CONSTRAINT fk_material_prices_material FOREIGN KEY (material_id) REFERENCES materials (id) ON DELETE CASCADE
);

CREATE TABLE carbon_factors (
    id             BIGINT         NOT NULL AUTO_INCREMENT,
    material_id    BIGINT         NOT NULL,
    factor         DECIMAL(14, 6) NOT NULL,
    unit           ENUM('PIECE', 'BAG', 'M', 'M2', 'M3', 'KG', 'TON', 'LITER') NOT NULL,
    data_source    VARCHAR(250)   NOT NULL,
    effective_from DATE           NOT NULL,
    created_at     DATETIME(6)    NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_carbon_factors_material_date UNIQUE (material_id, effective_from),
    CONSTRAINT chk_carbon_factors_non_negative CHECK (factor >= 0),
    CONSTRAINT fk_carbon_factors_material FOREIGN KEY (material_id) REFERENCES materials (id) ON DELETE CASCADE
);

CREATE TABLE material_alternatives (
    material_id             BIGINT NOT NULL,
    alternative_material_id BIGINT NOT NULL,
    PRIMARY KEY (material_id, alternative_material_id),
    CONSTRAINT chk_material_alternatives_not_self CHECK (material_id <> alternative_material_id),
    CONSTRAINT fk_material_alternatives_material FOREIGN KEY (material_id) REFERENCES materials (id),
    CONSTRAINT fk_material_alternatives_alternative FOREIGN KEY (alternative_material_id) REFERENCES materials (id)
);

CREATE TABLE construction_rules (
    id               BIGINT         NOT NULL AUTO_INCREMENT,
    element_type     ENUM('WALL', 'FLOOR', 'CEILING', 'SLAB', 'COLUMN', 'BEAM', 'DOOR', 'WINDOW') NOT NULL,
    classification   VARCHAR(100)   NOT NULL,
    material_id      BIGINT         NOT NULL,
    measure          ENUM('AREA', 'LENGTH', 'VOLUME', 'COUNT') NOT NULL,
    consumption_rate DECIMAL(14, 6) NOT NULL,
    waste_percent    DECIMAL(5, 2)  NOT NULL,
    deduct_openings  BOOLEAN        NOT NULL,
    description      VARCHAR(500)   NULL,
    created_at       DATETIME(6)    NOT NULL,
    updated_at       DATETIME(6)    NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_construction_rules_classification_material UNIQUE (classification, material_id),
    CONSTRAINT chk_construction_rules_rate_positive CHECK (consumption_rate > 0),
    CONSTRAINT chk_construction_rules_waste_range CHECK (waste_percent BETWEEN 0 AND 100),
    CONSTRAINT fk_construction_rules_material FOREIGN KEY (material_id) REFERENCES materials (id)
);

CREATE INDEX idx_construction_rules_element_type ON construction_rules (element_type);

CREATE TABLE tile_types (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    material_id      BIGINT       NOT NULL,
    length_mm        INT          NOT NULL,
    width_mm         INT          NOT NULL,
    thickness_mm     DECIMAL(5, 1) NOT NULL,
    default_grout_mm DECIMAL(4, 1) NOT NULL,
    created_at       DATETIME(6)  NOT NULL,
    updated_at       DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_tile_types_material UNIQUE (material_id),
    CONSTRAINT chk_tile_types_dimensions_positive CHECK (length_mm > 0 AND width_mm > 0 AND thickness_mm > 0),
    CONSTRAINT chk_tile_types_grout_non_negative CHECK (default_grout_mm >= 0),
    CONSTRAINT fk_tile_types_material FOREIGN KEY (material_id) REFERENCES materials (id) ON DELETE CASCADE
);
