ALTER TABLE projects
    ADD COLUMN owner_id BIGINT NULL;

UPDATE projects
SET owner_id = (SELECT MIN(id) FROM users);

DELETE FROM projects
WHERE owner_id IS NULL;

ALTER TABLE projects
    MODIFY COLUMN owner_id BIGINT NOT NULL;

CREATE INDEX idx_projects_owner_created_at ON projects (owner_id, created_at);

ALTER TABLE projects
    ADD CONSTRAINT fk_projects_owner FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE;
