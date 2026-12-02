package backend.entity;


import jakarta.persistence.*;


import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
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
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false, updatable = false)
    private UserEntity owner;


    @Setter
    @Column(nullable = false,  length = 150)
    private String name;

    @Setter
    @Column(nullable = false,  length = 50)
    private String type;

    @Setter
    @Column(nullable = false,  length = 250)
    private String city;

    @Setter
    @Column(length = 2048)
    private String coverImageUrl;


    @Setter
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProjectStatus status = ProjectStatus.DRAFT;


    @Column(nullable = false , updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false )
    private LocalDateTime updatedAt;


    @Setter
    @Column
    private Integer numberOfFloors;

    @Setter
    @Column(precision = 12, scale = 2)
    private BigDecimal builtUpArea;



    @Setter
    @Column(length = 250)
    private String address;

    @Setter
    @Column(length = 150)
    private String client;


    @Setter
    @Column(length = 2000)
    private String notes;

    @Setter
    private LocalDate startDate;


    @Setter
    private LocalDate expectedFinishDate;


    @PrePersist
    public void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;

        if (status == null) {
            status = ProjectStatus.DRAFT;
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

}
