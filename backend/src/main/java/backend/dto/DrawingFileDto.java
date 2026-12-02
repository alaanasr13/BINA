package backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.core.io.Resource;

@Getter
@AllArgsConstructor
public class DrawingFileDto {

    private Resource content;
    private String fileName;
    private String contentType;
}
