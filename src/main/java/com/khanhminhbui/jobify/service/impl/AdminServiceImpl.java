package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.common.api.PageResponse;
import com.khanhminhbui.jobify.common.enums.ApplicationStatus;
import com.khanhminhbui.jobify.common.enums.CompanyStatus;
import com.khanhminhbui.jobify.common.enums.JobStatus;
import com.khanhminhbui.jobify.common.enums.UserRole;
import com.khanhminhbui.jobify.common.enums.UserStatus;
import com.khanhminhbui.jobify.dto.admin.res.DashboardStatsResponse;
import com.khanhminhbui.jobify.dto.company.res.CompanyResponse;
import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import com.khanhminhbui.jobify.dto.user.res.UserResponse;
import com.khanhminhbui.jobify.entity.Company.Company;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.entity.Job.Job;
import com.khanhminhbui.jobify.mapper.CompanyMapper;
import com.khanhminhbui.jobify.mapper.JobMapper;
import com.khanhminhbui.jobify.mapper.UserMapper;
import com.khanhminhbui.jobify.repository.ApplicationRepository;
import com.khanhminhbui.jobify.repository.CompanyRepository;
import com.khanhminhbui.jobify.repository.CoreUserRepository;
import com.khanhminhbui.jobify.repository.JobRepository;
import com.khanhminhbui.jobify.service.AdminService;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final CoreUserRepository coreUserRepository;
    private final CompanyMapper companyMapper;
    private final UserMapper userMapper;
    private final JobMapper jobMapper;

    @Override
    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        Instant startOfMonth = Instant.now().truncatedTo(ChronoUnit.DAYS)
                .minus(30, ChronoUnit.DAYS);
        return DashboardStatsResponse.builder()
                // Users
                .totalUsers(coreUserRepository.count())
                .totalCandidates(coreUserRepository.countByRole(UserRole.CANDIDATE))
                .totalRecruiters(coreUserRepository.countByRole(UserRole.RECRUITER))
                .totalAdmins(coreUserRepository.countByRole(UserRole.ADMIN))
                .newUsersThisMonth(coreUserRepository.countByCreatedAtAfter(startOfMonth))

                // Companies
                .totalCompanies(companyRepository.count())
                .verifiedCompanies(companyRepository.countByVerified(true))
                .pendingCompanies(companyRepository.countByStatus(CompanyStatus.PENDING))

                // Jobs
                .totalJobs(jobRepository.count())
                .publishedJobs(jobRepository.countByStatus(JobStatus.PUBLISHED))
                .draftJobs(jobRepository.countByStatus(JobStatus.DRAFT))
                .closedJobs(jobRepository.countByStatus(JobStatus.CLOSED))
                .newJobsThisMonth(jobRepository.countByCreatedAtAfter(startOfMonth))

                // Applications
                .totalApplications(applicationRepository.count())
                .pendingApplications(applicationRepository.countByStatus(ApplicationStatus.PENDING))
                .hiredApplications(applicationRepository.countByStatus(ApplicationStatus.HIRED))
                .newApplicationsThisMonth(applicationRepository.countByAppliedAtAfter(startOfMonth))

                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CompanyResponse> searchCompanies(String name, Pageable pageable) {
        Page<Company> companies;
        if (name != null && !name.isBlank()) {
            companies = companyRepository.findByNameContainingIgnoreCase(name, pageable);
        } else {
            companies = companyRepository.findAll(pageable);
        }
        return toPageResponse(companies.map(companyMapper::toCompanyResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UserResponse> searchUsers(String email, Pageable pageable) {
        Page<CoreUser> users;
        if (email != null && !email.isBlank()) {
            users = coreUserRepository.findByEmailContainingIgnoreCase(email, pageable);
        } else {
            users = coreUserRepository.findAll(pageable);
        }
        return toPageResponse(users.map(userMapper::toUserResponse));
    }

    // ========== User Management ==========

    @Override
    @Transactional
    public UserResponse toggleUserStatus(UUID userId, UserStatus status) {
        CoreUser user = coreUserRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Prevent banning admins
        if (user.getRole() == UserRole.ADMIN) {
            throw new RuntimeException("Cannot change status of admin users");
        }

        user.setStatus(status);
        coreUserRepository.save(user);
        return userMapper.toUserResponse(user);
    }

    // ========== Job Management ==========

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobResponse> searchJobs(String keyword, JobStatus status, Pageable pageable) {
        Specification<Job> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Job entity has @Where(clause = "deleted_at IS NULL"), so manual check is
            // redundant

            if (keyword != null && !keyword.isBlank()) {
                Join<Job, Company> companyJoin = root.join("company", JoinType.INNER);
                String pattern = "%" + keyword.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(companyJoin.get("name")), pattern)));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Job> jobs = jobRepository.findAll(spec, pageable);
        return toPageResponse(jobs.map(jobMapper::toJobResponse));
    }

    @Override
    @Transactional
    public JobResponse toggleJobStatus(UUID jobId, JobStatus status) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setStatus(status);
        jobRepository.save(job);
        return jobMapper.toJobResponse(job);
    }

    @Override
    @Transactional
    public void deleteJob(UUID jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setDeletedAt(Instant.now());
        jobRepository.save(job);
    }

    private <T> PageResponse<T> toPageResponse(Page<T> page) {
        PageResponse<T> response = new PageResponse<>();
        response.setContent(page.getContent());
        response.setPage(page.getNumber());
        response.setSize(page.getSize());
        response.setTotalElements(page.getTotalElements());
        response.setTotalPages(page.getTotalPages());
        response.setLast(page.isLast());
        return response;
    }
}
