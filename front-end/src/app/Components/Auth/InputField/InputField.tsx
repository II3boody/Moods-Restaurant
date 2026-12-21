"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import styles from "./InputField.module.scss";

type InputFieldProps = {
    name: string;
    type: "text" | "email" | "tel" | "password";
    label: string;
    placeholder: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    autoComplete?: string;
    required?: boolean;
    fullWidth?: boolean;
    dir?: "ltr" | "rtl";
    showPasswordLabel?: string;
    hidePasswordLabel?: string;
};

export default function InputField({
    name,
    type,
    label,
    placeholder,
    value,
    onChange,
    autoComplete,
    required = true,
    fullWidth = false,
    dir,
    showPasswordLabel = "Show password",
    hidePasswordLabel = "Hide password",
}: InputFieldProps) {
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === "password";
    const inputType = isPassword && showPassword ? "text" : type;

    return (
        <div className={`${styles.field} ${fullWidth ? styles.fullWidth : ""}`}>
            <label htmlFor={name}>{label}</label>

            <div className={styles.inputWrapper}>
                <input
                    type={inputType}
                    id={name}
                    name={name}
                    dir={dir}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    required={required}
                    className={isPassword ? styles.withToggle : undefined}
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                            showPassword ? hidePasswordLabel : showPasswordLabel
                        }
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}
            </div>
        </div>
    );
}
