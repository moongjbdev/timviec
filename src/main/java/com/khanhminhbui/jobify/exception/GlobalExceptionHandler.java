package com.khanhminhbui.jobify.exception;

import com.fasterxml.jackson.databind.exc.InvalidFormatException;
import com.khanhminhbui.jobify.common.api.ErrorResponse;
import com.khanhminhbui.jobify.exception.custom.*;
import jakarta.validation.ConstraintViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.Date;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // ==================== VALIDATION ERRORS ====================

    /**
     * Lỗi validate @Valid (@NotNull, @NotBlank, @EnumPattern, @Email, etc.)
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(
            MethodArgumentNotValidException ex,
            WebRequest request) {

        String message = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(FieldError::getDefaultMessage)
                .distinct()
                .reduce((m1, m2) -> m1 + " | " + m2)
                .orElse("Validation failed");

        ErrorResponse body = buildErrorResponse(
                HttpStatus.BAD_REQUEST,
                message,
                request);

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    /**
     * Lỗi validate từ @Validated trên path/query params
     */
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(
            ConstraintViolationException ex,
            WebRequest request) {

        String message = ex.getConstraintViolations()
                .stream()
                .map(v -> v.getMessage())
                .distinct()
                .reduce((m1, m2) -> m1 + " | " + m2)
                .orElse("Validation failed");

        ErrorResponse body = buildErrorResponse(
                HttpStatus.BAD_REQUEST,
                message,
                request);

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    // ==================== JSON PARSE ERRORS ====================

    /**
     * Lỗi Jackson parse JSON (enum không hợp lệ, format sai, etc.)
     * VD: {"role": "INVALID_ROLE"} khi role là enum
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> handleJsonParseException(
            HttpMessageNotReadableException ex,
            WebRequest request) {

        String message = "Invalid request body";

        Throwable cause = ex.getCause();
        if (cause instanceof InvalidFormatException ife) {
            if (ife.getTargetType().isEnum()) {
                String fieldName = ife.getPath().isEmpty() ? "unknown" : ife.getPath().get(0).getFieldName();
                Object[] enumValues = ife.getTargetType().getEnumConstants();
                StringBuilder validValues = new StringBuilder();
                for (Object val : enumValues) {
                    if (validValues.length() > 0) validValues.append(", ");
                    validValues.append(val.toString());
                }
                message = String.format("Invalid value '%s' for field '%s'. Valid values: [%s]",
                        ife.getValue(), fieldName, validValues);
            } else {
                message = String.format("Invalid value '%s' for field '%s'",
                        ife.getValue(),
                        ife.getPath().isEmpty() ? "unknown" : ife.getPath().get(0).getFieldName());
            }
        }

        ErrorResponse body = buildErrorResponse(HttpStatus.BAD_REQUEST, message, request);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    /**
     * Lỗi thiếu request param
     */
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErrorResponse> handleMissingParam(
            MissingServletRequestParameterException ex,
            WebRequest request) {

        String message = String.format("Missing required parameter: '%s'", ex.getParameterName());
        ErrorResponse body = buildErrorResponse(HttpStatus.BAD_REQUEST, message, request);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    /**
     * Lỗi type mismatch path/query param (VD: truyền string cho UUID)
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex,
            WebRequest request) {

        String message = String.format("Invalid value '%s' for parameter '%s'",
                ex.getValue(), ex.getName());
        ErrorResponse body = buildErrorResponse(HttpStatus.BAD_REQUEST, message, request);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    // ==================== AUTH ERRORS ====================

    @ExceptionHandler({BadCredentialsException.class, UsernameNotFoundException.class})
    public ResponseEntity<ErrorResponse> handleAuthException(
            Exception ex,
            WebRequest request) {

        ErrorResponse body = buildErrorResponse(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password",
                request);

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
    }

    @ExceptionHandler(InvalidTokenException.class)
    public ResponseEntity<ErrorResponse> handleInvalidToken(
            InvalidTokenException ex,
            WebRequest request) {

        ErrorResponse body = buildErrorResponse(
                HttpStatus.UNAUTHORIZED,
                ex.getMessage(),
                request);

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(
            AccessDeniedException ex,
            WebRequest request) {

        ErrorResponse body = buildErrorResponse(
                HttpStatus.FORBIDDEN,
                "Access denied",
                request);

        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(body);
    }

    // ==================== BUSINESS EXCEPTIONS ====================

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFound(
            ResourceNotFoundException ex,
            WebRequest request) {

        ErrorResponse body = buildErrorResponse(
                HttpStatus.NOT_FOUND,
                ex.getMessage(),
                request);

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ErrorResponse> handleBadRequest(
            BadRequestException ex,
            WebRequest request) {

        ErrorResponse body = buildErrorResponse(
                HttpStatus.BAD_REQUEST,
                ex.getMessage(),
                request);

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ErrorResponse> handleForbidden(
            ForbiddenException ex,
            WebRequest request) {

        ErrorResponse body = buildErrorResponse(
                HttpStatus.FORBIDDEN,
                ex.getMessage(),
                request);

        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(body);
    }

    // ==================== FILE UPLOAD ERRORS ====================

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> handleMaxUploadSize(
            MaxUploadSizeExceededException ex,
            WebRequest request) {

        ErrorResponse body = buildErrorResponse(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "File too large. Maximum size is 10MB",
                request);

        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(body);
    }

    @ExceptionHandler(InvalidFileTypeException.class)
    public ResponseEntity<ErrorResponse> handleInvalidFileType(
            InvalidFileTypeException ex,
            WebRequest request) {

        ErrorResponse body = buildErrorResponse(
                HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                ex.getMessage(),
                request);

        return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE).body(body);
    }

    // ==================== CATCH ALL ====================

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(
            Exception ex,
            WebRequest request) {

        ex.printStackTrace(); // Log để debug

        ErrorResponse body = buildErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Internal server error",
                request);

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }

    // ==================== HELPER ====================

    private ErrorResponse buildErrorResponse(
            HttpStatus status,
            String message,
            WebRequest request) {

        ErrorResponse error = new ErrorResponse();
        error.setTimestamp(new Date());
        error.setStatus(status.value());
        error.setError(status.getReasonPhrase());
        error.setMessage(message);
        error.setPath(request.getDescription(false).replace("uri=", ""));
        return error;
    }
}