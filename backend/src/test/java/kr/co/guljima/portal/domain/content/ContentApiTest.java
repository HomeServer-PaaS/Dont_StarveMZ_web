package kr.co.guljima.portal.domain.content;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import kr.co.guljima.portal.H2ApiTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

@H2ApiTest
class ContentApiTest {
    private static final String VALID = """
        {"schemaVersion": 1, "eligibility": ["<대상 조건>"]}""";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void clearContents() {
        jdbcTemplate.update("DELETE FROM content");
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "{}",
        "{\"schemaVersion\": 2, \"eligibility\": {\"changed\": \"shape\"}}",
        "{\"schemaVersion\": 1, \"eligibility\": {\"wrong\": \"shape\"}}",
        "{\"schemaVersion\": 1, \"period\": \"wrong shape\"}",
        "{\"schemaVersion\": \"unknown\"}"
    })
    void unusableDetailsAffectOnlyTheirOwnContent(String unusable) throws Exception {
        insert(1, unusable);
        insert(2, VALID);

        mockMvc.perform(get("/api/public/contents"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(2)))
            .andExpect(jsonPath("$[0].contentId").value(2))
            .andExpect(jsonPath("$[0].details.schemaVersion").value(1))
            .andExpect(jsonPath("$[0].details.eligibility", contains("<대상 조건>")))
            .andExpect(jsonPath("$[1].contentId").value(1))
            .andExpect(jsonPath("$[1].body").value("<본문 1>"))
            .andExpect(jsonPath("$[1].details", nullValue()));

        mockMvc.perform(get("/api/public/contents/1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.body").value("<본문 1>"))
            .andExpect(jsonPath("$.details", nullValue()));
    }

    @Test
    void nullItemsAreDroppedAndTheRestIsKept() throws Exception {
        insert(1, """
            {
              "schemaVersion": 1,
              "eligibility": [null, "<대상 조건>"],
              "benefits": [null, {"label": "<항목>", "value": "<값>"}],
              "application": {"method": null, "steps": ["<단계>", null]}
            }""");

        mockMvc.perform(get("/api/public/contents/1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.details.eligibility", contains("<대상 조건>")))
            .andExpect(jsonPath("$.details.benefits", hasSize(1)))
            .andExpect(jsonPath("$.details.benefits[0].label").value("<항목>"))
            .andExpect(jsonPath("$.details.application.steps", contains("<단계>")));
    }

    private void insert(long id, String details) {
        jdbcTemplate.update("""
            INSERT INTO content (content_id, source_code, source_item_id, title, category, summary,
                                 body, details, is_published, updated_at)
            VALUES (?, 'TEST', ?, '<제목>', '금융', '<요약>', ?, ? FORMAT JSON, TRUE,
                    TIMESTAMP '2026-01-01 00:00:00')
            """, id, "item-" + id, "<본문 " + id + ">", details);
    }
}
