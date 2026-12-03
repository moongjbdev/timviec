package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.common.enums.RemoteType;
import com.khanhminhbui.jobify.dto.job.res.JobWithMatchScoreResponse;
import com.khanhminhbui.jobify.entity.CandidateUser;
import com.khanhminhbui.jobify.entity.Job.Job;
import com.khanhminhbui.jobify.exception.custom.ResourceNotFoundException;
import com.khanhminhbui.jobify.mapper.JobMapper;
import com.khanhminhbui.jobify.repository.CandidateSkillRepository;
import com.khanhminhbui.jobify.repository.CandidateUserRepository;
import com.khanhminhbui.jobify.repository.JobRepository;
import com.khanhminhbui.jobify.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RecommendationServiceImpl implements RecommendationService {

        private final JobRepository jobRepository;
        private final CandidateUserRepository candidateUserRepository;
        private final CandidateSkillRepository candidateSkillRepository;
        private final JobMapper jobMapper;

        // ═══════════════════════════════════════════════════════
        // PUBLIC API
        // ═══════════════════════════════════════════════════════

        @Override
        public List<JobWithMatchScoreResponse> getSimilarJobs(UUID jobId, UUID candidateId, int limit) {
                // Fix #4: Validate limit (1-20)
                limit = Math.min(Math.max(limit, 1), 20);

                Job currentJob = jobRepository.findById(jobId)
                                .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + jobId));

                // 1. Lấy skill IDs của job hiện tại
                List<UUID> currentJobSkillIds = currentJob.getJobSkills().stream()
                                .map(js -> js.getSkill().getId())
                                .toList();

                // 2. Two-step query: lấy IDs trước, fetch entities sau (tránh N+1)
                int fetchSize = limit * 3;
                List<UUID> candidateJobIds;

                if (currentJobSkillIds.isEmpty()) {
                        // Fallback: lấy job IDs mới nhất
                        candidateJobIds = new ArrayList<>(jobRepository.findRecentPublishedJobIds(
                                        jobId, PageRequest.of(0, fetchSize)));
                } else {
                        // Fix #3: IDs xếp theo số skill trùng giảm dần
                        candidateJobIds = new ArrayList<>(jobRepository.findJobIdsWithSharedSkills(
                                        currentJobSkillIds, jobId, PageRequest.of(0, fetchSize)));

                        // Nếu không đủ, bổ sung bằng recent job IDs
                        if (candidateJobIds.size() < limit) {
                                Set<UUID> existingIds = new HashSet<>(candidateJobIds);
                                existingIds.add(jobId);

                                List<UUID> recentIds = jobRepository.findRecentPublishedJobIds(
                                                jobId, PageRequest.of(0, fetchSize));
                                for (UUID id : recentIds) {
                                        if (!existingIds.contains(id)) {
                                                candidateJobIds.add(id);
                                                existingIds.add(id);
                                        }
                                        if (candidateJobIds.size() >= fetchSize)
                                                break;
                                }
                        }
                }

                if (candidateJobIds.isEmpty()) {
                        return Collections.emptyList();
                }

                // Fix #1: Fetch entities + eager load skills trong 1 query (JOIN FETCH)
                List<Job> candidateJobs = jobRepository.findByIdsWithSkills(candidateJobIds);

                // 3. Pre-compute data trước vòng lặp
                // Fix #2: Tính currentSkills 1 lần duy nhất
                final Set<UUID> currentJobSkillSet = currentJob.getJobSkills().stream()
                                .map(js -> js.getSkill().getId())
                                .collect(Collectors.toSet());

                List<UUID> candidateSkillIds = null;
                Set<String> candidateSkillNameSet = Collections.emptySet();
                CandidateUser candidate = null;

                if (candidateId != null) {
                        candidate = candidateUserRepository.findById(candidateId).orElse(null);
                        if (candidate != null) {
                                // GỌI DATABASE ĐÚNG 1 LẦN DUY NHẤT
                                var candidateSkills = candidateSkillRepository.findByCandidateUserUserId(candidateId);

                                candidateSkillIds = candidateSkills.stream()
                                                .map(cs -> cs.getSkill().getId())
                                                .toList();

                                candidateSkillNameSet = candidateSkills.stream()
                                                .map(cs -> cs.getSkill().getName())
                                                .collect(Collectors.toSet());
                        }
                }

                final List<UUID> finalCandidateSkillIds = candidateSkillIds;
                final CandidateUser finalCandidate = candidate;
                final Set<String> finalCandidateSkillNameSet = candidateSkillNameSet;

                return candidateJobs.stream()
                                .map(job -> {
                                        JobWithMatchScoreResponse response = new JobWithMatchScoreResponse();
                                        response.setJob(jobMapper.toJobResponse(job));
                                        response.setSimilarityScore(
                                                        calculateSimilarityScore(currentJobSkillSet, currentJob, job));

                                        // Profile match score (chỉ khi candidate login)
                                        if (finalCandidate != null && finalCandidateSkillIds != null) {
                                                response.setProfileMatchScore(
                                                                calculateProfileMatch(job, finalCandidate,
                                                                                finalCandidateSkillIds));

                                                // Matched & missing skills — dùng Set đã fetch sẵn
                                                List<String> jobSkillNames = job.getJobSkills().stream()
                                                                .map(js -> js.getSkill().getName()).toList();

                                                response.setMatchedSkills(jobSkillNames.stream()
                                                                .filter(finalCandidateSkillNameSet::contains)
                                                                .toList());
                                                response.setMissingSkills(jobSkillNames.stream()
                                                                .filter(s -> !finalCandidateSkillNameSet.contains(s))
                                                                .toList());
                                        }

                                        return response;
                                })
                                .sorted(Comparator.comparingDouble(JobWithMatchScoreResponse::getSimilarityScore)
                                                .reversed())
                                .limit(limit)
                                .toList();
        }

        @Override
        public int calculateProfileMatchScore(UUID candidateId, UUID jobId) {
                CandidateUser candidate = candidateUserRepository.findById(candidateId)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Candidate not found: " + candidateId));
                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + jobId));

                List<UUID> candidateSkillIds = candidateSkillRepository
                                .findByCandidateUserUserId(candidateId).stream()
                                .map(cs -> cs.getSkill().getId())
                                .toList();

                return calculateProfileMatch(job, candidate, candidateSkillIds);
        }

        // ═══════════════════════════════════════════════════════
        // ALGORITHM 1: Job Similarity Score (job ↔ job)
        // ═══════════════════════════════════════════════════════

        private double calculateSimilarityScore(Set<UUID> currentSkills, Job currentJob, Job otherJob) {
                double score = 0;

                // 1. Skill overlap — Jaccard similarity (60%)
                Set<UUID> otherSkills = otherJob.getJobSkills().stream()
                                .map(js -> js.getSkill().getId()).collect(Collectors.toSet());

                if (!currentSkills.isEmpty() || !otherSkills.isEmpty()) {
                        Set<UUID> intersection = new HashSet<>(currentSkills);
                        intersection.retainAll(otherSkills);
                        Set<UUID> union = new HashSet<>(currentSkills);
                        union.addAll(otherSkills);
                        double jaccard = union.isEmpty() ? 0 : (double) intersection.size() / union.size() * 100;
                        score += jaccard * 0.60;
                }

                // 2. Level match (20%)
                if (currentJob.getExperienceLevel() != null && otherJob.getExperienceLevel() != null) {
                        int gap = Math.abs(currentJob.getExperienceLevel().ordinal()
                                        - otherJob.getExperienceLevel().ordinal());
                        double levelScore = gap == 0 ? 100 : gap == 1 ? 70 : gap == 2 ? 40 : 10;
                        score += levelScore * 0.20;
                }

                // 3. Location match (10%)
                if (currentJob.getLocation() != null && otherJob.getLocation() != null) {
                        boolean match = currentJob.getLocation().toLowerCase()
                                        .contains(otherJob.getLocation().toLowerCase())
                                        || otherJob.getLocation().toLowerCase()
                                                        .contains(currentJob.getLocation().toLowerCase());
                        score += (match ? 100 : 0) * 0.10;
                }

                // 4. Job type match (10%)
                if (currentJob.getJobType() != null && otherJob.getJobType() != null) {
                        score += (currentJob.getJobType() == otherJob.getJobType() ? 100 : 0) * 0.10;
                }

                return Math.round(score * 10.0) / 10.0; // Round to 1 decimal
        }

        // ═══════════════════════════════════════════════════════
        // ALGORITHM 2: Profile Match Score (candidate ↔ job)
        // ═══════════════════════════════════════════════════════

        private int calculateProfileMatch(Job job, CandidateUser candidate, List<UUID> candidateSkillIds) {
                double score = 0;

                // 1. Skill coverage (50%) — candidate có bao nhiêu % skills mà job yêu cầu
                Set<UUID> jobSkillIdSet = job.getJobSkills().stream()
                                .map(js -> js.getSkill().getId())
                                .collect(Collectors.toSet()); // Set → contains() = O(1)

                if (!jobSkillIdSet.isEmpty()) {
                        long matchCount = candidateSkillIds.stream()
                                        .filter(jobSkillIdSet::contains).count(); // O(1) per lookup
                        double coverage = (double) matchCount / jobSkillIdSet.size() * 100;
                        score += coverage * 0.50;
                } else {
                        score += 50 * 0.50; // Nếu job không yêu cầu skills → neutral
                }

                // 2. Level fit (30%)
                if (candidate.getCurrentLevel() != null && job.getExperienceLevel() != null) {
                        int gap = Math.abs(candidate.getCurrentLevel().ordinal()
                                        - job.getExperienceLevel().ordinal());
                        double levelScore = gap == 0 ? 100 : gap == 1 ? 70 : gap == 2 ? 40 : 10;
                        score += levelScore * 0.30;
                } else {
                        score += 50 * 0.30; // Neutral nếu thiếu thông tin
                }

                // 3. Location fit (20%)
                if (candidate.getLocation() != null && job.getLocation() != null) {
                        boolean match = job.getLocation().toLowerCase()
                                        .contains(candidate.getLocation().toLowerCase())
                                        || candidate.getLocation().toLowerCase()
                                                        .contains(job.getLocation().toLowerCase());
                        boolean remote = job.getRemoteType() == RemoteType.REMOTE;
                        score += (match ? 100 : remote ? 80 : 0) * 0.20;
                } else {
                        score += 50 * 0.20; // Neutral
                }

                return (int) Math.round(score);
        }
}
