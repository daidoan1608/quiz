import { useCallback, useMemo, useRef, useState } from 'react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateValue = (value, rules = [], allValues = {}) => {
  const stringValue = value == null ? '' : String(value);
  const trimmed = stringValue.trim();

  for (const rule of rules) {
    if (rule.required && !trimmed) {
      return rule.message || 'Trường này là bắt buộc!';
    }
    if (!trimmed) continue;

    if (rule.min && stringValue.length < rule.min) {
      return rule.message;
    }
    if (rule.max && stringValue.length > rule.max) {
      return rule.message;
    }
    if (rule.type === 'email' && !EMAIL_PATTERN.test(trimmed)) {
      return rule.message || 'Email không hợp lệ!';
    }
    if (rule.pattern && !rule.pattern.test(stringValue)) {
      return rule.message;
    }
    if (rule.matchField && stringValue !== String(allValues[rule.matchField] ?? '')) {
      return rule.message || 'Giá trị xác nhận không khớp!';
    }
  }

  return '';
};

export const useSimpleForm = (initialValues = {}) => {
  const initialRef = useRef(initialValues);
  const [values, setValues] = useState(() => ({ ...initialValues }));
  const [errors, setErrors] = useState({});

  const setFieldValue = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev));
  }, []);

  const setFieldsValue = useCallback((partialValues) => {
    setValues((prev) => ({ ...prev, ...partialValues }));
  }, []);

  const resetFields = useCallback(() => {
    setValues({ ...initialRef.current });
    setErrors({});
  }, []);

  const validate = useCallback(
    (rulesMap = {}) => {
      const nextErrors = {};
      let isValid = true;

      Object.entries(rulesMap).forEach(([fieldName, rules]) => {
        const message = validateValue(values[fieldName], rules, values);
        if (message) {
          nextErrors[fieldName] = message;
          isValid = false;
        }
      });

      setErrors(nextErrors);
      return isValid;
    },
    [values]
  );

  return useMemo(
    () => ({
      errors,
      resetFields,
      setFieldsValue,
      setFieldValue,
      validate,
      values,
    }),
    [errors, resetFields, setFieldValue, setFieldsValue, validate, values]
  );
};
