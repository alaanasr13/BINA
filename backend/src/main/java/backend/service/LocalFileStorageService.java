package backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.nio.file.NoSuchFileException;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.UUID;

@Service
public class LocalFileStorageService implements FileStorageService {

    private final Path root;

    public LocalFileStorageService(@Value("${bina.storage.root}") String storageRoot) throws IOException {
        root = Path.of(storageRoot).toAbsolutePath().normalize();
        verifyDirectoryChain();
        Files.createDirectories(root);
        verifyDirectoryChain();
    }

    @Override
    public String store(InputStream content) throws IOException {
        verifyDirectoryChain();
        String key = UUID.randomUUID().toString();
        Path target = root.resolve(key);
        OutputStream output = Files.newOutputStream(target, StandardOpenOption.CREATE_NEW,
                StandardOpenOption.WRITE, LinkOption.NOFOLLOW_LINKS);
        try (output) {
            content.transferTo(output);
        } catch (IOException | RuntimeException failure) {
            try {
                Files.deleteIfExists(target);
            } catch (IOException cleanupFailure) {
                failure.addSuppressed(cleanupFailure);
            }
            throw failure;
        }
        return key;
    }

    @Override
    public InputStream retrieve(String storageKey) throws IOException {
        Path target = resolve(storageKey);
        return Files.newInputStream(target, LinkOption.NOFOLLOW_LINKS);
    }

    @Override
    public void delete(String storageKey) throws IOException {
        Files.deleteIfExists(resolve(storageKey));
    }

    private Path resolve(String storageKey) throws IOException {
        if (storageKey == null || !storageKey.matches("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}")) {
            throw new IllegalArgumentException("Invalid storage key");
        }
        verifyDirectoryChain();
        Path target = root.resolve(storageKey);
        if (Files.isSymbolicLink(target)) {
            throw new IOException("Symbolic links are not permitted in file storage");
        }
        try {
            BasicFileAttributes attributes = Files.readAttributes(target, BasicFileAttributes.class,
                    LinkOption.NOFOLLOW_LINKS);
            if (!attributes.isRegularFile()) {
                throw new IOException("Storage entry must be a regular file");
            }
        } catch (NoSuchFileException missing) {
            return target;
        }
        return target;
    }

    private void verifyDirectoryChain() throws IOException {
        Path current = root.getRoot();
        for (Path part : root) {
            current = current.resolve(part);
            if (Files.isSymbolicLink(current)) {
                throw new IOException("Symbolic links are not permitted in the storage root");
            }
            if (Files.exists(current, LinkOption.NOFOLLOW_LINKS)
                    && !Files.isDirectory(current, LinkOption.NOFOLLOW_LINKS)) {
                throw new IOException("Storage root must be a directory");
            }
        }
    }
}