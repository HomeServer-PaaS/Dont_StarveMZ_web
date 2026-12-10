package kr.co.guljima.portal.global;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

/**
 * Turns errors into {@code {"message": "..."}} for the UI. Handling request errors here also keeps
 * rejected input such as passwords out of the log, where Spring would print it by default.
 */
@RestControllerAdvice
public class ApiExceptionHandler {
    private static final String INVALID_INPUT = "입력값을 확인해 주세요.";

    @ExceptionHandler
    public ResponseEntity<Map<String, String>> invalidInput(MethodArgumentNotValidException exception) {
        String message = exception.getAllErrors().stream()
            .map(error -> error.getDefaultMessage())
            .findFirst()
            .orElse(INVALID_INPUT);
        return ResponseEntity.badRequest().body(Map.of("message", message));
    }

    @ExceptionHandler
    public ResponseEntity<Map<String, String>> unreadableBody(HttpMessageNotReadableException exception) {
        return ResponseEntity.badRequest().body(Map.of("message", INVALID_INPUT));
    }

    @ExceptionHandler
    public ResponseEntity<Map<String, String>> rejected(ResponseStatusException exception) {
        String message = exception.getReason() == null ? "요청을 처리하지 못했어요." : exception.getReason();
        return ResponseEntity.status(exception.getStatusCode()).body(Map.of("message", message));
    }
}
