package backend.config;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;
import org.springframework.validation.annotation.Validated;

import java.nio.file.Path;

@Getter
@Setter
@Validated
@ConfigurationProperties(prefix = "bina.storage")
public class StorageProperties {

    @NotNull
    private Path localRoot;

    @NotNull
    private DataSize maxFileSize;
}
