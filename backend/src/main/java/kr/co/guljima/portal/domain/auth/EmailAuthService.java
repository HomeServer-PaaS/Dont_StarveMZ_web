package kr.co.guljima.portal.domain.auth;

import kr.co.guljima.portal.domain.user.PortalUser;
import kr.co.guljima.portal.domain.user.PortalUserService;
import kr.co.guljima.portal.domain.user.UserStatus;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EmailAuthService {
    private final PortalUserService portalUserService;
    private final PasswordEncoder passwordEncoder;
    private final String unknownUserHash;

    public EmailAuthService(PortalUserService portalUserService, PasswordEncoder passwordEncoder) {
        this.portalUserService = portalUserService;
        this.passwordEncoder = passwordEncoder;
        this.unknownUserHash = passwordEncoder.encode("no such user");
    }

    public PortalUser signup(SignupRequest request) {
        if (portalUserService.findByEmail(request.email()).isPresent()) throw emailTaken();
        try {
            return portalUserService.createWithEmail(
                request.email(),
                passwordEncoder.encode(request.password()),
                request.nickname(),
                request.interest()
            );
        } catch (DataIntegrityViolationException takenConcurrently) {
            throw emailTaken();
        }
    }

    public PortalUser login(LoginRequest request) {
        PortalUser user = portalUserService.findByEmail(request.email()).orElse(null);

        // Always compare against some hash, so response time does not reveal whether the email exists.
        String hash = user == null ? unknownUserHash : user.getPasswordHash();
        boolean passwordMatches = passwordEncoder.matches(request.password(), hash)
            && PasswordRule.fitsBcrypt(request.password());

        if (user == null || !passwordMatches || user.getStatus() == UserStatus.DELETED) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "이메일 또는 비밀번호가 맞지 않아요.");
        }
        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "이용이 정지된 계정이에요.");
        }
        return user;
    }

    private static ResponseStatusException emailTaken() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "이미 가입한 이메일이에요.");
    }
}
