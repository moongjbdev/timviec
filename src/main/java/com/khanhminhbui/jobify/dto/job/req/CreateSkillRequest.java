package com.khanhminhbui.jobify.dto.job.req;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateSkillRequest {
    @NotBlank(message = "Skill name is required")
    @Size(max = 100)
    private String name;
}