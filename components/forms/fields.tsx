"use client";

import {
  Children,
  isValidElement,
  useId,
  useMemo,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import DatePicker from "react-datepicker";
import Select, { type StylesConfig } from "react-select";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
};

type SelectOption = {
  value: string;
  label: string;
  isDisabled?: boolean;
};

type SelectFieldProps = {
  label: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
  options?: SelectOption[];
  children?: ReactNode;
  required?: boolean;
  disabled?: boolean;
};

type DateFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "defaultValue"> & {
  label: string;
  name: string;
  defaultValue?: string;
};

export function TextField({ label, name, type = "text", ...props }: FieldProps) {
  return (
    <label className="block rounded-xl border border-slate-200 bg-white px-4 py-3">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <input
        name={name}
        type={type}
        className="mt-1 w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-300"
        {...props}
      />
    </label>
  );
}

export function SelectField({ label, name, defaultValue, options, children, ...props }: SelectFieldProps) {
  const instanceId = useId();
  const normalizedOptions = useMemo(() => {
    if (options?.length) {
      return options;
    }

    const parsedOptions: SelectOption[] = [];
    Children.forEach(children, (child) => {
      if (!isValidElement(child) || child.type !== "option") {
        return;
      }
      const props = child.props as {
        value?: string;
        children?: ReactNode;
        disabled?: boolean;
      };
      const value = String(props.value ?? "");
      const labelText = String(props.children ?? value);
      parsedOptions.push({
        value,
        label: labelText,
        isDisabled: Boolean(props.disabled),
      });
    });
    return parsedOptions;
  }, [children, options]);

  const [selectedValue, setSelectedValue] = useState(() => defaultValue ?? normalizedOptions[0]?.value ?? "");
  const selectValue = normalizedOptions.find((item) => item.value === selectedValue) ?? null;

  return (
    <label className="block rounded-xl border border-slate-200 bg-white px-4 py-3">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <input type="hidden" name={name} value={selectedValue} />
      <Select<SelectOption, false>
        instanceId={instanceId}
        options={normalizedOptions}
        value={selectValue}
        onChange={(option) => setSelectedValue(option?.value ?? "")}
        isSearchable={false}
        menuPlacement="auto"
        menuPosition="fixed"
        menuPortalTarget={typeof document === "undefined" ? null : document.body}
        className="mt-1 text-sm font-semibold"
        placeholder="请选择"
        styles={selectStyles}
        {...props}
      />
    </label>
  );
}

export function TextAreaField({
  label,
  name,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  name: string;
}) {
  return (
    <label className="block rounded-xl border border-slate-200 bg-white px-4 py-3">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <textarea
        name={name}
        rows={3}
        className="mt-1 w-full resize-none bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-300"
        {...props}
      />
    </label>
  );
}

export function DateField({ label, name, defaultValue, min, max, required, disabled }: DateFieldProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => parseDateString(defaultValue));
  const minDate = parseDateString(typeof min === "string" ? min : undefined) ?? undefined;
  const maxDate = parseDateString(typeof max === "string" ? max : undefined) ?? undefined;

  return (
    <label className="block rounded-xl border border-slate-200 bg-white px-4 py-3">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <input type="hidden" name={name} value={selectedDate ? formatDateValue(selectedDate) : ""} />
      <DatePicker
        selected={selectedDate}
        onChange={(date: Date | null | [Date | null, Date | null]) =>
          setSelectedDate(Array.isArray(date) ? date[0] : date)
        }
        dateFormat="yyyy-MM-dd"
        minDate={minDate}
        maxDate={maxDate}
        required={required}
        disabled={disabled}
        calendarClassName="ys-date-picker"
        popperClassName="ys-date-popper"
        showPopperArrow={false}
        className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white"
      />
    </label>
  );
}

const selectStyles: StylesConfig<SelectOption, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 40,
    borderRadius: 10,
    borderColor: state.isFocused ? "#059669" : "#e2e8f0",
    boxShadow: "none",
    backgroundColor: state.isFocused ? "#ffffff" : "#f8fafc",
    cursor: "pointer",
    ":hover": {
      borderColor: state.isFocused ? "#059669" : "#cbd5e1",
    },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "2px 10px",
  }),
  singleValue: (base) => ({
    ...base,
    color: "#0f172a",
    fontWeight: 600,
  }),
  indicatorSeparator: () => ({
    display: "none",
  }),
  menu: (base) => ({
    ...base,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
    boxShadow: "0 14px 32px rgba(15, 34, 48, 0.12)",
    overflow: "hidden",
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: 60,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? "#047c43" : state.isFocused ? "#ecfdf3" : "#ffffff",
    color: state.isSelected ? "#ffffff" : "#0f172a",
    fontWeight: 600,
    cursor: state.isDisabled ? "not-allowed" : "pointer",
  }),
};

function parseDateString(value?: string) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function formatDateValue(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
