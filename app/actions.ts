"use server";

import { z } from "zod";

const registrationSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  dob: z.string().min(1, "Date of birth is required"),
  email: z.string().trim().email("Invalid email address"),
  phone: z.string().regex(/^\+?[0-9]{10,15}$/, "Invalid phone number"),
  country: z.string().min(1, "Country is required"),
  username: z.string().trim().min(3, "Username must have at least 3 characters"),
  password: z.string().min(8, "Password must have at least 8 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }
);

type ActionState = {
  success: boolean;
  message: string;
  errors: Record<string, string>;
};

export async function submitRegistration(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {

  const rawData = Object.fromEntries(formData.entries());

  const result = registrationSchema.safeParse(rawData);

  if (!result.success) {
    const errors: Record<string, string> = {};

    result.error.issues.forEach((issue) => {
      errors[String(issue.path[0])] = issue.message;
    });

    return {
      success: false,
      message: "Please correct the errors and try again.",
      errors,
    };
  }

  return {
    success: true,
    message: "Your registration has been validated successfully!",
    errors: {},
  };
}