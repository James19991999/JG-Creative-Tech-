import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignUpForm } from "@/components/client-portal/SignUpForm";
import { useClientPortalAuth } from "@/components/client-portal/AuthProvider";

jest.mock("@/components/client-portal/AuthProvider", () => ({
  useClientPortalAuth: jest.fn(),
}));

const mockedPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockedPush }),
}));

const mockedUseAuth = useClientPortalAuth as jest.Mock;

describe("SignUpForm", () => {
  beforeEach(() => {
    mockedPush.mockClear();
  });

  it("shows a clear message instead of a form when the portal isn't configured", () => {
    mockedUseAuth.mockReturnValue({ signUp: jest.fn(), configured: false });
    render(<SignUpForm />);
    expect(screen.getByText(/isn.t configured yet/i)).toBeInTheDocument();
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
  });

  it("renders name, email, password, and confirm password fields when configured", () => {
    mockedUseAuth.mockReturnValue({ signUp: jest.fn(), configured: true });
    render(<SignUpForm />);
    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
  });

  it("calls signUp with the entered details and redirects on success", async () => {
    const signUp = jest.fn().mockResolvedValue(undefined);
    mockedUseAuth.mockReturnValue({ signUp, configured: true });
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText("Full name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.type(screen.getByLabelText("Password"), "a-strong-password");
    await user.type(screen.getByLabelText("Confirm password"), "a-strong-password");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(signUp).toHaveBeenCalledWith("jane@example.com", "a-strong-password", "Jane Doe");
    expect(mockedPush).toHaveBeenCalledWith("/client-portal");
  });

  it("shows an error and never calls signUp when the passwords don't match", async () => {
    const signUp = jest.fn();
    mockedUseAuth.mockReturnValue({ signUp, configured: true });
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText("Full name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.type(screen.getByLabelText("Password"), "a-strong-password");
    await user.type(screen.getByLabelText("Confirm password"), "a-different-password");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(screen.getByText(/don't match/i)).toBeInTheDocument();
    expect(signUp).not.toHaveBeenCalled();
    expect(mockedPush).not.toHaveBeenCalled();
  });

  it("surfaces the server's own error message (e.g. duplicate email) rather than a generic one", async () => {
    const signUp = jest
      .fn()
      .mockRejectedValue(new Error("An account with that email already exists. Try signing in instead."));
    mockedUseAuth.mockReturnValue({ signUp, configured: true });
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText("Full name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.type(screen.getByLabelText("Password"), "a-strong-password");
    await user.type(screen.getByLabelText("Confirm password"), "a-strong-password");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(
      await screen.findByText(/account with that email already exists/i)
    ).toBeInTheDocument();
    expect(mockedPush).not.toHaveBeenCalled();
  });

  it("gives a specific, actionable message for a real Firebase setup issue (unauthorized domain)", async () => {
    const signUp = jest.fn().mockRejectedValue({ code: "auth/unauthorized-domain" });
    mockedUseAuth.mockReturnValue({ signUp, configured: true });
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText("Full name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.type(screen.getByLabelText("Password"), "a-strong-password");
    await user.type(screen.getByLabelText("Confirm password"), "a-strong-password");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    // This is exactly the kind of error a generic "please try again"
    // message would hide - it has a real, specific fix (add the
    // domain in Firebase Console), and that fix should be visible
    // directly in the UI, since there's no server log to check for a
    // client-side Firebase Auth error.
    expect(
      await screen.findByText(/authorized domains/i)
    ).toBeInTheDocument();
  });

  it("still shows a code-specific fallback (not a fully generic one) for a genuinely unrecognized error code", async () => {
    const signUp = jest.fn().mockRejectedValue({ code: "auth/some-future-error-code" });
    mockedUseAuth.mockReturnValue({ signUp, configured: true });
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText("Full name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.type(screen.getByLabelText("Password"), "a-strong-password");
    await user.type(screen.getByLabelText("Confirm password"), "a-strong-password");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    // Even for a code with no specific mapping yet, the raw code
    // itself should still reach the UI - it's a real, searchable
    // starting point, unlike a message with no information in it.
    expect(
      await screen.findByText(/auth\/some-future-error-code/)
    ).toBeInTheDocument();
  });
});
