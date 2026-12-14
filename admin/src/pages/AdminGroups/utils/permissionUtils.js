import { ACTION_LABELS } from "../constants";

export const keyOf = (scopeType, scopeId, resource, action) =>
  `${scopeType}:${scopeId || ""}:${resource}:${action}`;

export const permissionToKey = (permission) =>
  keyOf(permission.scopeType, permission.scopeId, permission.resource, permission.action);

export const keyToPermission = (key) => {
  const [scopeType, scopeId, resource, action] = key.split(":");
  return {
    scopeType,
    scopeId: scopeType === "GLOBAL" || scopeType === "ALL_SUBJECTS" ? null : Number(scopeId),
    resource,
    action,
  };
};

export const subjectLabel = (subject) =>
  `${subject.name || subject.subjectName || `Môn #${subject.subjectId}`} (ID: ${subject.subjectId})`;

export const buildPermissionSummary = (permissions, subjectMap, catalog) => {
  const menus = new Set();
  const globalResources = new Set();
  const allSubjectResources = new Set();
  const subjectResources = new Map();
  const globalLabels = new Map(
    [...(catalog?.menus || []), ...(catalog?.global || [])].map((item) => [item.resource, item.label])
  );
  const subjectLabels = new Map((catalog?.subjects || []).map((item) => [item.resource, item.label]));
  const describe = (permission) => {
    const labels = permission.scopeType === "GLOBAL" ? globalLabels : subjectLabels;
    return `${labels.get(permission.resource) || permission.resource}: ${ACTION_LABELS[permission.action] || permission.action}`;
  };

  permissions.forEach((permission) => {
    if (permission.resource?.startsWith("MENU_") && permission.action === "VIEW") {
      menus.add(globalLabels.get(permission.resource) || permission.resource);
    } else if (permission.scopeType === "GLOBAL") {
      globalResources.add(describe(permission));
    } else if (permission.scopeType === "ALL_SUBJECTS") {
      allSubjectResources.add(describe(permission));
    } else {
      const subjectName = subjectMap.has(permission.scopeId)
        ? subjectLabel(subjectMap.get(permission.scopeId))
        : `Môn #${permission.scopeId}`;
      const values = subjectResources.get(subjectName) || new Set();
      values.add(describe(permission));
      subjectResources.set(subjectName, values);
    }
  });

  return {
    menus: Array.from(menus),
    globalResources: Array.from(globalResources),
    allSubjectResources: Array.from(allSubjectResources),
    subjectResources: Array.from(subjectResources.entries()).map(([subject, values]) => ({
      subject,
      values: Array.from(values),
    })),
  };
};
