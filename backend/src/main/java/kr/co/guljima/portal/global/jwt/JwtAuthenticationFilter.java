package kr.co.guljima.portal.global.jwt;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import kr.co.guljima.portal.domain.user.PortalUserService;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Signs in the user of the JWT cookie. The account is checked on every request, so suspending or
 * deleting it takes effect at once instead of when the JWT expires.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final PortalUserService portalUserService;

    public JwtAuthenticationFilter(JwtService jwtService, PortalUserService portalUserService) {
        this.jwtService = jwtService;
        this.portalUserService = portalUserService;
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            Cookie[] cookies = request.getCookies();
            if (cookies != null) {
                for (Cookie cookie : cookies) {
                    if (JwtCookieFactory.COOKIE_NAME.equals(cookie.getName())) {
                        Long userId = jwtService.subjectFrom(cookie.getValue());
                        if (userId != null && portalUserService.isActive(userId)) {
                            var authentication = new UsernamePasswordAuthenticationToken(
                                Long.toString(userId),
                                null,
                                List.of(new SimpleGrantedAuthority("ROLE_USER"))
                            );
                            SecurityContextHolder.getContext().setAuthentication(authentication);
                        }
                        break;
                    }
                }
            }
        }
        filterChain.doFilter(request, response);
    }
}
