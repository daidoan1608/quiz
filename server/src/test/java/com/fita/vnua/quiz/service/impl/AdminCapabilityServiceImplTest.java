package com.fita.vnua.quiz.service.impl;

import com.fita.vnua.quiz.model.entity.AdminGroup;
import com.fita.vnua.quiz.model.entity.AdminGroupPermission;
import com.fita.vnua.quiz.model.entity.AdminUserGroup;
import com.fita.vnua.quiz.model.entity.User;
import com.fita.vnua.quiz.model.enums.UserRole;
import com.fita.vnua.quiz.repository.AdminGroupPermissionRepository;
import com.fita.vnua.quiz.repository.AdminUserGroupRepository;
import com.fita.vnua.quiz.repository.SubjectRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminCapabilityServiceImplTest {
    @Mock
    private AdminUserGroupRepository userGroupRepository;
    @Mock
    private AdminGroupPermissionRepository permissionRepository;
    @Mock
    private SubjectRepository subjectRepository;

    private AdminCapabilityServiceImpl service;
    private User mod;
    private AdminGroupPermission allSubjectsPermission;

    @BeforeEach
    void setUp() {
        service = new AdminCapabilityServiceImpl(userGroupRepository, permissionRepository, subjectRepository);

        mod = new User();
        mod.setUserId(UUID.randomUUID());
        mod.setRole(UserRole.MOD);
        mod.setDeleted(false);

        AdminGroup group = new AdminGroup();
        group.setId(20L);
        group.setActive(true);

        AdminUserGroup assignment = new AdminUserGroup();
        assignment.setUserId(mod.getUserId());
        assignment.setGroup(group);

        allSubjectsPermission = new AdminGroupPermission();
        allSubjectsPermission.setGroup(group);
        allSubjectsPermission.setScopeType("ALL_SUBJECTS");
        allSubjectsPermission.setScopeId(null);
        allSubjectsPermission.setResource("QUESTION");
        allSubjectsPermission.setAction("VIEW");

        when(userGroupRepository.findByUserIdAndGroupActiveTrue(mod.getUserId()))
                .thenReturn(List.of(assignment));
        when(permissionRepository.findByGroupIdInAndGroupActiveTrue(List.of(group.getId())))
                .thenReturn(List.of(allSubjectsPermission));
    }

    @Test
    void allSubjectsGrantAppliesToAnySubjectButNotGlobalScope() {
        assertThat(service.hasPermission(mod, "QUESTION", "VIEW", "SUBJECT", 101L)).isTrue();
        assertThat(service.hasPermission(mod, "QUESTION", "VIEW", "SUBJECT", 202L)).isTrue();
        assertThat(service.hasPermission(mod, "QUESTION", "VIEW", "GLOBAL", null)).isFalse();
        assertThat(service.hasPermission(mod, "EXAM", "VIEW", "SUBJECT", 101L)).isFalse();
        assertThat(service.hasPermission(mod, "QUESTION", "DELETE", "SUBJECT", 101L)).isFalse();
    }

    @Test
    void allSubjectsGrantIncludesNewActiveSubjectsInCapabilitiesAndAllowedIds() {
        when(subjectRepository.findActiveSubjectIds()).thenReturn(List.of(101L, 202L));

        var capabilities = service.getCapabilities(mod);

        assertThat(capabilities.getAllSubjects()).containsEntry("QUESTION", List.of("VIEW"));
        assertThat(capabilities.getSubjects()).containsKeys("101", "202");
        assertThat(service.getAllowedSubjectIds(mod, "QUESTION", "VIEW"))
                .containsExactly(101L, 202L);
    }
}
