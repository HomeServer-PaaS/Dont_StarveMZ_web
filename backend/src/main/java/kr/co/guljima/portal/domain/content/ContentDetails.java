package kr.co.guljima.portal.domain.content;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;
import java.util.Objects;

@JsonIgnoreProperties(ignoreUnknown = true)
public record ContentDetails(
    Integer schemaVersion,
    List<String> eligibility,
    List<Benefit> benefits,
    Period period,
    List<String> conditions,
    Application application,
    List<String> documents,
    List<String> cautions
) {
    /** The only version of the JSON contract this API understands. */
    static final int SCHEMA_VERSION = 1;

    public ContentDetails {
        eligibility = immutableOrEmpty(eligibility);
        benefits = immutableOrEmpty(benefits);
        period = period == null ? new Period(null, null, null) : period;
        conditions = immutableOrEmpty(conditions);
        application = application == null ? new Application(null, List.of()) : application;
        documents = immutableOrEmpty(documents);
        cautions = immutableOrEmpty(cautions);
    }

    private static <T> List<T> immutableOrEmpty(List<T> values) {
        return values == null ? List.of() : values.stream().filter(Objects::nonNull).toList();
    }

    public record Benefit(String label, String value) {
    }

    public record Period(String startDate, String endDate, String displayText) {
    }

    public record Application(String method, List<String> steps) {
        public Application {
            steps = immutableOrEmpty(steps);
        }
    }
}
