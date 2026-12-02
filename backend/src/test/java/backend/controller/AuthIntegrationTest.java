package backend.controller;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class AuthIntegrationTest {

    private static final String PASSWORD = "Str0ngPassw0rd";

    @Container
    @ServiceConnection
    static final MySQLContainer mysql = new MySQLContainer("mysql:8.4");

    @Autowired
    private MockMvc mockMvc;

    @Test
    void register_createsUserWithoutExposingPassword() throws Exception {
        String email = uniqueEmail();

        register(email)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("USER"))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void register_rejectsDuplicateEmailIgnoringCase() throws Exception {
        String email = uniqueEmail();
        register(email).andExpect(status().isCreated());

        register(email.toUpperCase())
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_REGISTERED"));
    }

    @Test
    void register_rejectsInvalidPayload() throws Exception {
        postJson("/auth/register", """
                {"fullName": "", "email": "not-an-email", "password": "short"}
                """)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors.length()").value(3));
    }

    @Test
    void login_returnsBearerTokens() throws Exception {
        String email = registerUser();

        login(email, PASSWORD)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isString())
                .andExpect(jsonPath("$.refreshToken").isString())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.accessTokenExpiresAt").exists());
    }

    @Test
    void login_rejectsWrongPassword() throws Exception {
        String email = registerUser();

        login(email, "WrongPassword1")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void login_rejectsUnknownEmail() throws Exception {
        login(uniqueEmail(), PASSWORD).andExpect(status().isUnauthorized());
    }

    @Test
    void protectedEndpoints_requireAuthentication() throws Exception {
        mockMvc.perform(get("/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
        mockMvc.perform(get("/projects")).andExpect(status().isUnauthorized());
    }

    @Test
    void protectedEndpoint_rejectsMalformedToken() throws Exception {
        mockMvc.perform(get("/users/me").header(HttpHeaders.AUTHORIZATION, "Bearer not.a.jwt"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void basicAuth_isNoLongerAccepted() throws Exception {
        String email = registerUser();

        mockMvc.perform(get("/users/me").with(httpBasic(email, PASSWORD)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void accessToken_authenticatesCurrentUser() throws Exception {
        String email = registerUser();
        String accessToken = field(login(email, PASSWORD), "accessToken");

        mockMvc.perform(get("/users/me").header(HttpHeaders.AUTHORIZATION, bearer(accessToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
    }

    @Test
    void refresh_rotatesRefreshToken() throws Exception {
        String email = registerUser();
        String refreshToken = field(login(email, PASSWORD), "refreshToken");

        ResultActions refreshed = refresh(refreshToken).andExpect(status().isOk());
        String newRefreshToken = field(refreshed, "refreshToken");

        assertThat(newRefreshToken).isNotEqualTo(refreshToken);
        mockMvc.perform(get("/users/me").header(HttpHeaders.AUTHORIZATION, bearer(field(refreshed, "accessToken"))))
                .andExpect(status().isOk());
    }

    @Test
    void refresh_reusingRotatedTokenRevokesAllSessions() throws Exception {
        String email = registerUser();
        String originalToken = field(login(email, PASSWORD), "refreshToken");
        String rotatedToken = field(refresh(originalToken).andExpect(status().isOk()), "refreshToken");

        refresh(originalToken).andExpect(status().isUnauthorized());

        refresh(rotatedToken).andExpect(status().isUnauthorized());
    }

    @Test
    void refresh_rejectsUnknownToken() throws Exception {
        refresh("unknown-token")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_REFRESH_TOKEN"));
    }

    @Test
    void logout_revokesRefreshToken() throws Exception {
        String email = registerUser();
        String refreshToken = field(login(email, PASSWORD), "refreshToken");

        postJson("/auth/logout", refreshTokenBody(refreshToken)).andExpect(status().isNoContent());

        refresh(refreshToken).andExpect(status().isUnauthorized());
    }

    private String registerUser() throws Exception {
        String email = uniqueEmail();
        register(email).andExpect(status().isCreated());
        return email;
    }

    private ResultActions register(String email) throws Exception {
        return postJson("/auth/register", """
                {"fullName": "Test Engineer", "email": "%s", "password": "%s"}
                """.formatted(email, PASSWORD));
    }

    private ResultActions login(String email, String password) throws Exception {
        return postJson("/auth/login", """
                {"email": "%s", "password": "%s"}
                """.formatted(email, password));
    }

    private ResultActions refresh(String refreshToken) throws Exception {
        return postJson("/auth/refresh", refreshTokenBody(refreshToken));
    }

    private ResultActions postJson(String path, String body) throws Exception {
        return mockMvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private static String refreshTokenBody(String refreshToken) {
        return """
                {"refreshToken": "%s"}
                """.formatted(refreshToken);
    }

    private static String field(ResultActions result, String name) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$." + name);
    }

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    private static String uniqueEmail() {
        return "engineer-" + UUID.randomUUID() + "@bina.test";
    }
}
