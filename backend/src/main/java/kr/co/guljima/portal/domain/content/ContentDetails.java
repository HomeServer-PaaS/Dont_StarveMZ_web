package kr.co.guljima.portal.domain.content;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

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
        return values == null ? List.of() : List.copyOf(values);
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
