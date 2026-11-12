ALTER TABLE projects
    RENAME COLUMN location TO city,
    ADD COLUMN address VARCHAR(250) NULL,
    ADD COLUMN number_of_floors INT NULL,
    ADD COLUMN built_up_area DECIMAL(12, 2) NULL,
    ADD COLUMN start_date DATE NULL,
    ADD COLUMN expected_finish_date DATE NULL,
    ADD COLUMN client VARCHAR(150) NULL,
    ADD COLUMN notes VARCHAR(2000) NULL;