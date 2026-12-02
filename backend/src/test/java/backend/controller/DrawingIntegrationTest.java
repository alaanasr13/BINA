package backend.controller;

import backend.repository.DrawingRepository;
import com.jayway.jsonpath.JsonPath;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class DrawingIntegrationTest {

    private static final String PASSWORD = "Str0ngPassw0rd";
    private static final int MAX_FILE_SIZE_KB = 20;

    @Container
    @ServiceConnection
    static final MySQLContainer mysql = new MySQLContainer("mysql:8.4");

    @TempDir
    static Path storageRoot;

    @DynamicPropertySource
    static void storageProperties(DynamicPropertyRegistry registry) {
        registry.add("bina.storage.local-root", () -> storageRoot.toString());
        registry.add("bina.storage.max-file-size", () -> MAX_FILE_SIZE_KB + "KB");
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DrawingRepository drawingRepository;

    private TestUser alice;
    private TestUser bob;
    private long aliceProjectId;

    @BeforeEach
    void setUp() throws Exception {
        alice = registerAndLogin();
        bob = registerAndLogin();
        aliceProjectId = createProject(alice);
    }

    @Test
    void upload_storesFileAndReturnsMetadata() throws Exception {
        byte[] pdf = pdf(3);

        String body = mockMvc.perform(as(alice, upload(aliceProjectId, pdfFile("Ground_Floor_Plan.pdf", pdf))
                        .param("floorLevel", "Ground")
                        .param("measurementUnit", "CM")
                        .param("notes", "Ignore the side notes table")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.projectId").value(aliceProjectId))
                .andExpect(jsonPath("$.originalFileName").value("Ground_Floor_Plan.pdf"))
                .andExpect(jsonPath("$.contentType").value("application/pdf"))
                .andExpect(jsonPath("$.sizeBytes").value(pdf.length))
                .andExpect(jsonPath("$.pageCount").value(3))
                .andExpect(jsonPath("$.floorLevel").value("Ground"))
                .andExpect(jsonPath("$.measurementUnit").value("CM"))
                .andExpect(jsonPath("$.notes").value("Ignore the side notes table"))
                .andExpect(jsonPath("$.status").value("UPLOADED"))
                .andReturn().getResponse().getContentAsString();

        assertThat(Files.readAllBytes(storedFile(idOf(body)))).isEqualTo(pdf);
    }

    @Test
    void upload_rejectsNonPdfExtension() throws Exception {
        mockMvc.perform(as(alice, upload(aliceProjectId, pdfFile("plan.png", pdf(1)))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_FORMAT"));
    }

    @Test
    void upload_rejectsRenamedFileThatIsNotPdf() throws Exception {
        byte[] notPdf = "MZ this is not a pdf".getBytes(StandardCharsets.US_ASCII);

        mockMvc.perform(as(alice, upload(aliceProjectId, pdfFile("plan.pdf", notPdf))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_FORMAT"));
    }

    @Test
    void upload_rejectsCorruptedPdf() throws Exception {
        byte[] broken = "%PDF-1.7 this file was cut off".getBytes(StandardCharsets.US_ASCII);

        mockMvc.perform(as(alice, upload(aliceProjectId, pdfFile("plan.pdf", broken))))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("CORRUPTED_FILE"));
    }

    @Test
    void upload_rejectsEmptyFile() throws Exception {
        mockMvc.perform(as(alice, upload(aliceProjectId, pdfFile("plan.pdf", new byte[0]))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("EMPTY_FILE"));
    }

    @Test
    void upload_rejectsFileOverTheSizeLimit() throws Exception {
        byte[] tooLarge = new byte[(MAX_FILE_SIZE_KB + 1) * 1024];

        mockMvc.perform(as(alice, upload(aliceProjectId, pdfFile("plan.pdf", tooLarge))))
                .andExpect(status().isContentTooLarge())
                .andExpect(jsonPath("$.code").value("FILE_TOO_LARGE"));
    }

    @Test
    void upload_validatesNotesLength() throws Exception {
        mockMvc.perform(as(alice, upload(aliceProjectId, pdfFile("plan.pdf", pdf(1)))
                        .param("notes", "x".repeat(1001))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors[0].field").value("notes"));
    }

    @Test
    void upload_toAnotherUsersProject_returnsProjectNotFound() throws Exception {
        mockMvc.perform(as(bob, upload(aliceProjectId, pdfFile("plan.pdf", pdf(1)))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PROJECT_NOT_FOUND"));
    }

    @Test
    void listDrawings_returnsOnlyThisProjectsDrawings() throws Exception {
        uploadDrawing(alice, aliceProjectId, "b-first-floor.pdf");
        uploadDrawing(alice, aliceProjectId, "a-ground-floor.pdf");
        uploadDrawing(alice, createProject(alice), "other-project.pdf");

        mockMvc.perform(as(alice, get("/projects/{id}/drawings", aliceProjectId).param("sort", "originalFileName,asc")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[0].originalFileName").value("a-ground-floor.pdf"))
                .andExpect(jsonPath("$.content[1].originalFileName").value("b-first-floor.pdf"));
    }

    @Test
    void listDrawings_rejectsUnknownSortProperty() throws Exception {
        mockMvc.perform(as(alice, get("/projects/{id}/drawings", aliceProjectId).param("sort", "storageKey")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_SORT_PROPERTY"));
    }

    @Test
    void getDrawing_returnsMetadata() throws Exception {
        long drawingId = uploadDrawing(alice, aliceProjectId, "plan.pdf");

        mockMvc.perform(as(alice, get("/drawings/{id}", drawingId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(drawingId))
                .andExpect(jsonPath("$.pageCount").value(1));
    }

    @Test
    void downloadDrawing_returnsOriginalFile() throws Exception {
        byte[] pdf = pdf(2);
        String body = mockMvc.perform(as(alice, upload(aliceProjectId, pdfFile("مسقط الدور الأرضي.pdf", pdf))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        mockMvc.perform(as(alice, get("/drawings/{id}/file", idOf(body))))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("attachment")))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("filename*=UTF-8''")))
                .andExpect(content().bytes(pdf));
    }

    @Test
    void anotherUsersDrawing_returnsDrawingNotFound() throws Exception {
        long drawingId = uploadDrawing(alice, aliceProjectId, "plan.pdf");

        mockMvc.perform(as(bob, get("/drawings/{id}", drawingId)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("DRAWING_NOT_FOUND"));
        mockMvc.perform(as(bob, get("/drawings/{id}/file", drawingId)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("DRAWING_NOT_FOUND"));
        mockMvc.perform(as(bob, delete("/drawings/{id}", drawingId)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("DRAWING_NOT_FOUND"));
        mockMvc.perform(as(bob, get("/projects/{id}/drawings", aliceProjectId)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PROJECT_NOT_FOUND"));
    }

    @Test
    void deleteDrawing_removesRecordAndFile() throws Exception {
        long drawingId = uploadDrawing(alice, aliceProjectId, "plan.pdf");
        Path file = storedFile(drawingId);

        mockMvc.perform(as(alice, delete("/drawings/{id}", drawingId)))
                .andExpect(status().isNoContent());

        mockMvc.perform(as(alice, get("/drawings/{id}", drawingId)))
                .andExpect(status().isNotFound());
        assertThat(file).doesNotExist();
    }

    @Test
    void deleteProject_removesItsDrawingFiles() throws Exception {
        long drawingId = uploadDrawing(alice, aliceProjectId, "plan.pdf");
        Path file = storedFile(drawingId);

        mockMvc.perform(as(alice, delete("/projects/{id}", aliceProjectId)))
                .andExpect(status().isNoContent());

        assertThat(drawingRepository.findById(drawingId)).isEmpty();
        assertThat(file).doesNotExist();
    }

    @Test
    void drawings_requireAuthentication() throws Exception {
        mockMvc.perform(upload(aliceProjectId, pdfFile("plan.pdf", pdf(1))))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/drawings/{id}", 1L))
                .andExpect(status().isUnauthorized());
    }

    private long uploadDrawing(TestUser user, long projectId, String fileName) throws Exception {
        String body = mockMvc.perform(as(user, upload(projectId, pdfFile(fileName, pdf(1)))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return idOf(body);
    }

    private Path storedFile(long drawingId) {
        String storageKey = drawingRepository.findById(drawingId).orElseThrow().getStorageKey();
        return storageRoot.resolve(storageKey);
    }

    private static MockMultipartHttpServletRequestBuilder upload(long projectId, MockMultipartFile file) {
        return multipart("/projects/{id}/drawings", projectId).file(file);
    }

    private static MockMultipartFile pdfFile(String fileName, byte[] content) {
        return new MockMultipartFile("file", fileName, MediaType.APPLICATION_PDF_VALUE, content);
    }

    private static byte[] pdf(int pages) throws IOException {
        try (PDDocument document = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            for (int page = 0; page < pages; page++) {
                document.addPage(new PDPage());
            }
            document.save(out);
            return out.toByteArray();
        }
    }

    private static long idOf(String body) {
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }

    private long createProject(TestUser owner) throws Exception {
        String body = mockMvc.perform(as(owner, post("/projects"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Project %s", "type": "Residential", "city": "Cairo"}
                                """.formatted(UUID.randomUUID())))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return idOf(body);
    }

    private TestUser registerAndLogin() throws Exception {
        String email = "engineer-" + UUID.randomUUID() + "@bina.test";
        String registered = mockMvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON).content("""
                        {"fullName": "Test Engineer", "email": "%s", "password": "%s"}
                        """.formatted(email, PASSWORD)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        String loggedIn = mockMvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
                        {"email": "%s", "password": "%s"}
                        """.formatted(email, PASSWORD)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        return new TestUser(idOf(registered), JsonPath.read(loggedIn, "$.accessToken"));
    }

    private static <B extends AbstractMockHttpServletRequestBuilder<B>> B as(TestUser user, B request) {
        return request.header(HttpHeaders.AUTHORIZATION, "Bearer " + user.getAccessToken());
    }

    @Getter
    @RequiredArgsConstructor
    private static class TestUser {

        private final Long id;
        private final String accessToken;
    }
}
