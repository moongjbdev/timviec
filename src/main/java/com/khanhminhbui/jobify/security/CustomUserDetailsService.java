package com.khanhminhbui.jobify.security;

import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.repository.CoreUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final CoreUserRepository coreUserRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        CoreUser user = coreUserRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        // Tạo authority từ role
        List<SimpleGrantedAuthority> authorities = List.of(
                new SimpleGrantedAuthority("ROLE_" + user.getRole().name())
        );

        // Trả về Spring's User
        return new User(
                user.getEmail(),
                user.getPasswordHash(),
                user.getStatus() == com.khanhminhbui.jobify.common.enums.UserStatus.ACTIVE,  // enabled
                true,  // accountNonExpired
                true,  // credentialsNonExpired
                user.getStatus() != com.khanhminhbui.jobify.common.enums.UserStatus.BANNED,  // accountNonLocked
                authorities
        );
    }
}