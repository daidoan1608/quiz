package com.fita.vnua.quiz.service.impl;

import com.fita.vnua.quiz.exception.CustomApiException;
import com.fita.vnua.quiz.model.entity.OtpCode;
import com.fita.vnua.quiz.model.entity.User;
import com.fita.vnua.quiz.model.enums.AuthProvider;
import com.fita.vnua.quiz.model.enums.UserRole;
import com.fita.vnua.quiz.repository.OtpCodeRepository;
import com.fita.vnua.quiz.repository.UserRepository;
import com.fita.vnua.quiz.service.OtpService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
class OtpServiceImplSecurityTest {

    private static final int MAX_FAILED_ATTEMPTS = 5;

    @Autowired
    private OtpService otpService;

    @Autowired
    private OtpCodeRepository otpCodeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void invalidOtpAttemptsArePersistedAndOtpLocksAtConfiguredLimit() {
        String unique = UUID.randomUUID().toString();
        User user = new User();
        user.setUsername("otp-security-" + unique);
        user.setEmail("otp-security-" + unique + "@example.test");
        user.setFullName("OTP Security Test");
        user.setRole(UserRole.USER);
        user.setAuthProvider(AuthProvider.LOCAL);
        user.setPassword(passwordEncoder.encode("test-password"));
        user.setEmailVerified(true);
        user = userRepository.saveAndFlush(user);

        OtpCode otpCode = new OtpCode();
        otpCode.setUser(user);
        otpCode.setOtp(passwordEncoder.encode("123456"));
        otpCode.setOtpExpiry(Instant.now().plusSeconds(300));
        otpCode.setFailedAttempts(0);
        otpCodeRepository.saveAndFlush(otpCode);

        try {
            for (int failedAttempt = 1; failedAttempt <= MAX_FAILED_ATTEMPTS; failedAttempt++) {
                String email = user.getEmail();
                assertThatThrownBy(() -> otpService.verifyOtp(email, "000000"))
                        .isInstanceOf(CustomApiException.class)
                        .hasMessageContaining("OTP không chính xác");

                OtpCode persistedOtp = otpCodeRepository.findByUser(user).orElseThrow();
                assertThat(persistedOtp.getFailedAttempts()).isEqualTo(failedAttempt);
            }

            String email = user.getEmail();
            assertThatThrownBy(() -> otpService.verifyOtp(email, "123456"))
                    .isInstanceOf(CustomApiException.class)
                    .hasMessageContaining("Mã OTP đã bị khóa");
            assertThat(otpCodeRepository.findByUser(user)).isEmpty();
        } finally {
            otpCodeRepository.findByUser(user).ifPresent(otpCodeRepository::delete);
            userRepository.delete(user);
        }
    }

    @Test
    void validOtpStillCreatesResetToken() {
        String unique = UUID.randomUUID().toString();
        User user = new User();
        user.setUsername("otp-success-" + unique);
        user.setEmail("otp-success-" + unique + "@example.test");
        user.setFullName("OTP Success Test");
        user.setRole(UserRole.USER);
        user.setAuthProvider(AuthProvider.LOCAL);
        user.setPassword(passwordEncoder.encode("test-password"));
        user.setEmailVerified(true);
        user = userRepository.saveAndFlush(user);

        OtpCode otpCode = new OtpCode();
        otpCode.setUser(user);
        otpCode.setOtp(passwordEncoder.encode("123456"));
        otpCode.setOtpExpiry(Instant.now().plusSeconds(300));
        otpCode.setFailedAttempts(0);
        otpCodeRepository.saveAndFlush(otpCode);

        try {
            String resetToken = otpService.verifyOtp(user.getEmail(), "123456");

            assertThat(resetToken).isNotBlank();
            OtpCode persistedOtp = otpCodeRepository.findByUser(user).orElseThrow();
            assertThat(persistedOtp.getResetToken()).isNotEqualTo(resetToken);
            assertThat(persistedOtp.getResetToken()).matches("^[0-9a-f]{64}$");
            assertThat(persistedOtp.getFailedAttempts()).isZero();

            otpService.resetPassword(resetToken, "new-secret-password");
            assertThat(otpCodeRepository.findByUser(user)).isEmpty();
        } finally {
            otpCodeRepository.findByUser(user).ifPresent(otpCodeRepository::delete);
            userRepository.delete(user);
        }
    }
}
