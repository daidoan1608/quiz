import React, { useCallback, useEffect, useMemo, useState } from "react";
import { appMessage as message } from "../../utils/ui/messageService";
import { Alert, Checkbox, Col, Form, Input, Row, Select, Space, Table, Tag, Typography } from "antd";
import {
  EyeOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import { getApiErrorMessage } from "../../api/axiosConfig";
import { adminGroupApi, subjectApi } from "../../api/services";
import {
  AdminToolbarButton,
} from "../../components/common/buttons/AdminButtons";
import { AdminFormActions } from "../../components/common/forms/AdminFormActions";
import AdminFormSection from "../../components/common/forms/AdminFormSection";
import AdminFormPageLayout from "../../components/common/layout/AdminFormPageLayout";
import AdminLoadingState from "../../components/common/states/AdminLoadingState";
import AdminTableSwitch from "../../components/common/table/AdminTableSwitch";
import { PRESETS } from "./constants";
import { PermissionMatrix } from "./components/PermissionMatrix";
import { PermissionPresetGrid } from "./components/PermissionPresetGrid";
import { PermissionSummaryCards } from "./components/PermissionSummaryCards";
import {
  buildPermissionSummary,
  keyOf,
  keyToPermission,
  permissionToKey,
  subjectLabel,
} from "./utils/permissionUtils";

const AdminGroupFormPage = () => {
  const [form] = Form.useForm();
  const { groupId } = useParams();
  const navigate = useNavigate();
  const goBack = useCallback(() => navigate("/groups"), [navigate]);
  const isEdit = Boolean(groupId);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [editingGroup, setEditingGroup] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [permissionCatalog, setPermissionCatalog] = useState(null);
  const [permissionKeys, setPermissionKeys] = useState(new Set());
  const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);
  const [allSubjectsEnabled, setAllSubjectsEnabled] = useState(false);
  const [selectedPresetKeys, setSelectedPresetKeys] = useState([]);

  const permissions = useMemo(
    () => Array.from(permissionKeys).map(keyToPermission),
    [permissionKeys]
  );

  const subjectMap = useMemo(
    () => new Map(subjects.map((subject) => [subject.subjectId, subject])),
    [subjects]
  );

  const globalActions = useMemo(
    () => Array.from(new Set((permissionCatalog?.global || []).flatMap((item) => item.actions))),
    [permissionCatalog]
  );
  const subjectActions = useMemo(
    () => Array.from(new Set((permissionCatalog?.subjects || []).flatMap((item) => item.actions))),
    [permissionCatalog]
  );

  const fetchPermissionCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      setPermissionCatalog(await adminGroupApi.getPermissionCatalog());
      setCatalogError("");
    } catch (error) {
      setCatalogError(getApiErrorMessage(error, "Không thể tải danh mục quyền."));
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  const fetchSubjects = useCallback(async () => {
    setLoadingSubjects(true);
    try {
      setSubjects(await subjectApi.getAll());
    } catch (error) {
      message.warning(getApiErrorMessage(error, "Không thể tải danh sách môn học."));
    } finally {
      setLoadingSubjects(false);
    }
  }, []);

  const fetchGroup = useCallback(async () => {
    if (!groupId) {
      form.setFieldsValue({ active: true });
      return;
    }

    setLoading(true);
    try {
      const groups = await adminGroupApi.getAll();
      const group = groups.find((item) => String(item.id) === String(groupId));
      if (!group) {
        message.error("Không tìm thấy nhóm quyền.");
        goBack();
        return;
      }

      setEditingGroup(group);
      form.setFieldsValue(group);

      const nextPermissions = await adminGroupApi.getPermissions(group.id);
      setPermissionKeys(new Set(nextPermissions.map(permissionToKey)));
      setAllSubjectsEnabled(nextPermissions.some((permission) => permission.scopeType === "ALL_SUBJECTS"));
      setSelectedSubjectIds(
        Array.from(
          new Set(
            nextPermissions
              .filter((permission) => permission.scopeType === "SUBJECT" && permission.scopeId)
              .map((permission) => permission.scopeId)
          )
        )
      );
    } catch (error) {
      message.error(getApiErrorMessage(error, "Không thể tải nhóm quyền."));
    } finally {
      setLoading(false);
    }
  }, [form, goBack, groupId]);

  useEffect(() => {
    fetchSubjects();
    fetchPermissionCatalog();
    fetchGroup();
  }, [fetchGroup, fetchPermissionCatalog, fetchSubjects]);

  const setPermission = (scopeType, scopeId, resource, action, checked) => {
    const key = keyOf(scopeType, scopeId, resource, action);
    setPermissionKeys((prev) => {
      const next = new Set(prev);
      if (checked) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const isChecked = (scopeType, scopeId, resource, action) =>
    permissionKeys.has(keyOf(scopeType, scopeId, resource, action));

  const applyPreset = (presetKey) => {
    const preset = PRESETS.find((item) => item.key === presetKey);
    if (!preset) return;
    if (selectedSubjectIds.length === 0 && !allSubjectsEnabled) {
      message.warning("Chọn ít nhất một môn trước khi áp dụng preset theo môn.");
      return;
    }

    setPermissionKeys((prev) => {
      const next = new Set(prev);
      preset.permissions.forEach(([resource, action, scopeType]) => {
        if (scopeType === "SUBJECT") {
          if (allSubjectsEnabled) {
            next.add(keyOf("ALL_SUBJECTS", null, resource, action));
          } else {
            selectedSubjectIds.forEach((subjectId) =>
              next.add(keyOf("SUBJECT", subjectId, resource, action))
            );
          }
        } else {
          next.add(keyOf("GLOBAL", null, resource, action));
        }
      });
      return next;
    });
  };

  const applySelectedPresets = () => {
    if (selectedPresetKeys.length === 0) {
      message.warning("Chọn ít nhất một mẫu quyền.");
      return;
    }
    selectedPresetKeys.forEach(applyPreset);
  };

  const clearSubjectPermissions = (subjectId) => {
    setPermissionKeys((prev) => {
      const next = new Set(prev);
      Array.from(next)
        .filter((key) => key.startsWith(`SUBJECT:${subjectId}:`))
        .forEach((key) => next.delete(key));
      return next;
    });
  };

  const handleAllSubjectsChange = (checked) => {
    setAllSubjectsEnabled(checked);
    if (!checked) {
      setPermissionKeys((prev) => new Set(
        Array.from(prev).filter((key) => !key.startsWith("ALL_SUBJECTS::"))
      ));
    }
  };

  const handleSubjectSelection = (nextSubjectIds) => {
    const removedSubjectIds = selectedSubjectIds.filter(
      (subjectId) => !nextSubjectIds.includes(subjectId)
    );
    removedSubjectIds.forEach(clearSubjectPermissions);
    setSelectedSubjectIds(nextSubjectIds);
  };

  const previewRows = useMemo(
    () =>
      permissions
        .sort((a, b) => permissionToKey(a).localeCompare(permissionToKey(b)))
        .map((permission, index) => ({
          ...permission,
          key: index,
          scope:
            permission.scopeType === "GLOBAL"
              ? "Toàn hệ thống"
              : permission.scopeType === "ALL_SUBJECTS"
                ? "Mọi môn (kể cả môn tạo sau)"
                : subjectMap.has(permission.scopeId)
                  ? subjectLabel(subjectMap.get(permission.scopeId))
                  : `Môn #${permission.scopeId}`,
        })),
    [permissions, subjectMap]
  );

  const summary = useMemo(
    () => buildPermissionSummary(permissions, subjectMap, permissionCatalog),
    [permissions, subjectMap, permissionCatalog]
  );

  const saveGroup = async (values) => {
    setSaving(true);
    try {
      const saved = await adminGroupApi.save({ ...editingGroup, ...values });
      await adminGroupApi.savePermissions(saved.id, permissions);
      message.success("Đã lưu nhóm quyền.");
      goBack();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Không thể lưu nhóm quyền."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminFormPageLayout
      onBack={goBack}
      title={
        <>
          <SafetyCertificateOutlined /> {isEdit ? "Sửa nhóm quyền" : "Thêm nhóm quyền"}
        </>
      }
    >
      {loading || loadingCatalog ? (
        <AdminLoadingState card skeleton rows={12} />
      ) : catalogError ? (
        <Alert type="error" showIcon message="Không tải được danh mục quyền" description={catalogError} />
      ) : (
        <Form form={form} layout="vertical" onFinish={saveGroup} size="middle">
          <Space className="admin-group-form-stack" direction="vertical" size={16}>
            <AdminFormSection>
              <Row gutter={16}>
                <Col xs={24} md={8}>
                  <Form.Item
                    name="code"
                    label="Mã nhóm"
                    rules={[{ required: true, message: "Nhập mã nhóm" }]}
                  >
                    <Input placeholder="MOD_QUESTION_MATH" disabled={editingGroup?.systemManaged} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item
                    name="name"
                    label="Tên nhóm"
                    rules={[{ required: true, message: "Nhập tên nhóm" }]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col xs={24} md={4}>
                  <Form.Item name="active" label="Kích hoạt" valuePropName="checked">
                    <AdminTableSwitch />
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item name="description" label="Mô tả">
                    <Input.TextArea rows={2} />
                  </Form.Item>
                </Col>
              </Row>
            </AdminFormSection>

            <AdminFormSection title="Môn được chọn và mẫu quyền">
              <Space className="admin-group-form-stack" direction="vertical" size={12}>
                <Select
                  mode="multiple"
                  allowClear
                  showSearch
                  loading={loadingSubjects}
                  value={selectedSubjectIds}
                  placeholder="Chọn một hoặc nhiều môn"
                  optionFilterProp="label"
                  className="admin-group-form-full-control"
                  dropdownStyle={{ minWidth: 420 }}
                  onChange={handleSubjectSelection}
                  options={subjects.map((subject) => ({
                    value: subject.subjectId,
                    label: subjectLabel(subject),
                  }))}
                />

                <Checkbox.Group
                  value={selectedPresetKeys}
                  onChange={setSelectedPresetKeys}
                  className="admin-group-form-full-control"
                >
                  <PermissionPresetGrid presets={PRESETS} />
                </Checkbox.Group>
                <AdminToolbarButton type="primary" onClick={applySelectedPresets}>
                  Áp dụng mẫu quyền
                </AdminToolbarButton>
              </Space>
            </AdminFormSection>

            <AdminFormSection>
              <PermissionSummaryCards
                badges={
                  <>
                    <Tag>{previewRows.length} quyền</Tag>
                    <Tag>{summary.menus.length} menu</Tag>
                    <Tag>{summary.subjectResources.length + (summary.allSubjectResources.length ? 1 : 0)} phạm vi môn</Tag>
                  </>
                }
                summary={summary}
                title="Tóm tắt quyền sẽ lưu"
                titleIcon={<EyeOutlined />}
              />
            </AdminFormSection>

            <AdminFormSection title="Menu được hiển thị">
              <Typography.Paragraph type="secondary">
                Quyền menu điều khiển mục điều hướng trên giao diện. API vẫn kiểm tra quyền thao tác riêng.
              </Typography.Paragraph>
              <PermissionMatrix
                rows={permissionCatalog.menus}
                actions={["VIEW"]}
                scopeType="GLOBAL"
                isChecked={isChecked}
                setPermission={setPermission}
              />
            </AdminFormSection>

            <AdminFormSection title="Quyền toàn hệ thống">
              <PermissionMatrix
                rows={permissionCatalog.global}
                actions={globalActions}
                scopeType="GLOBAL"
                isChecked={isChecked}
                setPermission={setPermission}
              />
            </AdminFormSection>

            <AdminFormSection title="Quyền theo môn">
              <Space className="admin-group-form-stack" direction="vertical" size={16}>
                <Checkbox
                  checked={allSubjectsEnabled}
                  onChange={(event) => handleAllSubjectsChange(event.target.checked)}
                >
                  Áp dụng các quyền dưới đây cho mọi môn, kể cả môn tạo sau này
                </Checkbox>
                {allSubjectsEnabled && (
                  <PermissionMatrix
                    rows={permissionCatalog.subjects}
                    actions={subjectActions}
                    scopeType="ALL_SUBJECTS"
                    isChecked={isChecked}
                    setPermission={setPermission}
                  />
                )}
                <Typography.Paragraph type="secondary">
                Quyền được tích ở phần mọi môn sẽ áp dụng chung cho các môn hiện tại và môn tạo sau. Quyền riêng từng môn được cộng thêm; bỏ chọn một quyền riêng không thu hồi quyền đang được cấp chung.
                </Typography.Paragraph>
                <Space className="admin-group-form-subject-stack" direction="vertical" size={12}>
                  {selectedSubjectIds.map((subjectId) => (
                    <div key={subjectId}>
                      <Space className="admin-group-form-subject-actions">
                        <Tag color="blue">
                          {subjectMap.has(subjectId)
                            ? subjectLabel(subjectMap.get(subjectId))
                            : `Môn #${subjectId}`}
                        </Tag>
                        <AdminToolbarButton
                          size="small"
                          danger
                          onClick={() => clearSubjectPermissions(subjectId)}
                        >
                          Xóa quyền môn này
                        </AdminToolbarButton>
                      </Space>
                      <PermissionMatrix
                        rows={permissionCatalog.subjects}
                        actions={subjectActions}
                        scopeType="SUBJECT"
                        scopeId={subjectId}
                        isChecked={isChecked}
                        setPermission={setPermission}
                      />
                    </div>
                  ))}
                </Space>
              </Space>
            </AdminFormSection>

            <AdminFormSection title="Chi tiết quyền sẽ lưu">
              <Table
                size="small"
                rowKey="key"
                dataSource={previewRows}
                pagination={{ pageSize: 8 }}
                columns={[
                  { title: "Phạm vi", dataIndex: "scope", width: 260 },
                  { title: "Chức năng", dataIndex: "resource", width: 180 },
                  { title: "Thao tác", dataIndex: "action", width: 160 },
                ]}
              />
            </AdminFormSection>

            <AdminFormActions
              loading={saving}
              onCancel={goBack}
              onSubmit={() => form.submit()}
            />
          </Space>
        </Form>
      )}
    </AdminFormPageLayout>
  );
};

export default AdminGroupFormPage;
