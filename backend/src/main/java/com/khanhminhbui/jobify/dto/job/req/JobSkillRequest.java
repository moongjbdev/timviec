// JobSkillRequest.java
package com.khanhminhbui.jobify.dto.job.req;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class JobSkillRequest {
    @NotNull(message = "Skill ID is required")
    private UUID skillId;
    private Boolean isRequired = true;
}