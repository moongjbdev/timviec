package com.khanhminhbui.jobify.mapper;

import com.khanhminhbui.jobify.dto.application.res.ApplicationResponse;
import com.khanhminhbui.jobify.entity.Application.Application;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class ApplicationMapper {

    public ApplicationResponse toApplicationResponse(Application app) {
        ApplicationResponse res = new ApplicationResponse();
        res.setId(app.getId());

        // Job info
        res.setJobId(app.getJob().getId());
        res.setJobTitle(app.getJob().getTitle());
        res.setCompanyName(app.getJob().getCompany().getName());
        res.setCompanyLogo(app.getJob().getCompany().getLogoUrl());
        res.setJobLocation(app.getJob().getLocation());
        res.setJobSlug(app.getJob().getSlug());
        res.setJobType(app.getJob().getJobType());

        // Candidate info
        res.setCandidateId(app.getCandidate().getUserId());
        res.setCandidateName(app.getCandidate().getCoreUser().getFullName());
        res.setCandidateEmail(app.getCandidate().getCoreUser().getEmail());
        res.setCandidateAvatar(app.getCandidate().getCoreUser().getAvatarUrl());

        // CV info
        res.setCvId(app.getCv().getId());
        res.setCvOriginalName(app.getCv().getOriginalName());
        res.setCvFilePath(app.getCv().getFilePath());

        res.setContactEmail(app.getContactEmail());
        res.setCoverLetter(app.getCoverLetter());
        res.setStatus(app.getStatus());
        res.setRecruiterNotes(app.getRecruiterNotes());
        res.setAppliedAt(app.getAppliedAt());

        return res;
    }

    public List<ApplicationResponse> toApplicationResponseList(List<Application> apps) {
        return apps.stream().map(this::toApplicationResponse).collect(Collectors.toList());
    }
}