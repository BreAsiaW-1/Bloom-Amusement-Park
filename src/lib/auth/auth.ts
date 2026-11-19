
import "server-only";

import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "./password";
import { createSession } from "./session";

const EMPLOYEE_DOMAIN = "@bloom.com";

type AuthResult =
  | {
      success: true;
      message: string;
      user: {
        id: string;
        fullName: string;
        email: string;
        role?: string;
        mustChangePassword?: boolean;
      };
    }
  | {
      success: false;
      message: string;
    };

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// CUSTOMER REGISTRATION
export async function registerCustomer(
  fullName: string,
  email: string,
  password: string
): Promise<AuthResult> {
  const normalizedName = fullName.trim();
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedName || normalizedName.length > 100) {
    return {
      success: false,
      message: "Please enter a valid full name.",
    };
  }

  if (!isValidEmail(normalizedEmail)) {
    return {
      success: false,
      message: "Please enter a valid email address.",
    };
  }

  if (normalizedEmail.endsWith(EMPLOYEE_DOMAIN)) {
    return {
      success: false,
      message: "Please use a customer email address.",
    };
  }

  if (password.length < 8) {
    return {
      success: false,
      message: "Your password must contain at least 8 characters.",
    };
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return {
      success: false,
      message: "Your password is too long.",
    };
  }

  const existingCustomer = await prisma.customer.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingCustomer) {
    return {
      success: false,
      message: "An account already exists with this email. Please log in.",
    };
  }

  try {
    const passwordHash = await hashPassword(password);

    const customer = await prisma.customer.create({
      data: {
        fullName: normalizedName,
        email: normalizedEmail,
        passwordHash,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
      },
    });

    await createSession({
      customerId: customer.id,
    });

    return {
      success: true,
      message: "Your Bloom account has been created successfully.",
      user: customer,
    };
  } catch (error) {
    // Handles a duplicate email caused by simultaneous registrations.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        message: "An account already exists with this email. Please log in.",
      };
    }

    throw error;
  }
}

// CUSTOMER LOGIN
export async function loginCustomer(
  email: string,
  password: string
): Promise<AuthResult> {
  const normalizedEmail = normalizeEmail(email);

  if (
    !isValidEmail(normalizedEmail) ||
    normalizedEmail.endsWith(EMPLOYEE_DOMAIN) ||
    !password
  ) {
    return {
      success: false,
      message: "Invalid email or password.",
    };
  }

  const customer = await prisma.customer.findUnique({
    where: { email: normalizedEmail },
  });

  if (!customer) {
    return {
      success: false,
      message: "Invalid email or password.",
    };
  }

  const passwordMatches = await verifyPassword(
    password,
    customer.passwordHash
  );

  if (!passwordMatches) {
    return {
      success: false,
      message: "Invalid email or password.",
    };
  }

  await createSession({
    customerId: customer.id,
  });

  return {
    success: true,
    message: "Login successful.",
    user: {
      id: customer.id,
      fullName: customer.fullName,
      email: customer.email,
    },
  };
}

// EMPLOYEE LOGIN
export async function loginEmployee(
  email: string,
  password: string
): Promise<AuthResult> {
  const normalizedEmail = normalizeEmail(email);

  if (
    !isValidEmail(normalizedEmail) ||
    !normalizedEmail.endsWith(EMPLOYEE_DOMAIN) ||
    !password
  ) {
    return {
      success: false,
      message: "Invalid employee email or password.",
    };
  }

  const employee = await prisma.employee.findUnique({
  where: { email: normalizedEmail },
  select: {
    id: true,
    fullName: true,
    email: true,
    passwordHash: true,
    role: true,
    active: true,
    mustChangePassword: true,
  },
});

  if (!employee) {
    return {
      success: false,
      message: "Invalid employee email or password.",
    };
  }

  if (!employee.active) {
  return {
    success: false,
    message: "This employee account has been deactivated. Contact your administrator.",
  };
}

  const passwordMatches = await verifyPassword(
    password,
    employee.passwordHash
  );

  if (!passwordMatches) {
    return {
      success: false,
      message: "Invalid employee email or password.",
    };
  }

  await createSession({
  employeeId: employee.id,
});

  return {
    success: true,
    message: "Employee login successful.",
   user: {
  id: employee.id,
  fullName: employee.fullName,
  email: employee.email,
  role: employee.role,
  mustChangePassword: employee.mustChangePassword,
},
  };
}
