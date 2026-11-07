CREATE TABLE projects (
                          id BIGINT NOT NULL AUTO_INCREMENT,
                          name VARCHAR(150) NOT NULL,
                          type VARCHAR(50) NOT NULL,
                          location VARCHAR(250) NOT NULL,
                          cover_image_url VARCHAR(2048) NULL,
                          status ENUM('ACTIVE', 'ARCHIVED') NOT NULL,
                          created_at DATETIME(6) NOT NULL,
                          updated_at DATETIME(6) NOT NULL,
                          PRIMARY KEY (id)
);