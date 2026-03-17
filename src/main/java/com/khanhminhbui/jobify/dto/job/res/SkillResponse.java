// SkillResponse.java
package com.khanhminhbui.jobify.dto.job.res;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class SkillResponse {
    private UUID id;
    private String name;
}