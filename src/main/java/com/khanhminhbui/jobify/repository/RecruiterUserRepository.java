// RecruiterUserRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.RecruiterUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface RecruiterUserRepository extends JpaRepository<RecruiterUser, UUID> {
    List<RecruiterUser> findByCompanyId(UUID companyId);

    @Query("SELECT r FROM RecruiterUser r WHERE r.company.id = :companyId AND LOWER(r.coreUser.email) LIKE LOWER(CONCAT('%', :email, '%'))")
    List<RecruiterUser> findByCompanyIdAndEmailContaining(@Param("companyId") UUID companyId, @Param("email") String email);
}