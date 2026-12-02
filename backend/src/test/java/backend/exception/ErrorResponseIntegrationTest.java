package backend.exception;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class ErrorResponseIntegrationTest {

    private static final String PASSWORD = "Str0ngPassw0rd";
    private static final long MISSING_PROJECT_ID = 999_999L;

    @Container
    @ServiceConnection
    static final MySQLContainer mysql = new MySQLContainer("mysql:8.4");

    @Autowired
    private MockMvc mockMvc;

    private String accessToken;

    @BeforeEach
    void logIn() throws Exception {
        String email = "engineer-" + UUID.randomUUID() + "@bina.test";
        mockMvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON).content("""
                {"fullName": "Test Engineer", "email": "%s", "password": "%s"}
                """.formatted(email, PASSWORD))).andExpect(status().isCreated());

        String body = mockMvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
                {"email": "%s", "password": "%s"}
                """.formatted(email, PASSWORD))).andReturn().getResponse().getContentAsString();
        accessToken = JsonPath.read(body, "$.accessToken");
    }

    @Test
    void missingProject_returnsProblemDetailWithCode() throws Exception {
        mockMvc.perform(authenticated(get("/projects/{id}", MISSING_PROJECT_ID)))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.title").value("Not Found"))
                .andExpect(jsonPath("$.detail").value("Project not found"))
                .andExpect(jsonPath("$.instance").value("/projects/" + MISSING_PROJECT_ID))
                .andExpect(jsonPath("$.code").value("PROJECT_NOT_FOUND"));
    }

    @Test
    void deletingMissingProject_returnsNotFoundCode() throws Exception {
        mockMvc.perform(authenticated(delete("/projects/{id}", MISSING_PROJECT_ID)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PROJECT_NOT_FOUND"));
    }

    @Test
    void invalidProjectPayload_listsFieldErrors() throws Exception {
        mockMvc.perform(authenticated(post("/projects")).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors[0].field").isString())
                .andExpect(jsonPath("$.errors[0].message").isString());
    }

    @Test
    void malformedJson_returnsBadRequestCode() throws Exception {
        mockMvc.perform(authenticated(post("/projects")).contentType(MediaType.APPLICATION_JSON).content("{not json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    @Test
    void unknownEnumValue_returnsBadRequestCode() throws Exception {
        mockMvc.perform(authenticated(get("/projects").param("status", "NOT_A_STATUS")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    @Test
    void missingRequiredParameter_returnsBadRequestCode() throws Exception {
        mockMvc.perform(authenticated(patch("/projects/{id}/status", MISSING_PROJECT_ID)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    @Test
    void unsupportedMethod_returnsMethodNotAllowedCode() throws Exception {
        mockMvc.perform(authenticated(patch("/projects")))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.code").value("METHOD_NOT_ALLOWED"));
    }

    @Test
    void unknownRoute_returnsNotFoundCode() throws Exception {
        mockMvc.perform(authenticated(get("/does-not-exist")))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void missingToken_returnsUnauthorizedProblemDetail() throws Exception {
        mockMvc.perform(get("/projects"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    private MockHttpServletRequestBuilder authenticated(MockHttpServletRequestBuilder request) {
        return request.header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken);
    }
}
