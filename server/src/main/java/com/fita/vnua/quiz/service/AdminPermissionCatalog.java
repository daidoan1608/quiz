package com.fita.vnua.quiz.service;

import java.util.List;

public final class AdminPermissionCatalog {
    public record Resource(String resource, String label, List<String> actions) {}

    public record Catalog(List<Resource> menus, List<Resource> global, List<Resource> subjects) {}

    private static final List<Resource> MENUS = List.of(
            resource("MENU_DASHBOARD", "Menu dashboard", "VIEW"),
            resource("MENU_SUBJECTS", "Menu môn học", "VIEW"),
            resource("MENU_CHAPTERS", "Menu chương", "VIEW"),
            resource("MENU_QUESTIONS", "Menu câu hỏi", "VIEW"),
            resource("MENU_EXAMS", "Menu đề thi", "VIEW"),
            resource("MENU_NOTIFICATIONS", "Menu thông báo", "VIEW"),
            resource("MENU_DOCUMENTS", "Menu tài liệu", "VIEW"),
            resource("MENU_USER_EXAMS", "Menu kết quả thi", "VIEW"),
            resource("MENU_USERS", "Menu người dùng", "VIEW"),
            resource("MENU_GROUPS", "Menu nhóm quyền", "VIEW"),
            resource("MENU_CATEGORIES", "Menu khoa", "VIEW"),
            resource("MENU_AUDIT_LOGS", "Menu audit log", "VIEW")
    );

    private static final List<Resource> GLOBAL = List.of(
            resource("STATISTIC", "Thống kê toàn hệ thống", "VIEW"),
            resource("NOTIFICATION", "Thông báo toàn hệ thống", "VIEW", "SEND", "VIEW_RECIPIENTS", "RECALL"),
            resource("USER_EXAM", "Kết quả thi toàn hệ thống", "VIEW", "EXPORT"),
            resource("DOCUMENT", "Tài liệu", "VIEW", "CREATE", "UPDATE", "DELETE"),
            resource("CATEGORY", "Khoa", "VIEW", "CREATE", "UPDATE", "DELETE", "RESTORE"),
            resource("USER", "Người dùng", "VIEW", "CREATE", "UPDATE", "DELETE", "RESTORE", "EXPORT"),
            resource("GROUP", "Nhóm quyền", "VIEW", "CREATE", "UPDATE", "DELETE"),
            resource("AUDIT_LOG", "Audit log", "VIEW")
    );

    private static final List<Resource> SUBJECTS = List.of(
            resource("SUBJECT", "Môn học", "VIEW", "CREATE", "UPDATE", "DELETE", "RESTORE"),
            resource("CHAPTER", "Chương", "VIEW", "CREATE", "UPDATE", "DELETE", "RESTORE"),
            resource("QUESTION", "Câu hỏi", "VIEW", "CREATE", "UPDATE", "DELETE", "RESTORE", "IMPORT", "EXPORT"),
            resource("EXAM", "Đề thi", "VIEW", "CREATE", "UPDATE", "DELETE", "RESTORE", "EXPORT"),
            resource("NOTIFICATION", "Thông báo môn", "VIEW", "SEND", "VIEW_RECIPIENTS"),
            resource("STATISTIC", "Thống kê môn", "VIEW"),
            resource("USER_EXAM", "Kết quả thi môn", "VIEW", "EXPORT"),
            resource("DOCUMENT", "Tài liệu môn học", "VIEW", "CREATE", "UPDATE", "DELETE")
    );

    private AdminPermissionCatalog() {}

    public static Catalog getCatalog() {
        return new Catalog(MENUS, GLOBAL, SUBJECTS);
    }

    public static boolean allows(String scopeType, String resource, String action) {
        String scope = normalize(scopeType);
        List<Resource> resources = switch (scope) {
            case "GLOBAL" -> join(MENUS, GLOBAL);
            case "SUBJECT", "ALL_SUBJECTS" -> SUBJECTS;
            default -> List.of();
        };
        return resources.stream().anyMatch(item ->
                item.resource().equals(normalize(resource))
                        && item.actions().contains(normalize(action)));
    }

    private static List<Resource> join(List<Resource> first, List<Resource> second) {
        return java.util.stream.Stream.concat(first.stream(), second.stream()).toList();
    }

    private static Resource resource(String resource, String label, String... actions) {
        return new Resource(resource, label, List.of(actions));
    }

    private static String normalize(String value) {
        return value == null ? "" : value.trim().toUpperCase();
    }
}
