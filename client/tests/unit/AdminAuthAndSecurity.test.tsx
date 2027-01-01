import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { RequestSigner } from "@/Infrastructure/Security/RequestSigner";
import {
  CreateAdminSchema,
  LoginInputSchema,
} from "@/Validators/AuthValidator";
import { ConfirmDialog } from "@/UI/Common/ConfirmDialog";
import { ToastProvider } from "@/UI/Common/ToastProvider";
import { AdminLoginForm } from "@/UI/Admin/AdminLoginForm";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next-auth/react", () => ({
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

describe("Phase 3: Client Security, Validators & Admin UI", () => {
  it("signs backend requests with HMAC-SHA256 and admin context headers", () => {
    const headers = RequestSigner.buildSignedHeaders({
      clientId: "portfolio-nextjs-server",
      internalSecret: "s".repeat(64),
      hmacSecret: "h".repeat(64),
      method: "POST",
      pathAndQuery: "/api/v1/projects",
      body: JSON.stringify({ title: "Demo" }),
      adminContext: {
        adminId: "admin-1",
        role: "SUPER_ADMIN",
        permissions: ["projects:create"],
      },
    });

    expect(headers["X-Client-Id"]).toBe("portfolio-nextjs-server");
    expect(headers["X-Request-Signature"]).toMatch(/^[a-f0-9]{64}$/);
    expect(headers["X-Request-Nonce"].length).toBeGreaterThanOrEqual(32);
    expect(headers["X-Admin-Role"]).toBe("SUPER_ADMIN");
  });

  it("validates login and create admin payloads strictly", () => {
    expect(
      LoginInputSchema.safeParse({ identifier: "jhon", password: "short" })
        .success
    ).toBe(false);

    expect(
      LoginInputSchema.safeParse({
        identifier: "contact@jhonladines.top",
        password: "StrongPassword123!",
      }).success
    ).toBe(true);

    expect(
      CreateAdminSchema.safeParse({
        username: "Bad User!",
        name: "Test",
        email: "not-an-email",
        password: "short",
        roleId: "not-a-uuid",
      }).success
    ).toBe(false);
  });

  it("renders AdminLoginForm with show/hide password eye icon toggle and Google OAuth button", () => {
    render(
      <ToastProvider>
        <AdminLoginForm />
      </ToastProvider>
    );

    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
    expect(passwordInput.type).toBe("password");

    const toggleBtn = screen.getByRole("button", { name: "Show password" });
    fireEvent.click(toggleBtn);
    expect(passwordInput.type).toBe("text");

    const hideBtn = screen.getByRole("button", { name: "Hide password" });
    fireEvent.click(hideBtn);
    expect(passwordInput.type).toBe("password");

    expect(
      screen.getByRole("button", { name: /Continue with Google/i })
    ).toBeTruthy();
  });

  it("renders ConfirmDialog Yes/No actions cleanly", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ConfirmDialog
        open
        title="Delete record?"
        description="Are you sure?"
        destructive
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Yes, proceed" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "No, cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
