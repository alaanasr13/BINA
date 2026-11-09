package backend.projects.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;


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
    private String location;

    @Size(max = 2048)
    private String coverImageUrl;



}
