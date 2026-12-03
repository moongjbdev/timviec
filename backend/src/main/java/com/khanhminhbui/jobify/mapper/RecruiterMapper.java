package com.khanhminhbui.jobify.mapper;

import com.khanhminhbui.jobify.dto.user.res.RecruiterProfileResponse;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.entity.RecruiterUser;
import org.springframework.stereotype.Component;

@Component
public class RecruiterMapper {

    public RecruiterProfileResponse toRecruiterProfileResponse(RecruiterUser recruiter) {
        CoreUser user = recruiter.getCoreUser();

        RecruiterProfileResponse response = new RecruiterProfileResponse();

        // Từ CoreUser
        response.setUserId(user.getId());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setPhone(user.getPhone());
        response.setAvatarUrl(user.getAvatarUrl());

        // Từ RecruiterUser
        response.setJobTitle(recruiter.getJobTitle());
        response.setWorkEmail(recruiter.getWorkEmail());
        response.setDepartment(recruiter.getDepartment());
        response.setIsCompanyOwner(recruiter.getIsCompanyOwner());
        response.setVerified(recruiter.getVerified());

        // Từ Company (nếu có)
        if (recruiter.getCompany() != null) {
            response.setCompanyId(recruiter.getCompany().getId());
            response.setCompanyName(recruiter.getCompany().getName());
        }

        return response;
    }


}