package backend.service;

import java.io.IOException;
import java.io.InputStream;

public interface FileStorageService {

    String store(InputStream content) throws IOException;

    InputStream retrieve(String storageKey) throws IOException;

    void delete(String storageKey) throws IOException;
}
