package com.fita.vnua.quiz.security;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseCookie;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class JwtTokenUtilCookieScopeTest {

    private JwtTokenUtil jwtTokenUtil;

    @BeforeEach
    void setUp() {
        jwtTokenUtil = new JwtTokenUtil();
        ReflectionTestUtils.setField(jwtTokenUtil, "secret", "test-secret-key-must-be-at-least-32-bytes-long");
        ReflectionTestUtils.setField(jwtTokenUtil, "accessTokenExpiration", 900000L);
        ReflectionTestUtils.setField(jwtTokenUtil, "refreshTokenExpiration", 604800000L);
        ReflectionTestUtils.setField(jwtTokenUtil, "cookieDomain", ".doanminhdai.cv");
        ReflectionTestUtils.setField(jwtTokenUtil, "cookieSecure", true);
        ReflectionTestUtils.setField(jwtTokenUtil, "cookieSameSite", "None");
        ReflectionTestUtils.setField(jwtTokenUtil, "refreshCookiePath", "/api/v1/auth");
    }

    @Test
    void detectsAdminScopeFromHeaderOrOrigin() {
        MockHttpServletRequest adminHeaderReq = new MockHttpServletRequest();
        adminHeaderReq.addHeader("X-App-Client", "admin");
        assertThat(jwtTokenUtil.isAdminClientRequest(adminHeaderReq)).isTrue();

        MockHttpServletRequest adminOriginReq = new MockHttpServletRequest();
        adminOriginReq.addHeader("Origin", "https://admin.doanminhdai.cv");
        assertThat(jwtTokenUtil.isAdminClientRequest(adminOriginReq)).isTrue();

        MockHttpServletRequest clientOriginReq = new MockHttpServletRequest();
        clientOriginReq.addHeader("Origin", "https://www.doanminhdai.cv");
        assertThat(jwtTokenUtil.isAdminClientRequest(clientOriginReq)).isFalse();
    }

    @Test
    void readsAndWritesIsolatedCookiesForAdminAndClient() {
        ResponseCookie adminAccess = jwtTokenUtil.generateAccessJwtCookie("admin-jwt", true, true);
        ResponseCookie clientAccess = jwtTokenUtil.generateAccessJwtCookie("client-jwt", true, false);
        assertThat(adminAccess.getName()).isEqualTo("adminAccessToken");
        assertThat(clientAccess.getName()).isEqualTo("accessToken");

        Cookie[] bothCookies = new Cookie[]{
                new Cookie("accessToken", "client-jwt"),
                new Cookie("adminAccessToken", "admin-jwt"),
                new Cookie("refreshToken", "client-refresh"),
                new Cookie("adminRefreshToken", "admin-refresh")
        };

        MockHttpServletRequest adminReq = new MockHttpServletRequest();
        adminReq.addHeader("X-App-Client", "admin");
        adminReq.setCookies(bothCookies);
        assertThat(jwtTokenUtil.getJwtFromCookies(adminReq)).isEqualTo("admin-jwt");
        assertThat(jwtTokenUtil.getRefreshTokenFromCookies(adminReq)).isEqualTo("admin-refresh");

        MockHttpServletRequest clientReq = new MockHttpServletRequest();
        clientReq.addHeader("Origin", "https://www.doanminhdai.cv");
        clientReq.setCookies(bothCookies);
        assertThat(jwtTokenUtil.getJwtFromCookies(clientReq)).isEqualTo("client-jwt");
        assertThat(jwtTokenUtil.getRefreshTokenFromCookies(clientReq)).isEqualTo("client-refresh");
    }
}
