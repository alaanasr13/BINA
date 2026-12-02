package backend.dto;


import backend.entity.ProjectStatus;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class ProjectResponseDto {


    private Long id;
    private Long ownerId;
    private String name;
    private String type;
    private String city;
    private String coverImageUrl;
    private ProjectStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Integer numberOfFloors;
    private BigDecimal builtUpArea;
    private String address;
    private String client;
    private String notes;
    private LocalDate startDate;
    private LocalDate expectedFinishDate;



}
