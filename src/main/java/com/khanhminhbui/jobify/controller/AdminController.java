package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.api.PageResponse;
import com.khanhminhbui.jobify.common.enums.JobStatus;
import com.khanhminhbui.jobify.common.enums.UserStatus;
import com.khanhminhbui.jobify.dto.admin.res.DashboardStatsResponse;
import com.khanhminhbui.jobify.dto.company.res.CompanyResponse;
import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import com.khanhminhbui.jobify.dto.user.res.UserResponse;
import com.khanhminhbui.jobify.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    // ========== Dashboard ==========

    /**
     * GET /api/v1/admin/dashboard/stats
     */
    @GetMapping("/dashboard/stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats() {
        DashboardStatsResponse response = adminService.getDashboardStats();
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Dashboard stats retrieved", response));
    }

    // ========== Company Management ==========

    /**
     * GET /api/v1/admin/companies?name=
     */
    @GetMapping("/companies")
    public ResponseEntity<ApiResponse<PageResponse<CompanyResponse>>> searchCompanies(
            @RequestParam(required = false) String name,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        PageResponse<CompanyResponse> response = adminService.searchCompanies(name, pageable);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Companies retrieved", response));
    }

    // ========== User Management ==========

    /**
     * GET /api/v1/admin/users?email=
     */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<PageResponse<UserResponse>>> searchUsers(
            @RequestParam(required = false) String email,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        PageResponse<UserResponse> response = adminService.searchUsers(email, pageable);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Users retrieved", response));
    }

    /**
     * PUT /api/v1/admin/users/{id}/status
     * Lock/Unlock user (ACTIVE <-> BANNED)
     */
    @PutMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<UserResponse>> toggleUserStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        UserStatus status = UserStatus.valueOf(body.get("status"));
        UserResponse response = adminService.toggleUserStatus(id, status);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "User status updated", response));
    }

    // ========== Job Management ==========

    /**
     * GET /api/v1/admin/jobs?keyword=&status=
     */
    @GetMapping("/jobs")
    public ResponseEntity<ApiResponse<PageResponse<JobResponse>>> searchJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) JobStatus status,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        PageResponse<JobResponse> response = adminService.searchJobs(keyword, status, pageable);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Jobs retrieved", response));
    }

    /**
     * PUT /api/v1/admin/jobs/{id}/status
     * Change job status (PUBLISHED <-> CLOSED)
     */
    @PutMapping("/jobs/{id}/status")
    public ResponseEntity<ApiResponse<JobResponse>> toggleJobStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        JobStatus status = JobStatus.valueOf(body.get("status"));
        JobResponse response = adminService.toggleJobStatus(id, status);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Job status updated", response));
    }

    /**
     * DELETE /api/v1/admin/jobs/{id}
     * Soft delete job
     */
    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable UUID id) {
        adminService.deleteJob(id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Job deleted successfully", null));
    }
}
