package com.khanhminhbui.jobify.common.api;

import lombok.Getter;
import lombok.Setter;
import java.util.Date;
@Getter
@Setter
public class ErrorResponse {
    private Date timestamp;
    private int status;
    private String error;
    private String message;
    private String path;
}