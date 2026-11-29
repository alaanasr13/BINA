package backend.controller;

import com.jayway.jsonpath.JsonPath;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import java.util.UUID;

import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class ProjectOwnershipIntegrationTest {

    private static final String PASSWORD = "Str0ngPassw0rd";
    private static final String PROJECT_NOT_FOUND = "PROJECT_NOT_FOUND";

    @Container
    @ServiceConnection
    static final MySQLContainer mysql = new MySQLContainer("mysql:8.4");

    @Autowired
    private MockMvc mockMvc;

    private TestUser alice;
    private TestUser bob;

    @BeforeEach
    void createUsers() throws Exception {
        alice = registerAndLogin();
        bob = registerAndLogin();
    }

    @Test
    void createProject_setsCurrentUserAsOwner() throws Exception {
        createProject(alice, "Alice Villa")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ownerId").value(alice.getId()));
    }

    @Test
    void listProjects_returnsOnlyCurrentUsersProjects() throws Exception {
        createProject(alice, "Alice Villa");
        createProject(alice, "Alice Tower");
        createProject(bob, "Bob Mall");

        mockMvc.perform(as(alice, get("/projects")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[*].ownerId", everyItem(is(alice.getId().intValue()))));
    }

    @Test
    void listProjects_isPagedAndSortedNewestFirstByDefault() throws Exception {
        createProject(alice, "First");
        createProject(alice, "Second");
        createProject(alice, "Third");

        mockMvc.perform(as(alice, get("/projects").param("size", "2")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(2))
                .andExpect(jsonPath("$.content[0].name").value("Third"))
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(2))
                .andExpect(jsonPath("$.totalElements").value(3))
                .andExpect(jsonPath("$.totalPages").value(2));
    }

    @Test
    void listProjects_supportsCustomSort() throws Exception {
        createProject(alice, "Bravo");
        createProject(alice, "Alpha");

        mockMvc.perform(as(alice, get("/projects").param("sort", "name,asc")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].name").value("Alpha"))
                .andExpect(jsonPath("$.content[1].name").value("Bravo"));
    }

    @Test
    void listProjects_rejectsUnknownSortProperty() throws Exception {
        mockMvc.perform(as(alice, get("/projects").param("sort", "passwordHash")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_SORT_PROPERTY"));
    }

    @Test
    void ownerCanReadOwnProject() throws Exception {
        long projectId = createProjectId(alice);

        mockMvc.perform(as(alice, get("/projects/{id}", projectId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(projectId));
    }

    @Test
    void otherUserCannotReadProject() throws Exception {
        long projectId = createProjectId(alice);

        expectNotFound(mockMvc.perform(as(bob, get("/projects/{id}", projectId))));
    }

    @Test
    void otherUserCannotUpdateProject() throws Exception {
        long projectId = createProjectId(alice);

        expectNotFound(mockMvc.perform(as(bob, put("/projects/{id}", projectId))
                .contentType(MediaType.APPLICATION_JSON)
                .content(projectJson("Hijacked"))));
    }

    @Test
    void otherUserCannotArchiveProject() throws Exception {
        long projectId = createProjectId(alice);

        expectNotFound(mockMvc.perform(as(bob, patch("/projects/{id}/archive", projectId))));
    }

    @Test
    void otherUserCannotChangeProjectStatus() throws Exception {
        long projectId = createProjectId(alice);

        expectNotFound(mockMvc.perform(as(bob, patch("/projects/{id}/status", projectId)
                .param("status", "COMPLETED"))));
    }

    @Test
    void otherUserCannotDuplicateProject() throws Exception {
        long projectId = createProjectId(alice);

        expectNotFound(mockMvc.perform(as(bob, post("/projects/{id}/duplicate", projectId))));
    }

    @Test
    void otherUserCannotDeleteProject() throws Exception {
        long projectId = createProjectId(alice);

        expectNotFound(mockMvc.perform(as(bob, delete("/projects/{id}", projectId))));

        mockMvc.perform(as(alice, get("/projects/{id}", projectId))).andExpect(status().isOk());
    }

    @Test
    void duplicateKeepsTheSameOwner() throws Exception {
        long projectId = createProjectId(alice);

        mockMvc.perform(as(alice, post("/projects/{id}/duplicate", projectId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ownerId").value(alice.getId()));
    }

    private void expectNotFound(ResultActions result) throws Exception {
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(PROJECT_NOT_FOUND));
    }

    private long createProjectId(TestUser owner) throws Exception {
        String body = createProject(owner, "Project " + UUID.randomUUID())
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }

    private ResultActions createProject(TestUser owner, String name) throws Exception {
        return mockMvc.perform(as(owner, post("/projects"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(projectJson(name)));
    }

    private static String projectJson(String name) {
        return """
                {"name": "%s", "type": "Residential", "city": "Cairo"}
                """.formatted(name);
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

        Long id = ((Number) JsonPath.read(registered, "$.id")).longValue();
        return new TestUser(id, JsonPath.read(loggedIn, "$.accessToken"));
    }

    private static MockHttpServletRequestBuilder as(TestUser user, MockHttpServletRequestBuilder request) {
        return request.header(HttpHeaders.AUTHORIZATION, "Bearer " + user.getAccessToken());
    }

    @Getter
    @RequiredArgsConstructor
    private static class TestUser {

        private final Long id;
        private final String accessToken;
    }
}
