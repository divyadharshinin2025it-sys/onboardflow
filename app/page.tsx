"use client";

import { useState, useActionState } from "react";
import { z } from "zod";
import { submitRegistration } from "./actions";

const steps = [
  "Personal Info",
  "Contact Details",
  "Account Setup",
  "Review",
];

const schemas = [
  z.object({
    firstName: z.string().trim().min(1, "First name is required"),
    lastName: z.string().trim().min(1, "Last name is required"),
    dob: z.string().min(1, "Date of birth is required"),
  }),

  z.object({
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().regex(/^\+?[0-9]{10,15}$/, "Enter a valid phone number"),
    country: z.string().min(1, "Please select a country"),
  }),

  z.object({
    username: z.string().trim().min(3, "Minimum 3 characters required"),
    password: z.string().min(8, "Password must contain at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  }).refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  ),
];

const initialData = {
  firstName: "",
  lastName: "",
  dob: "",
  email: "",
  phone: "",
  country: "",
  username: "",
  password: "",
  confirmPassword: "",
};

type FormData = typeof initialData;

const stepFields = [
  ["firstName", "lastName", "dob"],
  ["email", "phone", "country"],
  ["username", "password", "confirmPassword"],
];
const initialActionState = {
  success: false,
  message: "",
  errors: {} as Record<string, string>,
};

export default function Home() {
  const [currentStep, setCurrentStep] = useState(0);

  const [formData, setFormData] =
    useState<FormData>(initialData);

  const [errors, setErrors] =
    useState<Record<string, string>>({});

  const [touched, setTouched] =
    useState<Record<string, boolean>>({});

  // React 19 useActionState
  const [actionState, formAction, isPending] = useActionState(
    submitRegistration,
    initialActionState
  );

  // Validate current step
  function validateStep(
    step: number,
    data = formData,
    showErrors = true
  ) {
    const result = schemas[step].safeParse(data);

    const newErrors: Record<string, string> = {};

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        newErrors[String(issue.path[0])] = issue.message;
      });
    }

    if (showErrors) {
      setErrors((previous) => ({
        ...previous,
        ...Object.fromEntries(
          stepFields[step].map((field) => [
            field,
            newErrors[field] || "",
          ])
        ),
      }));
    }

    return result.success;
  }

  // Handle input changes
  function handleChange(name: keyof FormData, value: string) {
    const updatedData = {
      ...formData,
      [name]: value,
    };

    setFormData(updatedData);

    if (touched[name]) {
      validateStep(currentStep, updatedData);
    }
  }

  // Handle next button
  function handleNext() {
    const fields = stepFields[currentStep];

    setTouched((previous) => ({
      ...previous,
      ...Object.fromEntries(
        fields.map((field) => [field, true])
      ),
    }));

    if (!validateStep(currentStep)) {
      return;
    }

    setCurrentStep((previous) => previous + 1);
    setErrors({});
    setTouched({});
  }

  // Reusable input component
  function renderInput(
    name: keyof FormData,
    label: string,
    placeholder?: string,
    type = "text"
  ) {
    return (
      <label className="full-width">
        {label}

        <input
          type={type}
          name={name}
          value={formData[name]}
          placeholder={placeholder}
          onChange={(e) => handleChange(name, e.target.value)}
          onBlur={() => {
            setTouched((previous) => ({
              ...previous,
              [name]: true,
            }));

            validateStep(currentStep, formData);
          }}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={
            errors[name] ? `${name}-error` : undefined
          }
          className={errors[name] ? "input-error" : ""}
        />

        {errors[name] && (
          <span
            id={`${name}-error`}
            className="error-message"
            role="alert"
          >
            {errors[name]}
          </span>
        )}
      </label>
    );
  }

  return (
    <main className="main-container">

      {/* Navbar */}

      <nav className="navbar">
        <div className="logo">
          <span className="logo-icon">O</span>
          OnboardFlow
        </div>

        <span className="nav-label">
          ACCOUNT REGISTRATION
        </span>
      </nav>

      {/* Hero Section */}

      <section className="hero">
        <span className="eyebrow">
          GET STARTED WITH US
        </span>

        <h1>
          Let's get you <span>onboard.</span>
        </h1>

        <p>
          A few quick steps to set up your account.
          It won't take more than a few minutes.
        </p>
      </section>

      {/* Progress Section */}

      <section className="form-wrapper">

        <div className="progress-section">

          <div className="progress-info">
            <span>YOUR PROGRESS</span>
            <span>{currentStep + 1} OF 4</span>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${((currentStep + 1) / 4) * 100}%`,
              }}
            />
          </div>

          <div className="steps">
            {steps.map((step, index) => (
              <div
                key={step}
                className={`step ${
                  index <= currentStep ? "active" : ""
                }`}
              >
                <span className="step-number">
                  {index < currentStep ? "✓" : index + 1}
                </span>

                <span className="step-name">
                  {step}
                </span>
              </div>
            ))}
          </div>

        </div>

        {/* Form Card */}

        <div className="form-card">

          <div className="card-heading">
            <div>
              <span className="step-label">
                STEP {currentStep + 1}
              </span>

              <h2>{steps[currentStep]}</h2>

              <p>
                Complete the information below.
              </p>
            </div>

            <div className="card-icon">✦</div>
          </div>

          <form action={formAction}>

            {/* Step 1 */}

            {currentStep === 0 && (
              <div className="input-grid">

                {renderInput(
                  "firstName",
                  "First Name",
                  "Enter first name"
                )}

                {renderInput(
                  "lastName",
                  "Last Name",
                  "Enter last name"
                )}

                {renderInput(
                  "dob",
                  "Date of Birth",
                  "",
                  "date"
                )}

              </div>
            )}

            {/* Step 2 */}

            {currentStep === 1 && (
              <div className="input-grid">

                {renderInput(
                  "email",
                  "Email Address",
                  "you@example.com",
                  "email"
                )}

                {renderInput(
                  "phone",
                  "Phone Number",
                  "Enter phone number",
                  "tel"
                )}

                <label className="full-width">
                  Country

                  <select
                    name="country"
                    value={formData.country}
                    onChange={(e) =>
                      handleChange("country", e.target.value)
                    }
                    onBlur={() => {
                      setTouched((previous) => ({
                        ...previous,
                        country: true,
                      }));

                      validateStep(currentStep, formData);
                    }}
                    aria-invalid={Boolean(errors.country)}
                  >
                    <option value="">
                      Select your country
                    </option>

                    <option value="India">India</option>
                    <option value="United States">
                      United States
                    </option>
                    <option value="United Kingdom">
                      United Kingdom
                    </option>
                    <option value="Canada">Canada</option>
                  </select>

                  {errors.country && (
                    <span className="error-message" role="alert">
                      {errors.country}
                    </span>
                  )}
                </label>

              </div>
            )}

            {/* Step 3 */}

            {currentStep === 2 && (
              <div className="input-grid">

                {renderInput(
                  "username",
                  "Username",
                  "Choose a username"
                )}

                {renderInput(
                  "password",
                  "Password",
                  "Minimum 8 characters",
                  "password"
                )}

                {renderInput(
                  "confirmPassword",
                  "Confirm Password",
                  "Confirm password",
                  "password"
                )}

              </div>
            )}

            {/* Step 4 - Review */}

            {currentStep === 3 && (
              <div className="review-box">

                <div className="review-icon">✓</div>

                <h3>Review Your Information</h3>

                <div className="review-note">

                  <p>
                    Name: {formData.firstName} {formData.lastName}
                  </p>

                  <p>Date of Birth: {formData.dob}</p>

                  <p>Email: {formData.email}</p>

                  <p>Phone: {formData.phone}</p>

                  <p>Country: {formData.country}</p>

                  <p>Username: {formData.username}</p>

                </div>

                {/* Send all data to Server Action */}

                {Object.entries(formData).map(([key, value]) => (
                  <input
                    key={key}
                    type="hidden"
                    name={key}
                    value={value}
                  />
                ))}

              </div>
            )}

            {/* Server Validation Errors */}

            {!actionState.success &&
              Object.entries(actionState.errors ?? {}).map(
                ([field, message]) => (
                  <p className="error-message" key={field} role="alert">
                    {field}: {message}
                  </p>
                )
              )}

            {/* Server Response */}

            {actionState.message && (
              <div
                className={
                  actionState.success
                    ? "success-message"
                    : "error-message"
                }
                role="status"
                aria-live="polite"
              >
                {actionState.message}
              </div>
            )}

            {/* Navigation Buttons */}

            <div className="form-footer">

              <button
                type="button"
                className="back-button"
                disabled={currentStep === 0 || isPending}
                onClick={() => {
                  setCurrentStep((previous) => previous - 1);
                  setErrors({});
                  setTouched({});
                }}
              >
                ← Previous
              </button>

              {currentStep < 3 ? (

                <button
                  type="button"
                  className="next-button"
                  onClick={handleNext}
                >
                  Continue →
                </button>

              ) : (

                <button
                  type="submit"
                  className="next-button"
                  disabled={isPending || actionState.success}
                >
                  {isPending
                    ? "Submitting..."
                    : actionState.success
                    ? "Registration Complete ✓"
                    : "Submit Registration →"}
                </button>

              )}

            </div>

          </form>

        </div>

        <p className="footer-note">
          Secure registration · Your information stays protected
        </p>

      </section>

    </main>
  );
}