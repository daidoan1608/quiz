package com.fita.vnua.quiz.controller;

import com.fita.vnua.quiz.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/public")
public class SitemapController {

    private final SubjectRepository subjectRepository;

    @Value("${app.frontend.base-url:https://doanminhdai.cv}")
    private String frontendBaseUrl;

    @GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> getSitemap() {
        String baseUrl = normalizeBaseUrl(frontendBaseUrl);
        String today = LocalDate.now().toString();
        List<Long> subjectIds = subjectRepository.findActiveSubjectIds();

        StringBuilder xml = new StringBuilder(2048);
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        xml.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");

        appendUrl(xml, baseUrl + "/", today, "daily", "1.0");
        appendUrl(xml, baseUrl + "/subjects", today, "daily", "0.9");
        appendUrl(xml, baseUrl + "/documents", today, "weekly", "0.8");
        appendUrl(xml, baseUrl + "/rank", today, "daily", "0.7");
        appendUrl(xml, baseUrl + "/terms", today, "yearly", "0.3");
        appendUrl(xml, baseUrl + "/privacy", today, "yearly", "0.3");

        if (subjectIds != null) {
            for (Long subjectId : subjectIds) {
                if (subjectId != null) {
                    appendUrl(xml, baseUrl + "/subjects/" + subjectId, today, "weekly", "0.8");
                }
            }
        }

        xml.append("</urlset>\n");

        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS).cachePublic())
                .contentType(MediaType.APPLICATION_XML)
                .body(xml.toString());
    }

    private void appendUrl(StringBuilder xml, String loc, String lastmod, String changefreq, String priority) {
        xml.append("  <url>\n")
                .append("    <loc>").append(loc).append("</loc>\n")
                .append("    <lastmod>").append(lastmod).append("</lastmod>\n")
                .append("    <changefreq>").append(changefreq).append("</changefreq>\n")
                .append("    <priority>").append(priority).append("</priority>\n")
                .append("  </url>\n");
    }

    private String normalizeBaseUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            return "https://doanminhdai.cv";
        }
        String trimmed = rawUrl.trim();
        return trimmed.endsWith("/") ? trimmed.substring(0, trimmed.length() - 1) : trimmed;
    }
}
