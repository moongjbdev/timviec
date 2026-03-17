package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.common.api.PageResponse;
import com.khanhminhbui.jobify.common.enums.CompanyStatus;
import com.khanhminhbui.jobify.common.enums.JobStatus;
import com.khanhminhbui.jobify.common.util.SlugUtils;
import com.khanhminhbui.jobify.dto.job.req.CreateSkillRequest;
import com.khanhminhbui.jobify.dto.job.req.CreateUpdateJobRequest;
import com.khanhminhbui.jobify.dto.job.req.JobSearchRequest;
import com.khanhminhbui.jobify.dto.job.req.JobSkillRequest;
import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import com.khanhminhbui.jobify.dto.job.res.SkillResponse;
import com.khanhminhbui.jobify.entity.Company.Company;
import com.khanhminhbui.jobify.entity.Job.Job;
import com.khanhminhbui.jobify.entity.Job.JobSkill;
import com.khanhminhbui.jobify.entity.Job.Skill;
import com.khanhminhbui.jobify.entity.RecruiterUser;
import com.khanhminhbui.jobify.exception.custom.BadRequestException;
import com.khanhminhbui.jobify.exception.custom.ForbiddenException;
import com.khanhminhbui.jobify.exception.custom.ResourceNotFoundException;
import com.khanhminhbui.jobify.mapper.JobMapper;
import com.khanhminhbui.jobify.repository.JobRepository;
import com.khanhminhbui.jobify.repository.JobSkillRepository;
import com.khanhminhbui.jobify.repository.RecruiterUserRepository;
import com.khanhminhbui.jobify.repository.SkillRepository;
import com.khanhminhbui.jobify.repository.specification.JobSpecification;
import com.khanhminhbui.jobify.service.JobService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final SkillRepository skillRepository;
    private final JobSkillRepository jobSkillRepository;
    private final RecruiterUserRepository recruiterUserRepository;
    private final JobMapper jobMapper;

    // ==================== JOB CRUD ====================

    @Override
    @Transactional
    public JobResponse createJob(UUID recruiterId, CreateUpdateJobRequest request) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);
        Company company = validateRecruiterHasActiveCompany(recruiter);

        Job job = new Job();
        job.setTitle(request.getTitle());
        job.setSlug(SlugUtils.toUniqueSlug(request.getTitle()));
        job.setDescription(request.getDescription());
        job.setRequirements(request.getRequirements());
        job.setResponsibilities(request.getResponsibilities());
        job.setBenefits(request.getBenefits());

        job.setJobType(request.getJobType());
        job.setExperienceLevel(request.getExperienceLevel());
        job.setRemoteType(request.getRemoteType());

        job.setSalaryMin(request.getSalaryMin());
        job.setSalaryMax(request.getSalaryMax());
        job.setSalaryCurrency(request.getSalaryCurrency() != null ? request.getSalaryCurrency() : "VND");

        job.setLocation(request.getLocation());

        if (request.getDeadline() != null) {
            job.setDeadline(request.getDeadline());
        }

        job.setCompany(company);
        job.setRecruiter(recruiter);
        job.setStatus(JobStatus.DRAFT);

        job = jobRepository.save(job);

        // Add skills
        if (request.getSkills() != null && !request.getSkills().isEmpty()) {
            addSkillsToJob(job, request.getSkills());
        }

        log.info("Job created: {} by recruiter {}", job.getId(), recruiterId);
        return jobMapper.toJobResponse(job);
    }

    @Override
    @Transactional(readOnly = true)
    public JobResponse getJobById(UUID jobId) {
        Job job = getJobOrThrow(jobId);
        return jobMapper.toJobResponse(job);
    }

    @Override
    @Transactional(readOnly = true)
    public JobResponse getJobBySlug(String slug) {
        Job job = jobRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        return jobMapper.toJobResponse(job);
    }

    @Override
    @Transactional
    public JobResponse updateJob(UUID recruiterId, UUID jobId, CreateUpdateJobRequest request) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);
        Job job = getJobOrThrow(jobId);

        validateJobOwnership(recruiter, job);

        if (job.getStatus() == JobStatus.CLOSED || job.getStatus() == JobStatus.EXPIRED) {
            throw new BadRequestException("Cannot update a closed or expired job");
        }

        // Apply updates
        if (request.getTitle() != null) {
            job.setTitle(request.getTitle());
            job.setSlug(SlugUtils.toUniqueSlug(request.getTitle()));
        }
        if (request.getDescription() != null) job.setDescription(request.getDescription());
        if (request.getRequirements() != null) job.setRequirements(request.getRequirements());
        if (request.getResponsibilities() != null) job.setResponsibilities(request.getResponsibilities());
        if (request.getBenefits() != null) job.setBenefits(request.getBenefits());
        if (request.getJobType() != null) job.setJobType(request.getJobType());
        if (request.getExperienceLevel() != null) job.setExperienceLevel(request.getExperienceLevel());
        if (request.getRemoteType() != null) job.setRemoteType(request.getRemoteType());
        if (request.getSalaryMin() != null) job.setSalaryMin(request.getSalaryMin());
        if (request.getSalaryMax() != null) job.setSalaryMax(request.getSalaryMax());
        if (request.getSalaryCurrency() != null) job.setSalaryCurrency(request.getSalaryCurrency());
        if (request.getLocation() != null) job.setLocation(request.getLocation());
        if (request.getDeadline() != null) {
            job.setDeadline(request.getDeadline());
        }

        // Update skills
        if (request.getSkills() != null) {
            // Clear old skills
            job.getJobSkills().clear();
            jobRepository.save(job);

            // Add new skills
            addSkillsToJob(job, request.getSkills());
        }

        job = jobRepository.save(job);
        log.info("Job updated: {} by recruiter {}", jobId, recruiterId);

        return jobMapper.toJobResponse(job);
    }

    @Override
    @Transactional
    public void deleteJob(UUID recruiterId, UUID jobId) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);
        Job job = getJobOrThrow(jobId);

        validateJobOwnership(recruiter, job);

        jobRepository.delete(job);
        log.info("Job deleted: {} by recruiter {}", jobId, recruiterId);
    }

    // ==================== STATUS MANAGEMENT ====================

    @Override
    @Transactional
    public JobResponse publishJob(UUID recruiterId, UUID jobId) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);
        Job job = getJobOrThrow(jobId);

        validateJobOwnership(recruiter, job);

        if (job.getStatus() != JobStatus.DRAFT) {
            throw new BadRequestException("Only draft jobs can be published");
        }

        job.setStatus(JobStatus.PUBLISHED);
        job = jobRepository.save(job);

        log.info("Job published: {} by recruiter {}", jobId, recruiterId);
        return jobMapper.toJobResponse(job);
    }

    @Override
    @Transactional
    public JobResponse closeJob(UUID recruiterId, UUID jobId) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);
        Job job = getJobOrThrow(jobId);

        validateJobOwnership(recruiter, job);

        if (job.getStatus() != JobStatus.PUBLISHED) {
            throw new BadRequestException("Only published jobs can be closed");
        }

        job.setStatus(JobStatus.CLOSED);
        job = jobRepository.save(job);

        log.info("Job closed: {} by recruiter {}", jobId, recruiterId);
        return jobMapper.toJobResponse(job);
    }

    // ==================== LIST ====================

    @Override
    @Transactional(readOnly = true)
    public List<JobResponse> getJobsByCompany(UUID companyId) {
        return jobRepository.findByCompanyIdOrderByCreatedAtDesc(companyId)
                .stream()
                .map(jobMapper::toJobResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobResponse> getMyJobs(UUID recruiterId) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);

        if (recruiter.getCompany() == null) {
            throw new BadRequestException("You don't belong to any company");
        }

        return jobRepository.findByCompanyIdOrderByCreatedAtDesc(recruiter.getCompany().getId())
                .stream()
                .map(jobMapper::toJobResponse)
                .collect(Collectors.toList());
    }

    // ==================== SEARCH ====================

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobResponse> searchJobs(JobSearchRequest request, Pageable pageable) {
        Specification<Job> spec = JobSpecification.searchJobs(
                request.getKeyword(),
                request.getLocation(),
                request.getJobType(),
                request.getExperienceLevel(),
                request.getRemoteType(),
                request.getSalaryMin(),
                request.getSalaryMax(),
                request.getSkillIds()
        );
        Page<Job> jobs = jobRepository.findAll(spec, pageable);

        // Convert to PageResponse
        PageResponse<JobResponse> response = new PageResponse<>();
        response.setContent(jobs.map(jobMapper::toJobResponse).getContent());
        response.setPage(jobs.getNumber());
        response.setSize(jobs.getSize());
        response.setTotalElements(jobs.getTotalElements());
        response.setTotalPages(jobs.getTotalPages());
        response.setLast(jobs.isLast());

        return response;
    }

    // ==================== SKILLS ====================

    @Override
    @Transactional
    public SkillResponse createSkill(CreateSkillRequest request) {
        if (skillRepository.existsByName(request.getName())) {
            throw new BadRequestException("Skill already exists: " + request.getName());
        }

        Skill skill = new Skill();
        skill.setName(request.getName());
        skill = skillRepository.save(skill);

        return jobMapper.toSkillResponse(skill);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SkillResponse> getAllSkills() {
        return skillRepository.findAll()
                .stream()
                .map(jobMapper::toSkillResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SkillResponse> searchSkills(String keyword) {
        return skillRepository.findByNameContainingIgnoreCase(keyword)
                .stream()
                .map(jobMapper::toSkillResponse)
                .collect(Collectors.toList());
    }

    // ==================== HELPER METHODS ====================

    private RecruiterUser getRecruiterOrThrow(UUID recruiterId) {
        return recruiterUserRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));
    }

    private Job getJobOrThrow(UUID jobId) {
        return jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
    }

    private Company validateRecruiterHasActiveCompany(RecruiterUser recruiter) {
        if (recruiter.getCompany() == null) {
            throw new BadRequestException("You must belong to a company to create jobs");
        }
        Company company = recruiter.getCompany();
        if (company.getStatus() != CompanyStatus.ACTIVE) {
            throw new BadRequestException("Your company must be active to create jobs");
        }
        return company;
    }

    private void validateJobOwnership(RecruiterUser recruiter, Job job) {
        if (recruiter.getCompany() == null ||
                !recruiter.getCompany().getId().equals(job.getCompany().getId())) {
            throw new ForbiddenException("You don't have permission to modify this job");
        }
    }

    private void addSkillsToJob(Job job, List<JobSkillRequest> skillRequests) {
        List<JobSkill> jobSkills = new ArrayList<>();

        for (JobSkillRequest skillReq : skillRequests) {
            Skill skill = skillRepository.findById(skillReq.getSkillId())
                    .orElseThrow(() -> new ResourceNotFoundException("Skill not found: " + skillReq.getSkillId()));

            JobSkill jobSkill = new JobSkill();
            jobSkill.setJob(job);
            jobSkill.setSkill(skill);
            jobSkill.setIsRequired(skillReq.getIsRequired() != null ? skillReq.getIsRequired() : true);
            jobSkills.add(jobSkill);
        }

        job.getJobSkills().addAll(jobSkills);
    }
}