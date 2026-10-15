import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ForgotPasswordForm } from "@/components/client-portal/ForgotPasswordForm";
import { SignInForm } from "@/components/client-portal/SignInForm";
import { useClientPortalAuth } from "@/components/client-portal/AuthProvider";

jest.mock("@/components/client-portal/AuthProvider", () => ({
  useClientPortalAuth: jest.fn(),
}));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

const mockedUseAuth = useClientPortalAuth as jest.Mock;

async function submit(email: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), email);
  await user.click(screen.getByRole("button", { name: /send reset link/i }));
}

describe("ForgotPasswordForm", () => {
  it("explains when the portal isn't configured instead of showing a dead form", () => {
    mockedUseAuth.mockReturnValue({ sendPasswordReset: jest.fn(), configured: false });
    render(<ForgotPasswordForm />);
    expect(screen.getByText(/isn.t configured yet/i)).toBeInTheDocument();
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
  });

  it("sends the reset email and shows a check-your-email confirmation", async () => {
    const sendPasswordReset = jest.fn().mockResolvedValue(undefined);
    mockedUseAuth.mockReturnValue({ sendPasswordReset, configured: true });
    render(<ForgotPasswordForm />);
    await submit("client@example.com");
    expect(sendPasswordReset).toHaveBeenCalledWith("client@example.com");
    expect(await screen.findByText(/check your email/i)).toBeInTheDocument();
    expect(screen.getByText("client@example.com")).toBeInTheDocument();
  });

  it("shows the same confirmation for an unknown email (no account enumeration)", async () => {
    const sendPasswordReset = jest.fn().mockRejectedValue({ code: "auth/user-not-found" });
    mockedUseAuth.mockReturnValue({ sendPasswordReset, configured: true });
    render(<ForgotPasswordForm />);
    await submit("nobody@example.com");
    expect(await screen.findByText(/check your email/i)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows a specific message for real failures such as rate limiting", async () => {
    const sendPasswordReset = jest.fn().mockRejectedValue({ code: "auth/too-many-requests" });
    mockedUseAuth.mockReturnValue({ sendPasswordReset, configured: true });
    render(<ForgotPasswordForm />);
    await submit("client@example.com");
    expect(await screen.findByRole("alert")).toHaveTextContent(/too many attempts/i);
  });

  it("shows a validation message for a malformed address", async () => {
    const sendPasswordReset = jest.fn().mockRejectedValue({ code: "auth/invalid-email" });
    mockedUseAuth.mockReturnValue({ sendPasswordReset, configured: true });
    render(<ForgotPasswordForm />);
    await submit("not-an-email");
    expect(await screen.findByRole("alert")).toHaveTextContent(/valid email/i);
  });
});

describe("SignInForm forgot-password link", () => {
  it("links to the reset page", () => {
    mockedUseAuth.mockReturnValue({ signIn: jest.fn(), configured: true });
    render(<SignInForm />);
    expect(screen.getByRole("link", { name: /forgot password/i })).toHaveAttribute(
      "href",
      "/client-portal/forgot-password"
    );
  });
});
