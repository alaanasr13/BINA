package backend.controller;

import backend.entity.MaterialEntity;
import backend.entity.MaterialPriceEntity;
import backend.repository.MaterialPriceRepository;
import backend.repository.MaterialRepository;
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

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class ReferenceDataIntegrationTest {

    private static final String PASSWORD = "Str0ngPassw0rd";
    private static final long MISSING_MATERIAL_ID = 999_999L;
    private static final int SEEDED_MATERIALS = 12;

    @Container
    @ServiceConnection
    static final MySQLContainer mysql = new MySQLContainer("mysql:8.4");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private MaterialRepository materialRepository;

    @Autowired
    private MaterialPriceRepository priceRepository;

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
    void listMaterials_returnsSeededCatalogSortedByName() throws Exception {
        mockMvc.perform(authenticated(get("/materials")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(SEEDED_MATERIALS))
                .andExpect(jsonPath("$.content[0].name").value("Building sand"))
                .andExpect(jsonPath("$.content[0].unit").value("M3"));
    }

    @Test
    void listMaterials_filtersByCategory() throws Exception {
        mockMvc.perform(authenticated(get("/materials").param("category", "TILE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(3))
                .andExpect(jsonPath("$.content[*].category", everyItem(is("TILE"))));
    }

    @Test
    void listMaterials_searchesByNameOrCode() throws Exception {
        mockMvc.perform(authenticated(get("/materials").param("search", "porcelain")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].code",
                        containsInAnyOrder("PORCELAIN_TILE_60", "PORCELAIN_TILE_120X60")));
    }

    @Test
    void listMaterials_rejectsUnknownSortProperty() throws Exception {
        mockMvc.perform(authenticated(get("/materials").param("sort", "description")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_SORT_PROPERTY"));
    }

    @Test
    void getMaterial_includesCurrentPriceAndCarbonFactor() throws Exception {
        mockMvc.perform(authenticated(get("/materials/{id}", materialId("CEMENT_BAG"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("CEMENT_BAG"))
                .andExpect(jsonPath("$.unit").value("BAG"))
                .andExpect(jsonPath("$.currentPrice.unitPrice").value(250.0))
                .andExpect(jsonPath("$.currentPrice.currency").value("EGP"))
                .andExpect(jsonPath("$.currentPrice.current").value(true))
                .andExpect(jsonPath("$.currentCarbonFactor.factor").value(45.6))
                .andExpect(jsonPath("$.currentCarbonFactor.unit").value("BAG"));
    }

    @Test
    void unknownMaterial_returnsMaterialNotFound() throws Exception {
        mockMvc.perform(authenticated(get("/materials/{id}", MISSING_MATERIAL_ID)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("MATERIAL_NOT_FOUND"));
        mockMvc.perform(authenticated(get("/materials/{id}/prices", MISSING_MATERIAL_ID)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("MATERIAL_NOT_FOUND"));
        mockMvc.perform(authenticated(get("/materials/{id}/alternatives", MISSING_MATERIAL_ID)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("MATERIAL_NOT_FOUND"));
    }

    @Test
    void prices_areNewestFirstWithCurrentFlag() throws Exception {
        mockMvc.perform(authenticated(get("/materials/{id}/prices", materialId("CEMENT_BAG"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].unitPrice").value(250.0))
                .andExpect(jsonPath("$[0].current").value(true))
                .andExpect(jsonPath("$[1].unitPrice").value(220.0))
                .andExpect(jsonPath("$[1].current").value(false));
    }

    @Test
    void futurePrice_isListedButNotCurrent() throws Exception {
        MaterialEntity sand = materialRepository.findByCode("SAND").orElseThrow();
        MaterialPriceEntity futurePrice = priceRepository.save(new MaterialPriceEntity(
                sand, new BigDecimal("999.00"), "EGP", "Announced increase", LocalDate.now().plusMonths(1)));

        try {
            mockMvc.perform(authenticated(get("/materials/{id}/prices", sand.getId())))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].unitPrice").value(999.0))
                    .andExpect(jsonPath("$[0].current").value(false))
                    .andExpect(jsonPath("$[1].unitPrice").value(500.0))
                    .andExpect(jsonPath("$[1].current").value(true));

            mockMvc.perform(authenticated(get("/materials/{id}", sand.getId())))
                    .andExpect(jsonPath("$.currentPrice.unitPrice").value(500.0));
        } finally {
            priceRepository.delete(futurePrice);
        }
    }

    @Test
    void carbonFactors_includeDataSource() throws Exception {
        mockMvc.perform(authenticated(get("/materials/{id}/carbon-factors", materialId("PORCELAIN_TILE_60"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].factor").value(5.0))
                .andExpect(jsonPath("$[0].unit").value("M2"))
                .andExpect(jsonPath("$[0].dataSource").isString())
                .andExpect(jsonPath("$[0].current").value(true));
    }

    @Test
    void alternatives_returnCompatibleMaterials() throws Exception {
        mockMvc.perform(authenticated(get("/materials/{id}/alternatives", materialId("CERAMIC_TILE_60"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].code", containsInAnyOrder("PORCELAIN_TILE_60", "MARBLE_SLAB")))
                .andExpect(jsonPath("$[*].unit", everyItem(is("M2"))));
    }

    @Test
    void constructionRules_filterByClassification() throws Exception {
        mockMvc.perform(authenticated(get("/construction-rules").param("classification", "BRICK_WALL_25CM")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[*].materialCode", containsInAnyOrder("RED_BRICK", "CEMENT_BAG", "SAND")))
                .andExpect(jsonPath("$[*].elementType", everyItem(is("WALL"))))
                .andExpect(jsonPath("$[*].measure", everyItem(is("AREA"))))
                .andExpect(jsonPath("$[*].deductOpenings", everyItem(is(true))));
    }

    @Test
    void constructionRules_filterByElementType() throws Exception {
        mockMvc.perform(authenticated(get("/construction-rules").param("elementType", "SLAB")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].materialCode", containsInAnyOrder("READY_MIX_CONCRETE", "STEEL_REBAR")))
                .andExpect(jsonPath("$[*].measure", everyItem(is("VOLUME"))));
    }

    @Test
    void tileTypes_reportDimensionsAndRotation() throws Exception {
        mockMvc.perform(authenticated(get("/tile-types")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].lengthMm").value(600))
                .andExpect(jsonPath("$[0].defaultGroutMm").value(3.0))
                .andExpect(jsonPath("$[0].rotatable").value(false))
                .andExpect(jsonPath("$[2].materialCode").value("PORCELAIN_TILE_120X60"))
                .andExpect(jsonPath("$[2].rotatable").value(true));
    }

    @Test
    void referenceData_requiresAuthentication() throws Exception {
        mockMvc.perform(get("/materials")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/construction-rules")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/tile-types")).andExpect(status().isUnauthorized());
    }

    private Long materialId(String code) {
        return materialRepository.findByCode(code).orElseThrow().getId();
    }

    private MockHttpServletRequestBuilder authenticated(MockHttpServletRequestBuilder request) {
        return request.header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken);
    }
}
