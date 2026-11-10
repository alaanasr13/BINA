package backend.controller;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class AuthHttpErrorStatusTest {

    @Container
    @ServiceConnection
    static final MySQLContainer mysql = new MySQLContainer("mysql:8.4");

    private final HttpClient httpClient = HttpClient.newHttpClient();

    @LocalServerPort
    private int port;

    @Test
    void duplicateRegistration_returnsConflictOverHttp() throws Exception {
        String body = """
                {"fullName": "Test Engineer", "email": "%s", "password": "Str0ngPassw0rd"}
                """.formatted("engineer-" + UUID.randomUUID() + "@bina.test");

        assertThat(postJson("/auth/register", body).statusCode()).isEqualTo(201);
        assertThat(postJson("/auth/register", body).statusCode()).isEqualTo(409);
    }

    @Test
    void invalidPayload_returnsBadRequestOverHttp() throws Exception {
        HttpResponse<String> response = postJson("/auth/register", """
                {"fullName": "", "email": "invalid", "password": "short"}
                """);

        assertThat(response.statusCode()).isEqualTo(400);
    }

    private HttpResponse<String> postJson(String path, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
    }
}
