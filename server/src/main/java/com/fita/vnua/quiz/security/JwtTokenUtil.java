package com.fita.vnua.quiz.security;

import com.fita.vnua.quiz.exception.CustomApiException;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.util.WebUtils;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.*;
import java.util.function.Function;

@Component
public class JwtTokenUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.access-token-expiration}")
    private Long accessTokenExpiration;

    @Value("${jwt.refresh-token-expiration}")
    private Long refreshTokenExpiration;

    // --- CÁC BIẾN CONFIG (Đã khai báo đúng) ---
    @Value("${app.cookie.domain}")
    private String cookieDomain;

    @Value("${app.cookie.secure}")
    private boolean cookieSecure;

    @Value("${app.cookie.same-site}")
    private String cookieSameSite;

    @Value("${app.cookie.refresh-path:/api/v1/auth}")
    private String refreshCookiePath;

    private static final String ACCESS_TOKEN_COOKIE_NAME = "accessToken";
    private static final String REFRESH_TOKEN_COOKIE_NAME = "refreshToken";
    private static final String REMEMBER_ME_COOKIE_NAME = "rememberMe";

    private static final String ADMIN_ACCESS_TOKEN_COOKIE_NAME = "adminAccessToken";
    private static final String ADMIN_REFRESH_TOKEN_COOKIE_NAME = "adminRefreshToken";
    private static final String ADMIN_REMEMBER_ME_COOKIE_NAME = "adminRememberMe";

    public static final String APP_CLIENT_HEADER = "X-App-Client";

    private volatile Key cachedSigningKey;
    private volatile String cachedSecret;

    private Key getSigningKey() {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("JWT secret must be configured");
        }
        if (cachedSigningKey != null && secret.equals(cachedSecret)) {
            return cachedSigningKey;
        }
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            throw new IllegalStateException("JWT secret must be at least 32 bytes for HS256");
        }
        Key key = Keys.hmacShaKeyFor(keyBytes);
        cachedSigningKey = key;
        cachedSecret = secret;
        return key;
    }

    public String generateToken(Map<String, Object> claims, String subject) {
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(subject)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + accessTokenExpiration))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public String generateToken(String username) {
        return generateToken(new HashMap<>(), username);
    }

    // Thêm hàm này nếu bạn muốn tạo RefreshToken dạng JWT (để khớp với logic cũ)
    public String generateRefreshTokenString(String username) {
        return Jwts.builder()
                .setSubject(username)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + refreshTokenExpiration))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public Claims parseTokenClaims(String token) {
        try {
            return getAllClaimsFromToken(token);
        } catch (ExpiredJwtException ex) {
            throw new CustomApiException("TOKEN_EXPIRED", "Token đã hết hạn", HttpStatus.UNAUTHORIZED);
        } catch (JwtException ex) {
            throw new CustomApiException("INVALID_TOKEN", "Token không hợp lệ", HttpStatus.UNAUTHORIZED);
        } catch (IllegalArgumentException ex) {
            throw new CustomApiException("INVALID_TOKEN", "Token không được để trống", HttpStatus.BAD_REQUEST);
        }
    }

    public boolean validateClaims(Claims claims, UserDetails userDetails) {
        if (claims == null || userDetails == null) {
            return false;
        }
        String username = claims.getSubject();
        Date expiration = claims.getExpiration();
        return username != null
                && username.equals(userDetails.getUsername())
                && expiration != null
                && !expiration.before(new Date());
    }

    public Boolean validateToken(String token, UserDetails userDetails) {
        Claims claims = parseTokenClaims(token);
        return validateClaims(claims, userDetails);
    }

    public String getUsernameFromToken(String token) {
        try {
            return getClaimFromToken(token, Claims::getSubject);
        } catch (ExpiredJwtException ex) {
            throw new CustomApiException("TOKEN_EXPIRED", "Token đã hết hạn", HttpStatus.UNAUTHORIZED);
        } catch (JwtException ex) {
            throw new CustomApiException("INVALID_TOKEN", "Token không hợp lệ", HttpStatus.UNAUTHORIZED);
        }
    }

    public Date getExpirationDateFromToken(String token) {
        return getClaimFromToken(token, Claims::getExpiration);
    }

    public <T> T getClaimFromToken(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = getAllClaimsFromToken(token);
        return claimsResolver.apply(claims);
    }

    private Claims getAllClaimsFromToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    private boolean isTokenExpired(String token) {
        final Date expiration = getExpirationDateFromToken(token);
        return expiration.before(new Date());
    }

    // --- PHẦN SỬA ĐỔI: DÙNG BIẾN CONFIG THAY VÌ HARDCODE ---

    /**
     * Xác định request xuất phát từ ứng dụng Quản trị (Admin) hay ứng dụng Client thường.
     * Ưu tiên header X-App-Client, sau đó fallback sang host của Origin / Referer (admin.*).
     */
    public boolean isAdminClientRequest(HttpServletRequest request) {
        if (request == null) {
            return false;
        }
        String appClient = request.getHeader(APP_CLIENT_HEADER);
        if (appClient != null && !appClient.isBlank()) {
            return "admin".equalsIgnoreCase(appClient.trim());
        }
        return isAdminOrigin(request.getHeader("Origin")) || isAdminOrigin(request.getHeader("Referer"));
    }

    private boolean isAdminOrigin(String urlValue) {
        if (urlValue == null || urlValue.isBlank()) {
            return false;
        }
        try {
            String host = URI.create(urlValue.trim()).getHost();
            return host != null && host.toLowerCase(Locale.ROOT).startsWith("admin.");
        } catch (Exception ignored) {
            return false;
        }
    }

    private String resolveAccessCookieName(boolean adminScope) {
        return adminScope ? ADMIN_ACCESS_TOKEN_COOKIE_NAME : ACCESS_TOKEN_COOKIE_NAME;
    }

    private String resolveRefreshCookieName(boolean adminScope) {
        return adminScope ? ADMIN_REFRESH_TOKEN_COOKIE_NAME : REFRESH_TOKEN_COOKIE_NAME;
    }

    private String resolveRememberMeCookieName(boolean adminScope) {
        return adminScope ? ADMIN_REMEMBER_ME_COOKIE_NAME : REMEMBER_ME_COOKIE_NAME;
    }

    /**
     * Tạo HttpOnly Cookie chứa Access Token
     */
    public ResponseCookie generateAccessJwtCookie(String token) {
        return generateAccessJwtCookie(token, true, false);
    }

    public ResponseCookie generateAccessJwtCookie(String token, boolean persistent) {
        return generateAccessJwtCookie(token, persistent, false);
    }

    public ResponseCookie generateAccessJwtCookie(String token, boolean persistent, boolean adminScope) {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from(resolveAccessCookieName(adminScope), token)
                .path("/")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite);

        if (persistent) {
            builder.maxAge(accessTokenExpiration / 1000);
        }

        // Logic Domain: Chỉ set nếu config có giá trị (Prod)
        if (cookieDomain != null && !cookieDomain.isEmpty()) {
            builder.domain(cookieDomain);
        }

        return builder.build();
    }

    /**
     * Tạo HttpOnly Cookie chứa Refresh Token
     */
    public ResponseCookie generateRefreshJwtCookie(String refreshToken) {
        return generateRefreshJwtCookie(refreshToken, true, false);
    }

    public ResponseCookie generateRefreshJwtCookie(String refreshToken, boolean persistent) {
        return generateRefreshJwtCookie(refreshToken, persistent, false);
    }

    public ResponseCookie generateRefreshJwtCookie(String refreshToken, boolean persistent, boolean adminScope) {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from(resolveRefreshCookieName(adminScope), refreshToken)
                .path(getEffectiveRefreshCookiePath())
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite);

        if (persistent) {
            builder.maxAge(refreshTokenExpiration / 1000);
        }

        if (cookieDomain != null && !cookieDomain.isEmpty()) {
            builder.domain(cookieDomain);
        }

        return builder.build();
    }

    /**
     * Tạo HttpOnly Cookie đánh dấu phiên có bật "Ghi nhớ đăng nhập" để giữ nguyên chế độ khi refresh token
     */
    public ResponseCookie generateRememberMeCookie(boolean rememberMe) {
        return generateRememberMeCookie(rememberMe, false);
    }

    public ResponseCookie generateRememberMeCookie(boolean rememberMe, boolean adminScope) {
        if (!rememberMe) {
            return getCleanRememberMeCookie(adminScope);
        }
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from(resolveRememberMeCookieName(adminScope), "1")
                .path(getEffectiveRefreshCookiePath())
                .maxAge(refreshTokenExpiration / 1000)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite);

        if (cookieDomain != null && !cookieDomain.isEmpty()) {
            builder.domain(cookieDomain);
        }

        return builder.build();
    }

    /**
     * Lấy token raw từ trong Cookie của Request (tách riêng theo phiên Admin / Client)
     */
    public String getJwtFromCookies(HttpServletRequest request) {
        boolean adminScope = isAdminClientRequest(request);
        Cookie cookie = WebUtils.getCookie(request, resolveAccessCookieName(adminScope));
        if (cookie != null) {
            return cookie.getValue();
        }
        return null;
    }

    public String getRefreshTokenFromCookies(HttpServletRequest request) {
        boolean adminScope = isAdminClientRequest(request);
        Cookie cookie = WebUtils.getCookie(request, resolveRefreshCookieName(adminScope));
        if (cookie != null) {
            return cookie.getValue();
        }
        return null;
    }

    public String getRememberMeFromCookies(HttpServletRequest request) {
        boolean adminScope = isAdminClientRequest(request);
        Cookie cookie = WebUtils.getCookie(request, resolveRememberMeCookieName(adminScope));
        if (cookie != null) {
            return cookie.getValue();
        }
        return null;
    }

    /**
     * Xóa Cookie (Logout)
     * QUAN TRỌNG: Phải set đúng domain lúc tạo thì mới xóa được
     */
    public ResponseCookie getCleanJwtCookie() {
        return getCleanJwtCookie(false);
    }

    public ResponseCookie getCleanJwtCookie(boolean adminScope) {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from(resolveAccessCookieName(adminScope), "")
                .path("/")
                .maxAge(0)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite); // Set maxAge = 0 để xóa ngay lập tức

        if (cookieDomain != null && !cookieDomain.isEmpty()) {
            builder.domain(cookieDomain);
        }

        return builder.build();
    }

    public ResponseCookie getCleanRefreshJwtCookie() {
        return getCleanRefreshJwtCookie(false);
    }

    public ResponseCookie getCleanRefreshJwtCookie(boolean adminScope) {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from(resolveRefreshCookieName(adminScope), "")
                .path(getEffectiveRefreshCookiePath())
                .maxAge(0)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite);

        if (cookieDomain != null && !cookieDomain.isEmpty()) {
            builder.domain(cookieDomain);
        }

        return builder.build();
    }

    public ResponseCookie getCleanLegacyRefreshJwtCookie() {
        return getCleanLegacyRefreshJwtCookie(false);
    }

    public ResponseCookie getCleanLegacyRefreshJwtCookie(boolean adminScope) {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from(resolveRefreshCookieName(adminScope), "")
                .path("/")
                .maxAge(0)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite);

        if (cookieDomain != null && !cookieDomain.isEmpty()) {
            builder.domain(cookieDomain);
        }

        return builder.build();
    }

    public ResponseCookie getCleanRememberMeCookie() {
        return getCleanRememberMeCookie(false);
    }

    public ResponseCookie getCleanRememberMeCookie(boolean adminScope) {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from(resolveRememberMeCookieName(adminScope), "")
                .path(getEffectiveRefreshCookiePath())
                .maxAge(0)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite);

        if (cookieDomain != null && !cookieDomain.isEmpty()) {
            builder.domain(cookieDomain);
        }

        return builder.build();
    }

    private String getEffectiveRefreshCookiePath() {
        return (refreshCookiePath != null && !refreshCookiePath.isBlank()) ? refreshCookiePath : "/api/v1/auth";
    }
}
