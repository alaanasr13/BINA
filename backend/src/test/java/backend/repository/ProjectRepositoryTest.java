
package backend.repository;

import backend.entity.ProjectEntity;
import backend.entity.ProjectStatus;
import backend.entity.UserEntity;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.transaction.annotation.Transactional;

import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import java.time.LocalDateTime;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Testcontainers
@Transactional
class ProjectRepositoryTest {

    @Container
    @ServiceConnection
    static final MySQLContainer mysql =
            new MySQLContainer("mysql:8.4");

    private final ProjectRepository repository;
    private final UserRepository userRepository;
    private final EntityManager entityManager;

    private UserEntity owner;

    @Autowired
    ProjectRepositoryTest(
            ProjectRepository repository,
            UserRepository userRepository,
            EntityManager entityManager
    ) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.entityManager = entityManager;
    }

    @BeforeEach
    void createOwner() {
        owner = new UserEntity();
        owner.setFullName("Project Owner");
        owner.setEmail("owner-" + UUID.randomUUID() + "@bina.test");
        owner.setPasswordHash("{noop}unused");
        userRepository.saveAndFlush(owner);
    }

    @Test
    void saveAndFindById_persistsDefaultsAndTimestamps() {

        // Arrange
        ProjectEntity project = new ProjectEntity();

        project.setOwner(owner);

        project.setName("New Capital Hospital");
        project.setType("Hospital");
        project.setCity("New Capital");

        // Act
        repository.saveAndFlush(project);

        Long projectId = project.getId();

        entityManager.clear();

        ProjectEntity savedProject =
                repository.findById(projectId).orElseThrow();

        // Assert
        assertThat(projectId).isNotNull();

        assertThat(savedProject.getName())
                .isEqualTo("New Capital Hospital");

        assertThat(savedProject.getType())
                .isEqualTo("Hospital");

        assertThat(savedProject.getCity())
                .isEqualTo("New Capital");

        assertThat(savedProject.getStatus())
                .isEqualTo(ProjectStatus.DRAFT);

        assertThat(savedProject.getCreatedAt())
                .isNotNull();

        assertThat(savedProject.getUpdatedAt())
                .isNotNull();

        assertThat(savedProject.getCreatedAt())
                .isEqualTo(savedProject.getUpdatedAt());
    }

    @Test
    void updateName_updatesTimestampAndPreservesCreatedAt() {

        // Arrange
        ProjectEntity project = new ProjectEntity();

        project.setOwner(owner);

        project.setName("Original Project");
        project.setType("Residential");
        project.setCity("Cairo");

        repository.saveAndFlush(project);

        Long projectId = project.getId();

        LocalDateTime oldUpdatedAt =
                LocalDateTime.of(2000, 1, 1, 0, 0);

        entityManager.createNativeQuery("""
                UPDATE projects
                SET updated_at = :timestamp
                WHERE id = :id
                """)
                .setParameter("timestamp", oldUpdatedAt)
                .setParameter("id", projectId)
                .executeUpdate();

        entityManager.clear();

        ProjectEntity loadedProject =
                repository.findById(projectId).orElseThrow();

        LocalDateTime originalCreatedAt =
                loadedProject.getCreatedAt();

        // Act
        loadedProject.setName("Updated Project");

        repository.flush();

        entityManager.clear();

        ProjectEntity updatedProject =
                repository.findById(projectId).orElseThrow();

        // Assert
        assertThat(updatedProject.getName())
                .isEqualTo("Updated Project");

        assertThat(updatedProject.getCreatedAt())
                .isEqualTo(originalCreatedAt);

        assertThat(updatedProject.getUpdatedAt())
                .isAfter(oldUpdatedAt);

        assertThat(updatedProject.getUpdatedAt())
                .isAfterOrEqualTo(originalCreatedAt);
    }
}
