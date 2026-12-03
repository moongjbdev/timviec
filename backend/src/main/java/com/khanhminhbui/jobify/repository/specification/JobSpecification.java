package com.khanhminhbui.jobify.repository.specification;

import com.khanhminhbui.jobify.common.enums.*;
import com.khanhminhbui.jobify.entity.Job.Job;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class JobSpecification {

    public static Specification<Job> searchJobs(
            String keyword,
            String location,
            JobType jobType,
            ExperienceLevel experienceLevel,
            RemoteType remoteType,
            BigDecimal salaryMin,
            BigDecimal salaryMax,
            List<UUID> skillIds
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // 1. Only PUBLISHED jobs
            predicates.add(cb.equal(root.get("status"), JobStatus.PUBLISHED));

            // 2. Not expired (deadline is null OR deadline > now)
            predicates.add(cb.or(
                    cb.isNull(root.get("deadline")),
                    cb.greaterThan(root.get("deadline"), Instant.now())
            ));

            // 3. Keyword search: title, company.name, description
            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.toLowerCase() + "%";
                Predicate titleMatch = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descMatch = cb.like(cb.lower(root.get("description")), pattern);
                Predicate companyMatch = cb.like(cb.lower(root.join("company").get("name")), pattern);
                predicates.add(cb.or(titleMatch, descMatch, companyMatch));
            }

            // 4. Location filter
            if (location != null && !location.isBlank()) {
                predicates.add(cb.like(
                        cb.lower(root.get("location")),
                        "%" + location.toLowerCase() + "%"
                ));
            }

            // 5. Job type filter
            if (jobType != null) {
                predicates.add(cb.equal(root.get("jobType"), jobType));
            }

            // 6. Experience level filter
            if (experienceLevel != null) {
                predicates.add(cb.equal(root.get("experienceLevel"), experienceLevel));
            }

            // 7. Remote type filter
            if (remoteType != null) {
                predicates.add(cb.equal(root.get("remoteType"), remoteType));
            }

            // 8. Salary range filter (job's salary range overlaps with filter range)
            if (salaryMin != null) {
                // Job's max salary >= user's min salary
                predicates.add(cb.greaterThanOrEqualTo(root.get("salaryMax"), salaryMin));
            }
            if (salaryMax != null) {
                // Job's min salary <= user's max salary
                predicates.add(cb.lessThanOrEqualTo(root.get("salaryMin"), salaryMax));
            }

            // 9. Skills filter (job has ANY of the skills)
            if (skillIds != null && !skillIds.isEmpty()) {
                Join<?, ?> jobSkills = root.join("jobSkills", JoinType.INNER);
                predicates.add(jobSkills.get("skill").get("id").in(skillIds));
                query.distinct(true); // Avoid duplicates when job has multiple matching skills
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}