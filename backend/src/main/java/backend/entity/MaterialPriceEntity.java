package backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "material_prices")
@Getter
@NoArgsConstructor
public class MaterialPriceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "material_id", nullable = false, updatable = false)
    private MaterialEntity material;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal unitPrice;

    @Column(nullable = false, length = 3, columnDefinition = "CHAR(3)")
    private String currency;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MeasurementUnit unit;

    @Column(nullable = false, length = 250)
    private String source;

    @Column(nullable = false)
    private LocalDate effectiveFrom;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public MaterialPriceEntity(
            MaterialEntity material,
            BigDecimal unitPrice,
            String currency,
            String source,
            LocalDate effectiveFrom
    ) {
        this.material = material;
        this.unitPrice = unitPrice;
        this.currency = currency;
        this.unit = material.getUnit();
        this.source = source;
        this.effectiveFrom = effectiveFrom;
    }

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
