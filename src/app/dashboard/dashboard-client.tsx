
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Employee = {
  id: string;
  fullName: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  active: boolean;
};

type DashboardUser = {
  id: string;
  fullName: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
};

export default function DashboardClient({
  user,
}: {
  user: DashboardUser;
}) {
  const router = useRouter();
  const isAdmin = user.role === "ADMIN";

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employeeError, setEmployeeError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [fullName, setFullName] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [role, setRole] = useState<"EMPLOYEE" | "ADMIN">("EMPLOYEE");
  const [creatingEmployee, setCreatingEmployee] = useState(false);

  async function loadEmployees() {
    setLoadingEmployees(true);
    setEmployeeError("");

    try {
      const response = await fetch("/api/admin/employees");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load employees.");
      }

      setEmployees(data.employees || []);
    } catch (error) {
      setEmployeeError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoadingEmployees(false);
    }
  }

  useEffect(() => {
    if (isAdmin) {
      loadEmployees();
    }
  }, [isAdmin]);

  async function handleCreateEmployee(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setEmployeeError("");
    setSuccessMessage("");
    setCreatingEmployee(true);

    try {
      const response = await fetch("/api/admin/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          temporaryPassword,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not create employee.");
      }

      setSuccessMessage(
        `Employee created successfully. Login email: ${data.employee.email}`
      );

      setFullName("");
      setTemporaryPassword("");
      setRole("EMPLOYEE");

      await loadEmployees();
    } catch (error) {
      setEmployeeError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setCreatingEmployee(false);
    }
  }

  async function updateEmployee(
    employeeId: string,
    changes: { role?: "ADMIN" | "EMPLOYEE"; active?: boolean }
  ) {
    setEmployeeError("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/admin/employees", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          employeeId,
          ...changes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update employee.");
      }

      setSuccessMessage("Employee information updated.");
      await loadEmployees();
    } catch (error) {
      setEmployeeError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  const firstName = user.fullName.trim().split(/\s+/)[0];

  return (
    <main className="min-h-screen bg-[#f7f5ed] text-[#24362f]">
      <header className="bg-[#183d32] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#e9b4a6]">
              Bloom Amusement Park
            </p>
            <h1 className="mt-1 text-2xl font-bold">Employee Dashboard</h1>
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden text-right sm:block">
              <p className="font-semibold">{user.fullName}</p>
              <p className="text-xs text-white/70">
                {isAdmin ? "Administrator" : "Employee"}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <section className="mb-9">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#d96753]">
            Employee workspace
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            Welcome {user.fullName}.
          </h2>
          <p className="mt-2 text-[#747d73]">
            Here's an overview of your Bloom operations workspace.
          </p>
        </section>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Reservations",
              value: "—",
              note: "Booking data not connected yet",
            },
            {
              label: "Today's Revenue",
              value: "—",
              note: "Revenue data not connected yet",
            },
            {
              label: "Cancellations",
              value: "—",
              note: "Booking data not connected yet",
            },
            {
              label: "Active Employees",
              value: isAdmin ? String(employees.filter((e) => e.active).length) : "—",
              note: isAdmin ? "From employee directory" : "Admin overview",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#e7e3d8] bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-[#747d73]">
                {item.label}
              </p>
              <p className="mt-3 text-3xl font-bold text-[#183d32]">
                {item.value}
              </p>
              <p className="mt-2 text-xs text-[#92978e]">{item.note}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl bg-[#183d32] p-7 text-white lg:col-span-2">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#e9b4a6]">
              Operations
            </p>
            <h3 className="mt-3 text-2xl font-bold">
              Keep Bloom running smoothly.
            </h3>
            <p className="mt-3 max-w-xl leading-7 text-white/75">
              Use the employee workspace to monitor park activity and manage
              operational information. Reservation, revenue, and inventory
              reporting will be connected to the database in the next stage.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e7e3d8] bg-white p-7">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#d96753]">
              Your account
            </p>
            <h3 className="mt-3 text-xl font-bold">{user.fullName}</h3>
            <p className="mt-2 break-all text-sm text-[#747d73]">
              {user.email}
            </p>
            <span className="mt-5 inline-flex rounded-full bg-[#e8efe9] px-3 py-1 text-xs font-semibold text-[#183d32]">
              {isAdmin ? "Administrator" : "Employee"}
            </span>
          </div>
        </section>

        {isAdmin && (
          <section className="mt-10" id="employee-management">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#d96753]">
                Administrator tools
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                Employee Management
              </h2>
              <p className="mt-2 text-sm text-[#747d73]">
                Create employee accounts and manage existing staff access.
              </p>
            </div>

            {employeeError && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {employeeError}
              </div>
            )}

            {successMessage && (
              <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                {successMessage}
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-[#e7e3d8] bg-white p-6 lg:col-span-1">
                <h3 className="text-lg font-bold">Add an employee</h3>
                <p className="mt-1 text-sm text-[#747d73]">
                  Create a Bloom employee login.
                </p>

                <form onSubmit={handleCreateEmployee} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Full name
                    </label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Jane Smith"
                      className="w-full rounded-lg border border-[#dedfd6] px-3 py-3 text-sm outline-none focus:border-[#183d32]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Initial password
                    </label>
                    <input
                      required
                      type="password"
                      minLength={8}
                      value={temporaryPassword}
                      onChange={(e) => setTemporaryPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full rounded-lg border border-[#dedfd6] px-3 py-3 text-sm outline-none focus:border-[#183d32]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Account role
                    </label>
                    <select
                      value={role}
                      onChange={(e) =>
                        setRole(e.target.value as "EMPLOYEE" | "ADMIN")
                      }
                      className="w-full rounded-lg border border-[#dedfd6] bg-white px-3 py-3 text-sm outline-none focus:border-[#183d32]"
                    >
                      <option value="EMPLOYEE">Employee</option>
                      <option value="ADMIN">Administrator</option>
                    </select>
                  </div>

                  <p className="text-xs leading-5 text-[#747d73]">
                    The login email will be generated automatically using the
                    firstname.lastname@bloom.com format.
                  </p>

                  <button
                    type="submit"
                    disabled={creatingEmployee}
                    className="w-full rounded-lg bg-[#d96753] px-4 py-3 font-semibold text-white transition hover:bg-[#c75b48] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {creatingEmployee ? "Creating..." : "Create employee"}
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-[#e7e3d8] bg-white p-6 lg:col-span-2">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold">Employee directory</h3>
                    <p className="mt-1 text-sm text-[#747d73]">
                      Manage employee roles and account status.
                    </p>
                  </div>

                  <button
                    onClick={loadEmployees}
                    className="rounded-lg border border-[#dedfd6] px-3 py-2 text-sm font-semibold hover:bg-[#f7f5ed]"
                  >
                    Refresh
                  </button>
                </div>

                {loadingEmployees ? (
                  <p className="py-10 text-center text-sm text-[#747d73]">
                    Loading employees...
                  </p>
                ) : employees.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#747d73]">
                    No employee accounts found.
                  </p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {employees.map((employee) => (
                      <div
                        key={employee.id}
                        className="rounded-xl border border-[#eeeae1] p-4"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="min-w-0">
                            <p className="font-semibold">{employee.fullName}</p>
                            <p className="mt-1 break-all text-sm text-[#747d73]">
                              {employee.email}
                            </p>
                            <p className="mt-2 text-xs text-[#92978e]">
                              {employee.active ? "Active account" : "Inactive account"}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={employee.role}
                              onChange={(e) =>
                                updateEmployee(employee.id, {
                                  role: e.target.value as "ADMIN" | "EMPLOYEE",
                                })
                              }
                              className="rounded-lg border border-[#dedfd6] bg-white px-2 py-2 text-sm"
                            >
                              <option value="EMPLOYEE">Employee</option>
                              <option value="ADMIN">Administrator</option>
                            </select>

                            <button
                              onClick={() =>
                                updateEmployee(employee.id, {
                                  active: !employee.active,
                                })
                              }
                              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                                employee.active
                                  ? "bg-red-50 text-red-700 hover:bg-red-100"
                                  : "bg-green-50 text-green-700 hover:bg-green-100"
                              }`}
                            >
                              {employee.active ? "Deactivate" : "Activate"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
