package backend.service;

import backend.config.StorageProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LocalFileStorageTest {

    private static final byte[] CONTENT = "drawing bytes".getBytes(StandardCharsets.UTF_8);

    @TempDir
    Path root;

    private LocalFileStorage storage;

    @BeforeEach
    void setUp() {
        StorageProperties properties = new StorageProperties();
        properties.setLocalRoot(root);
        storage = new LocalFileStorage(properties);
    }

    @Test
    void storeAndLoad_returnTheSameBytes() throws IOException {
        storage.store("drawings/1/plan.pdf", new ByteArrayInputStream(CONTENT));

        assertThat(root.resolve("drawings/1/plan.pdf")).exists();
        assertThat(storage.load("drawings/1/plan.pdf").getContentAsByteArray()).isEqualTo(CONTENT);
    }

    @Test
    void delete_removesTheFileAndIgnoresMissingFiles() {
        storage.store("drawings/1/plan.pdf", new ByteArrayInputStream(CONTENT));

        storage.delete("drawings/1/plan.pdf");
        storage.delete("drawings/1/plan.pdf");

        assertThat(root.resolve("drawings/1/plan.pdf")).doesNotExist();
    }

    @Test
    void load_failsWhenTheFileIsMissing() {
        assertThatThrownBy(() -> storage.load("drawings/1/missing.pdf"))
                .isInstanceOf(UncheckedIOException.class);
    }

    @Test
    void keysCannotEscapeTheStorageRoot() {
        assertThatThrownBy(() -> storage.store("../outside.pdf", new ByteArrayInputStream(CONTENT)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> storage.load("drawings/../../outside.pdf"))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
