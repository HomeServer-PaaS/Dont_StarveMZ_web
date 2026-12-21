package kr.co.guljima.portal.domain.content;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.junit.jupiter.api.Test;

class ContentDetailsTest {
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void deserializesTheVersionedDetailsContract() throws Exception {
        String json = """
            {
              "schemaVersion": 1,
              "eligibility": ["<대상 조건>"],
              "benefits": [{"label": "<항목>", "value": "<값>"}],
              "period": {"startDate": null, "endDate": null, "displayText": null},
              "conditions": ["<조건>"],
              "application": {"method": "<방법>", "steps": ["<단계>"]},
              "documents": ["<서류>"],
              "cautions": ["<유의사항>"]
            }
            """;

        ContentDetails details = objectMapper.readValue(json, ContentDetails.class);

        assertThat(details.schemaVersion()).isEqualTo(1);
        assertThat(details.eligibility()).containsExactly("<대상 조건>");
        assertThat(details.benefits()).containsExactly(
            new ContentDetails.Benefit("<항목>", "<값>")
        );
        assertThat(details.period().startDate()).isNull();
        assertThat(details.conditions()).containsExactly("<조건>");
        assertThat(details.application().steps()).containsExactly("<단계>");
        assertThat(details.documents()).containsExactly("<서류>");
        assertThat(details.cautions()).containsExactly("<유의사항>");
    }

    @Test
    void defaultsMissingCollectionsWithoutInventingASchemaVersion() throws Exception {
        ContentDetails details = objectMapper.readValue("{}", ContentDetails.class);

        assertThat(details.schemaVersion()).isNull();
        assertThat(details.eligibility()).isEmpty();
        assertThat(details.benefits()).isEmpty();
        assertThat(details.period()).isEqualTo(new ContentDetails.Period(null, null, null));
        assertThat(details.conditions()).isEmpty();
        assertThat(details.application()).isEqualTo(new ContentDetails.Application(null, List.of()));
        assertThat(details.documents()).isEmpty();
        assertThat(details.cautions()).isEmpty();
    }

    @Test
    void publicResponseAddsDetailsWithoutRemovingLegacyFields() throws Exception {
        ContentDetails details = new ContentDetails(
            1,
            List.of("<대상 조건>"),
            List.of(new ContentDetails.Benefit("<항목>", "<값>")),
            new ContentDetails.Period(null, null, null),
            List.of(),
            new ContentDetails.Application(null, List.of()),
            List.of(),
            List.of()
        );
        ContentResponse response = new ContentResponse(
            1L,
            "BANKSALAD",
            "fixture-1",
            "<제목>",
            "청년지원",
            "<요약>",
            "<게시용 본문>",
            "https://example.invalid/article",
            true,
            null,
            null,
            details
        );

        JsonNode json = objectMapper.readTree(objectMapper.writeValueAsBytes(response));

        assertThat(json.get("title").asText()).isEqualTo("<제목>");
        assertThat(json.get("summary").asText()).isEqualTo("<요약>");
        assertThat(json.get("body").asText()).isEqualTo("<게시용 본문>");
        assertThat(json.get("details").get("schemaVersion").asInt()).isEqualTo(1);
        assertThat(json.get("details").get("eligibility").get(0).asText())
            .isEqualTo("<대상 조건>");
    }
}
