package backend.entity;


import backend.enums.DrawingFormat;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Table(name = "drawings")
@Getter
@NoArgsConstructor
public class DrawingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Setter
    @ManyToOne(fetch = FetchType.LAZY , optional = false)
    @JoinColumn(name = "project_id" , nullable = false)
    private ProjectEntity project;

    @Setter
    @Column(name = "original_filename" , nullable = false, length = 255)
    private String originalFilename;

    @Setter
    @Column(name = "storage_key" , nullable = false , unique = true , length = 36)
    private String storageKey;

    @Setter
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false , length = 10)
    private DrawingFormat format;

    @Setter
    @Column(name = "content_type" , nullable = false , length = 100)
    private String contentType;

    @Setter
    @Column(name = "size_bytes" , nullable = false)
    private Long sizeBytes;

    @CreationTimestamp
    @Column(name = "created_at" , nullable = false , updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at" , nullable = false)
    private LocalDateTime updatedAt;





}
