INSERT INTO materials (code, name, category, unit, description, active, created_at, updated_at) VALUES
    ('RED_BRICK',             'Red clay brick 25x12x6 cm',        'MASONRY',   'PIECE', 'Solid red clay brick',                       TRUE, NOW(6), NOW(6)),
    ('CEMENT_BAG',            'Portland cement 50 kg bag',        'CEMENT',    'BAG',   'Ordinary Portland cement CEM I 42.5N',       TRUE, NOW(6), NOW(6)),
    ('SAND',                  'Building sand',                    'AGGREGATE', 'M3',    'Washed sand for mortar and plaster',         TRUE, NOW(6), NOW(6)),
    ('GRAVEL',                'Crushed gravel',                   'AGGREGATE', 'M3',    'Crushed stone aggregate 10-20 mm',           TRUE, NOW(6), NOW(6)),
    ('READY_MIX_CONCRETE',    'Ready-mix concrete C25',           'CONCRETE',  'M3',    'Ready-mix concrete, compressive class C25',  TRUE, NOW(6), NOW(6)),
    ('STEEL_REBAR',           'Steel reinforcement bars',         'STEEL',     'TON',   'Deformed high-tensile steel rebar',          TRUE, NOW(6), NOW(6)),
    ('CERAMIC_TILE_60',       'Ceramic floor tile 60x60 cm',      'TILE',      'M2',    'Glazed ceramic floor tile',                  TRUE, NOW(6), NOW(6)),
    ('PORCELAIN_TILE_60',     'Porcelain tile 60x60 cm',          'TILE',      'M2',    'Glazed porcelain floor tile',                TRUE, NOW(6), NOW(6)),
    ('PORCELAIN_TILE_120X60', 'Porcelain tile 120x60 cm',         'TILE',      'M2',    'Large-format porcelain floor tile',          TRUE, NOW(6), NOW(6)),
    ('MARBLE_SLAB',           'Marble flooring 2 cm',             'STONE',     'M2',    'Natural marble flooring, 2 cm thick',        TRUE, NOW(6), NOW(6)),
    ('PLASTER_MIX',           'Cement plaster mix 50 kg bag',     'PLASTER',   'BAG',   'Ready-mix cement-based wall plaster',        TRUE, NOW(6), NOW(6)),
    ('PAINT_EMULSION',        'Interior emulsion paint',          'PAINT',     'LITER', 'Water-based interior wall paint',            TRUE, NOW(6), NOW(6));

INSERT INTO material_prices (material_id, unit_price, currency, unit, source, effective_from, created_at)
SELECT m.id, p.unit_price, 'EGP', m.unit, 'Sample market price (to be verified)', p.effective_from, NOW(6)
FROM materials m
JOIN (
    SELECT 'RED_BRICK' AS code, 3.20 AS unit_price, DATE '2026-11-01' AS effective_from
    UNION ALL SELECT 'CEMENT_BAG',            220.00,   DATE '2026-05-01'
    UNION ALL SELECT 'CEMENT_BAG',            250.00,   DATE '2026-11-01'
    UNION ALL SELECT 'SAND',                  500.00,   DATE '2026-11-01'
    UNION ALL SELECT 'GRAVEL',                650.00,   DATE '2026-11-01'
    UNION ALL SELECT 'READY_MIX_CONCRETE',    3800.00,  DATE '2026-11-01'
    UNION ALL SELECT 'STEEL_REBAR',           42000.00, DATE '2026-11-01'
    UNION ALL SELECT 'CERAMIC_TILE_60',       350.00,   DATE '2026-11-01'
    UNION ALL SELECT 'PORCELAIN_TILE_60',     520.00,   DATE '2026-11-01'
    UNION ALL SELECT 'PORCELAIN_TILE_120X60', 750.00,   DATE '2026-11-01'
    UNION ALL SELECT 'MARBLE_SLAB',           1400.00,  DATE '2026-11-01'
    UNION ALL SELECT 'PLASTER_MIX',           180.00,   DATE '2026-11-01'
    UNION ALL SELECT 'PAINT_EMULSION',        120.00,   DATE '2026-11-01'
) p ON p.code = m.code;

INSERT INTO carbon_factors (material_id, factor, unit, data_source, effective_from, created_at)
SELECT m.id, f.factor, m.unit, 'ICE Database v3.0 (sample approximation, to be verified)', DATE '2026-01-01', NOW(6)
FROM materials m
JOIN (
    SELECT 'RED_BRICK' AS code, 0.500000 AS factor
    UNION ALL SELECT 'CEMENT_BAG',            45.600000
    UNION ALL SELECT 'SAND',                  8.200000
    UNION ALL SELECT 'GRAVEL',                8.800000
    UNION ALL SELECT 'READY_MIX_CONCRETE',    280.000000
    UNION ALL SELECT 'STEEL_REBAR',           1990.000000
    UNION ALL SELECT 'CERAMIC_TILE_60',       12.000000
    UNION ALL SELECT 'PORCELAIN_TILE_60',     5.000000
    UNION ALL SELECT 'PORCELAIN_TILE_120X60', 5.500000
    UNION ALL SELECT 'MARBLE_SLAB',           7.000000
    UNION ALL SELECT 'PLASTER_MIX',           6.500000
    UNION ALL SELECT 'PAINT_EMULSION',        3.000000
) f ON f.code = m.code;

INSERT INTO material_alternatives (material_id, alternative_material_id)
SELECT m.id, alt.id
FROM (
    SELECT 'CERAMIC_TILE_60' AS code, 'PORCELAIN_TILE_60' AS alternative_code
    UNION ALL SELECT 'CERAMIC_TILE_60',       'MARBLE_SLAB'
    UNION ALL SELECT 'PORCELAIN_TILE_60',     'CERAMIC_TILE_60'
    UNION ALL SELECT 'PORCELAIN_TILE_60',     'PORCELAIN_TILE_120X60'
    UNION ALL SELECT 'PORCELAIN_TILE_120X60', 'PORCELAIN_TILE_60'
    UNION ALL SELECT 'MARBLE_SLAB',           'PORCELAIN_TILE_60'
) pair
JOIN materials m ON m.code = pair.code
JOIN materials alt ON alt.code = pair.alternative_code;

INSERT INTO construction_rules
    (element_type, classification, material_id, measure, consumption_rate, waste_percent, deduct_openings, description, created_at, updated_at)
SELECT r.element_type, r.classification, m.id, r.measure, r.consumption_rate, r.waste_percent, r.deduct_openings, r.description, NOW(6), NOW(6)
FROM materials m
JOIN (
    SELECT 'WALL' AS element_type, 'BRICK_WALL_25CM' AS classification, 'RED_BRICK' AS code, 'AREA' AS measure,
           115.000000 AS consumption_rate, 5.00 AS waste_percent, TRUE AS deduct_openings, 'Bricks per m2 of full-brick wall' AS description
    UNION ALL SELECT 'WALL',   'BRICK_WALL_25CM',    'CEMENT_BAG',         'AREA',   0.600000, 3.00, TRUE,  'Mortar cement per m2 of full-brick wall'
    UNION ALL SELECT 'WALL',   'BRICK_WALL_25CM',    'SAND',               'AREA',   0.060000, 5.00, TRUE,  'Mortar sand per m2 of full-brick wall'
    UNION ALL SELECT 'WALL',   'BRICK_WALL_12CM',    'RED_BRICK',          'AREA',  57.000000, 5.00, TRUE,  'Bricks per m2 of half-brick wall'
    UNION ALL SELECT 'WALL',   'BRICK_WALL_12CM',    'CEMENT_BAG',         'AREA',   0.300000, 3.00, TRUE,  'Mortar cement per m2 of half-brick wall'
    UNION ALL SELECT 'WALL',   'BRICK_WALL_12CM',    'SAND',               'AREA',   0.030000, 5.00, TRUE,  'Mortar sand per m2 of half-brick wall'
    UNION ALL SELECT 'WALL',   'WALL_PLASTER',       'PLASTER_MIX',        'AREA',   0.400000, 5.00, TRUE,  'Plaster mix per m2 at 2 cm thickness'
    UNION ALL SELECT 'WALL',   'WALL_PAINT',         'PAINT_EMULSION',     'AREA',   0.250000, 5.00, TRUE,  'Paint per m2 for two coats'
    UNION ALL SELECT 'FLOOR',  'FLOOR_CERAMIC_60',   'CERAMIC_TILE_60',    'AREA',   1.000000, 5.00, FALSE, 'Tile area per m2 of floor before layout optimization'
    UNION ALL SELECT 'FLOOR',  'FLOOR_PORCELAIN_60', 'PORCELAIN_TILE_60',  'AREA',   1.000000, 5.00, FALSE, 'Tile area per m2 of floor before layout optimization'
    UNION ALL SELECT 'FLOOR',  'FLOOR_MARBLE',       'MARBLE_SLAB',        'AREA',   1.000000, 3.00, FALSE, 'Marble area per m2 of floor'
    UNION ALL SELECT 'SLAB',   'CONCRETE_SLAB',      'READY_MIX_CONCRETE', 'VOLUME', 1.000000, 3.00, FALSE, 'Concrete per m3 of slab'
    UNION ALL SELECT 'SLAB',   'CONCRETE_SLAB',      'STEEL_REBAR',        'VOLUME', 0.100000, 5.00, FALSE, 'Rebar tons per m3 of slab (100 kg/m3)'
    UNION ALL SELECT 'COLUMN', 'CONCRETE_COLUMN',    'READY_MIX_CONCRETE', 'VOLUME', 1.000000, 3.00, FALSE, 'Concrete per m3 of column'
    UNION ALL SELECT 'COLUMN', 'CONCRETE_COLUMN',    'STEEL_REBAR',        'VOLUME', 0.180000, 5.00, FALSE, 'Rebar tons per m3 of column (180 kg/m3)'
) r ON r.code = m.code;

INSERT INTO tile_types (material_id, length_mm, width_mm, thickness_mm, default_grout_mm, created_at, updated_at)
SELECT m.id, t.length_mm, t.width_mm, t.thickness_mm, t.default_grout_mm, NOW(6), NOW(6)
FROM materials m
JOIN (
    SELECT 'CERAMIC_TILE_60' AS code, 600 AS length_mm, 600 AS width_mm, 8.0 AS thickness_mm, 3.0 AS default_grout_mm
    UNION ALL SELECT 'PORCELAIN_TILE_60',     600,  600, 9.0, 3.0
    UNION ALL SELECT 'PORCELAIN_TILE_120X60', 1200, 600, 9.0, 2.0
) t ON t.code = m.code;
