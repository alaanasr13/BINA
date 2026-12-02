package backend.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Request validation failed"),
    INVALID_SORT_PROPERTY(HttpStatus.BAD_REQUEST, "Sorting by this property is not supported"),
    EMPTY_FILE(HttpStatus.BAD_REQUEST, "The uploaded file is empty"),
    INVALID_FORMAT(HttpStatus.BAD_REQUEST, "Only PDF drawings are supported"),
    FILE_TOO_LARGE(HttpStatus.CONTENT_TOO_LARGE, "The file exceeds the maximum allowed size"),
    CORRUPTED_FILE(HttpStatus.UNPROCESSABLE_CONTENT, "The file is damaged or password-protected and cannot be read"),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "Authentication is required"),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Invalid email or password"),
    INVALID_REFRESH_TOKEN(HttpStatus.UNAUTHORIZED, "Invalid or expired refresh token"),
    FORBIDDEN(HttpStatus.FORBIDDEN, "You do not have permission to perform this action"),
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "User not found"),
    PROJECT_NOT_FOUND(HttpStatus.NOT_FOUND, "Project not found"),
    MATERIAL_NOT_FOUND(HttpStatus.NOT_FOUND, "Material not found"),
    DRAWING_NOT_FOUND(HttpStatus.NOT_FOUND, "Drawing not found"),
    EMAIL_ALREADY_REGISTERED(HttpStatus.CONFLICT, "Email is already registered"),
    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred");

    private final HttpStatus status;
    private final String message;
}
