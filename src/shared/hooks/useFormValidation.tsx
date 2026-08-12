import { useState, useEffect } from "react";

export interface FieldState {
  touched: boolean;
  errors: string[];
}

export type FormValidation<T> = Partial<Record<keyof T, FieldState>>;

export function useFormValidation<T extends Record<string, any>>(
  initialForm: T,
  validateFn: (model: T) => Partial<Record<keyof T, { touched: boolean; errors: string[] }>>
) {
  const [form, setForm] = useState<T>(initialForm);
  const [validation, setValidation] = useState<FormValidation<T>>({});

  useEffect(() => {
    const currentErrors = validateFn(form);
    setValidation(prev => {
      const result: FormValidation<T> = {};
      Object.keys(currentErrors).forEach(key => {
        const field = key as keyof T;
        result[field] = {
          touched: prev[field]?.touched ?? false,
          errors: currentErrors[field]?.errors ?? []
        };
      });
      return result;
    });
  }, [form, validateFn]);

  const updateField = <K extends keyof T>(
    field: K,
    value: T[K],
    shouldTouch = false
  ) => {
    setForm(prev => ({ ...prev, [field]: value }));

    if (shouldTouch) {
      setValidation(prev => ({
        ...prev,
        [field]: { touched: true, errors: prev[field]?.errors ?? [] }
      }));
    }
  };

  const isInvalid = (field: keyof T) => {
    return !!validation[field]?.touched && !!validation[field]?.errors.length;
  };

  const getError = (field: keyof T) => {
    if (!validation[field]?.touched) return "";
    return validation[field]?.errors[0] ?? "";
  };

  const markAllAsTouched = () => {
    const validationErrors = validateFn(form);
    const touchedErrors: FormValidation<T> = {};

    Object.keys(validationErrors).forEach(key => {
      const field = key as keyof T;
      touchedErrors[field] = {
        touched: true,
        errors: validationErrors[field]?.errors ?? []
      };
    });

    setValidation(touchedErrors);
    return Object.keys(touchedErrors).length > 0;
  };

  const clearValidation = () => {
    setValidation({});
  };

  return {
    form,
    setForm,
    updateField,
    isInvalid,
    getError,
    markAllAsTouched,
    clearValidation,
    isValid: Object.keys(validateFn(form)).length === 0
  };
}