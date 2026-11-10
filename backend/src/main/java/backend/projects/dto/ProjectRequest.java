package backend.projects.dto;

import jakarta.validation.constraints.*;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;


@Getter
@Setter
public class ProjectRequest {



    @NotBlank
    @Size(max = 150)
    private String name;

    @NotBlank
    @Size(max = 50)
    private String type;

    @NotBlank
    @Size(max = 250)
    private String city;

    @Size(max = 2048)
    private String coverImageUrl;

    @Positive
    private Integer numberOfFloors;

    @Positive
    @Digits(integer = 10, fraction = 2)
    private BigDecimal builtUpArea;


    @Size(max = 250)
    private String address;


    @Size(max = 150)
    private String client;

    @Size(max = 2000)
    private String notes;

    private LocalDate startDate;
    private LocalDate expectedFinishDate;



    @AssertTrue(message = "Expected finish date must not precede start date")
    public boolean isDateRangeValid(){
        return startDate == null
                || expectedFinishDate == null
                || !expectedFinishDate.isBefore(startDate);
    }



}
