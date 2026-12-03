package com.khanhminhbui.jobify.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.khanhminhbui.jobify.common.api.ErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Date;

@Component
//Custom cho errors "403" Token hợp lệ nhưng không có quyền (role)
public class CustomAccessDeniedHandler implements AccessDeniedHandler {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void handle(HttpServletRequest request,
                       HttpServletResponse response,
                       AccessDeniedException accessDeniedException) throws IOException {

        HttpStatus status = HttpStatus.FORBIDDEN;

        ErrorResponse body = new ErrorResponse();
        body.setTimestamp(new Date());
        body.setStatus(status.value());
        body.setError(status.getReasonPhrase());
        body.setMessage("You do not have permission to access this resource");
        body.setPath(request.getRequestURI());

        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getOutputStream(), body);
    }
}