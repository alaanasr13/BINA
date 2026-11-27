package backend.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import org.junit.jupiter.api.Assumptions;
import org.mockito.MockedStatic;
import static org.mockito.Mockito.mockStatic;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LocalFileStorageServiceTest {

    @TempDir
    Path directory;

    @Test
    void storePreservesBytesAndGeneratesUniqueKeys() throws Exception {
        FileStorageService storage = new LocalFileStorageService(directory.toString());
        byte[] bytes = {0, 1, -1, 10, 13};
        String first = storage.store(new ByteArrayInputStream(bytes));
        String second = storage.store(new ByteArrayInputStream(bytes));
        assertThat(first).isNotEqualTo(second);
        try (InputStream content = storage.retrieve(first)) {
            assertThat(content.readAllBytes()).isEqualTo(bytes);
        }
        storage.delete(first);
        storage.delete(first);
        assertThatThrownBy(() -> storage.retrieve(first)).isInstanceOf(IOException.class);
        assertThat(Files.exists(directory.resolve(second))).isTrue();
    }

    @Test
    void rejectsInvalidKeys() throws Exception {
        FileStorageService storage = new LocalFileStorageService(directory.toString());
        for (String key : new String[]{"../outside", "/absolute", "C:\\absolute", "", "filename.pdf"}) {
            assertThatThrownBy(() -> storage.retrieve(key)).isInstanceOf(IllegalArgumentException.class);
            assertThatThrownBy(() -> storage.delete(key)).isInstanceOf(IllegalArgumentException.class);
        }
    }

    @Test
    void failedWriteRemovesPartialFile() throws Exception {
        FileStorageService storage = new LocalFileStorageService(directory.toString());
        InputStream broken = new InputStream() {
            private int remaining = 10;

            @Override
            public int read() throws IOException {
                if (remaining-- > 0) {
                    return 1;
                }
                throw new IOException("Read failed");
            }
        };
        assertThatThrownBy(() -> storage.store(broken)).isInstanceOf(IOException.class);
        try (var files = Files.list(directory)) {
            assertThat(files.count()).isZero();
        }
    }

    @Test
    void rejectsFileAsRoot() throws Exception {
        Path file = Files.createFile(directory.resolve("file"));
        assertThatThrownBy(() -> new LocalFileStorageService(file.toString())).isInstanceOf(IOException.class);
    }
    @Test
    void rejectsDirectoriesWithoutDeletingThem() throws Exception {
        FileStorageService storage = new LocalFileStorageService(directory.toString());
        String key = UUID.randomUUID().toString();
        Path entry = Files.createDirectory(directory.resolve(key));
        assertThatThrownBy(() -> storage.retrieve(key)).isInstanceOf(IOException.class);
        assertThatThrownBy(() -> storage.delete(key)).isInstanceOf(IOException.class);
        assertThat(Files.isDirectory(entry)).isTrue();
    }

    @Test
    void invalidKeysCannotReadOrDeleteOutsideFiles() throws Exception {
        Path outside = Files.writeString(directory.resolve("outside"), "unchanged");
        FileStorageService storage = new LocalFileStorageService(directory.resolve("storage").toString());
        for (String key : new String[]{"../outside", outside.toString(), "..\\outside", null}) {
            assertThatThrownBy(() -> storage.retrieve(key)).isInstanceOf(IllegalArgumentException.class);
            assertThatThrownBy(() -> storage.delete(key)).isInstanceOf(IllegalArgumentException.class);
        }
        assertThat(Files.readString(outside)).isEqualTo("unchanged");
    }

    @Test
    void rejectsSymbolicLinkToOutsideFile() throws Exception {
        Path outside = Files.writeString(directory.resolve("outside"), "unchanged");
        Path root = directory.resolve("storage");
        FileStorageService storage = new LocalFileStorageService(root.toString());
        String key = UUID.randomUUID().toString();
        createSymbolicLink(root.resolve(key), outside);
        assertThatThrownBy(() -> storage.retrieve(key)).isInstanceOf(IOException.class);
        assertThatThrownBy(() -> storage.delete(key)).isInstanceOf(IOException.class);
        assertThat(Files.readString(outside)).isEqualTo("unchanged");
    }

    @Test
    void rejectsSymbolicLinkAsStorageRoot() throws Exception {
        Path outside = Files.createDirectory(directory.resolve("outside"));
        Path link = directory.resolve("link");
        createSymbolicLink(link, outside);
        assertThatThrownBy(() -> new LocalFileStorageService(link.toString())).isInstanceOf(IOException.class);
    }

    @Test
    void rejectsSymbolicLinkInStorageRootAncestors() throws Exception {
        Path outside = Files.createDirectory(directory.resolve("outside"));
        Path link = directory.resolve("link");
        createSymbolicLink(link, outside);
        assertThatThrownBy(() -> new LocalFileStorageService(link.resolve("nested").toString()))
                .isInstanceOf(IOException.class);
        assertThat(Files.exists(outside.resolve("nested"))).isFalse();
    }

    @Test
    void existingFileCannotBeOverwrittenOnKeyCollision() throws Exception {
        FileStorageService storage = new LocalFileStorageService(directory.toString());
        UUID id = UUID.randomUUID();
        Path existing = Files.writeString(directory.resolve(id.toString()), "original");
        try (MockedStatic<UUID> uuids = mockStatic(UUID.class)) {
            uuids.when(UUID::randomUUID).thenReturn(id);
            assertThatThrownBy(() -> storage.store(new ByteArrayInputStream(new byte[]{1})))
                    .isInstanceOf(java.nio.file.FileAlreadyExistsException.class);
        }
        assertThat(Files.readString(existing)).isEqualTo("original");
    }

    private void createSymbolicLink(Path link, Path target) throws IOException {
        try {
            Files.createSymbolicLink(link, target);
        } catch (UnsupportedOperationException | SecurityException | java.nio.file.FileSystemException failure) {
            Assumptions.abort("Symbolic link creation unsupported or restricted: " + failure.getMessage());
        }
    }
}
