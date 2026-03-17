// SkillRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.Job.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SkillRepository extends JpaRepository<Skill, UUID> {

    Optional<Skill> findByName(String name);

    List<Skill> findByNameContainingIgnoreCase(String keyword);

    List<Skill> findByNameInIgnoreCase(List<String> names);

    boolean existsByName(String name);
}