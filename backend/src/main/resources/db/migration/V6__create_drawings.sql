CREATE TABLE drawings (
                          id BIGINT NOT NULL AUTO_INCREMENT,
                          project_id BIGINT NOT NULL,
                          original_filename VARCHAR(255) NOT NULL,
                          storage_key VARCHAR(36) NOT NULL,
                          format VARCHAR(10) NOT NULL,
                          content_type VARCHAR(100) NOT NULL,
                          size_bytes BIGINT NOT NULL,
                          created_at DATETIME(6) NOT NULL,
                          updated_at DATETIME(6) NOT NULL,

                          PRIMARY KEY (id),

                          CONSTRAINT uk_drawings_storage_key
                              UNIQUE (storage_key),

                          CONSTRAINT fk_drawings_project
                              FOREIGN KEY (project_id)
                                  REFERENCES projects(id),

                          INDEX idx_drawings_project_id (project_id)
);