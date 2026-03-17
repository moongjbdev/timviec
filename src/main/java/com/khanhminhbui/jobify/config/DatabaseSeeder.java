package com.khanhminhbui.jobify.config;

import com.khanhminhbui.jobify.common.enums.UserRole;
import com.khanhminhbui.jobify.common.enums.UserStatus;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.entity.Job.Skill;
import com.khanhminhbui.jobify.repository.CoreUserRepository;
import com.khanhminhbui.jobify.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    private final CoreUserRepository coreUserRepository;
    private final SkillRepository skillRepository;
    private final PasswordEncoder passwordEncoder;

    // Danh sách skills mặc định
    private static final List<String> DEFAULT_SKILLS = List.of(
            // Programming Languages
            "Java", "Python", "JavaScript", "TypeScript", "C#", "C++", "Go", "Rust", "PHP", "Ruby", "Kotlin", "Swift",
            // Frontend
            "React", "Angular", "Vue.js", "Next.js", "HTML", "CSS", "Tailwind CSS", "Bootstrap",
            // Backend
            "Spring Boot", "Node.js", "Express.js", "Django", "Flask", "Laravel", ".NET", "FastAPI",
            // Database
            "MySQL", "PostgreSQL", "MongoDB", "Redis", "Elasticsearch", "Oracle", "SQL Server",
            // Cloud & DevOps
            "AWS", "Google Cloud", "Azure", "Docker", "Kubernetes", "Jenkins", "GitLab CI", "GitHub Actions",
            // Mobile
            "React Native", "Flutter", "iOS", "Android",
            // Other
            "Git", "Linux", "REST API", "GraphQL", "Microservices", "Agile", "Scrum"
    );

    @Override
    public void run(String... args) {
        seedAdmin();
        seedSkills();
    }

    private void seedAdmin() {
        if (!coreUserRepository.existsByEmail("admin@jobify.com")) {
            log.info("Admin account not found. Creating default admin...");

            CoreUser admin = new CoreUser();
            admin.setEmail("admin@jobify.com");
            admin.setPasswordHash(passwordEncoder.encode("Password@123"));
            admin.setFullName("Super Admin");
            admin.setRole(UserRole.ADMIN);
            admin.setStatus(UserStatus.ACTIVE);

            coreUserRepository.save(admin);
            log.info("Default admin created: admin@jobify.com / Password@123");
        }
    }

    private void seedSkills() {
        if (skillRepository.count() == 0) {
            log.info("Seeding default skills...");

            for (String skillName : DEFAULT_SKILLS) {
                Skill skill = new Skill();
                skill.setName(skillName);
                skillRepository.save(skill);
            }

            log.info("Seeded {} default skills", DEFAULT_SKILLS.size());
        } else {
            log.debug("Skills already exist, skipping seeding");
        }
    }
}