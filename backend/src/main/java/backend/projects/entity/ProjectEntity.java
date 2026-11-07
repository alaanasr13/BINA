package backend.projects.entity;


import jakarta.persistence.*;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "projects")
@Getter
@NoArgsConstructor
public class ProjectEntity {



    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @Setter
    @Column(nullable = false,  length = 150)
    private String name;

    @Setter
    @Column(nullable = false,  length = 50)
    private String type;

    @Setter
    @Column(nullable = false,  length = 250)
    private String location;

    @Setter
    @Column(length = 2048)
    private String coverImageUrl;


    @Setter
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProjectStatus status = ProjectStatus.ACTIVE;


    @Column(nullable = false , updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false )
    private LocalDateTime updatedAt;



    @PrePersist
    public void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;

        if (status == null) {
            status = ProjectStatus.ACTIVE;
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

}
