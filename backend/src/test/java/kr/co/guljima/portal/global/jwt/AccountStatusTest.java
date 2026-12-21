package kr.co.guljima.portal.global.jwt;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import kr.co.guljima.portal.H2ApiTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** A JWT stays valid for a while, so the account behind it must be checked on every request. */
@H2ApiTest
class AccountStatusTest {
    private static final long CONTENT_ID = 1;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private Cookie jwt;

    @BeforeEach
    void signUp() throws Exception {
        jdbcTemplate.update("DELETE FROM favorite");
        jdbcTemplate.update("DELETE FROM portal_user");
        jdbcTemplate.update("DELETE FROM content");
        jdbcTemplate.update("""
            INSERT INTO content (content_id, source_code, source_item_id, title, category, summary,
                                 body, details, is_published, updated_at)
            VALUES (?, 'TEST', 'item', '<제목>', '금융', '<요약>', '<본문>', '{}' FORMAT JSON, TRUE,
                    CURRENT_TIMESTAMP)
            """, CONTENT_ID);

        jwt = mockMvc.perform(withCsrf(post("/api/auth/signup"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email": "user@example.invalid", "password": "test-password", "nickname": "사용자"}"""))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getCookie("portal_jwt");
    }

    @Test
    void activeAccountStaysSignedIn() throws Exception {
        mockMvc.perform(get("/api/auth/me").cookie(jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.authenticated").value(true))
            .andExpect(jsonPath("$.displayName").value("사용자"));
        mockMvc.perform(withCsrf(post("/api/me/favorites/" + CONTENT_ID)).cookie(jwt))
            .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/me/favorites").cookie(jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(1)));
        mockMvc.perform(withCsrf(delete("/api/me/favorites/" + CONTENT_ID)).cookie(jwt))
            .andExpect(status().isNoContent());
    }

    @ParameterizedTest
    @ValueSource(strings = {"SUSPENDED", "DELETED"})
    void inactiveAccountIsSignedOutAtOnce(String status) throws Exception {
        jdbcTemplate.update("UPDATE portal_user SET status = ?", status);
        expectSignedOut();
    }

    @Test
    void missingAccountIsSignedOut() throws Exception {
        jdbcTemplate.update("DELETE FROM portal_user");
        expectSignedOut();
    }

    private void expectSignedOut() throws Exception {
        mockMvc.perform(get("/api/me/favorites").cookie(jwt)).andExpect(status().isUnauthorized());
        mockMvc.perform(withCsrf(post("/api/me/favorites/" + CONTENT_ID)).cookie(jwt))
            .andExpect(status().isUnauthorized());
        mockMvc.perform(withCsrf(delete("/api/me/favorites/" + CONTENT_ID)).cookie(jwt))
            .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/auth/me").cookie(jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.authenticated").value(false))
            .andExpect(jsonPath("$.displayName").value(""));

        mockMvc.perform(get("/api/public/contents").cookie(jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(1)));
        mockMvc.perform(withCsrf(post("/api/auth/logout")).cookie(jwt))
            .andExpect(status().isNoContent())
            .andExpect(cookie().maxAge("portal_jwt", 0));
    }

    private static MockHttpServletRequestBuilder withCsrf(MockHttpServletRequestBuilder request) {
        return request.cookie(new Cookie("XSRF-TOKEN", "test-token")).header("X-XSRF-TOKEN", "test-token");
    }
}
