import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingForm } from "@/components/BookingForm";

describe("BookingForm", () => {
  beforeEach(() => {
    // Freeze only Date: Tuesday 29 December 2026. The first bookable day is
    // Wednesday 30 December.
    jest.useFakeTimers({
      doNotFake: [
        "setTimeout", "clearTimeout", "setInterval", "clearInterval",
        "setImmediate", "clearImmediate", "nextTick", "queueMicrotask",
        "requestAnimationFrame", "cancelAnimationFrame",
        "requestIdleCallback", "cancelIdleCallback", "performance",
      ],
    });
    jest.setSystemTime(new Date(2026, 11, 29, 10, 0, 0));
    global.fetch = jest.fn();
    sessionStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.resetAllMocks();
  });

  it("shows the current month with the next weekday selected by default", () => {
    render(<BookingForm />);

    expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "December 30, 2026" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  it("does not offer past days, today or weekends", () => {
    render(<BookingForm />);

    expect(screen.queryByRole("button", { name: "December 29, 2026" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "December 13, 2026" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "December 31, 2026" })).toBeInTheDocument();
  });

  it("moves between months and cannot go before the current month", async () => {
    const user = userEvent.setup();
    render(<BookingForm />);

    const prev = screen.getByRole("button", { name: "Previous month" });
    expect(prev).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("heading", { name: "January 2027" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "January 2, 2027" })).not.toBeInTheDocument(); // Saturday
    expect(screen.getByRole("button", { name: "January 4, 2027" })).toBeInTheDocument();
    expect(prev).toBeEnabled();
  });

  it("renders available time slots", () => {
    render(<BookingForm />);

    expect(screen.getByRole("button", { name: "10:30 AM" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "02:30 PM" })).toBeInTheDocument();
  });

  it("allows selecting a different day", async () => {
    const user = userEvent.setup();
    render(<BookingForm />);

    const dec31 = screen.getByRole("button", { name: "December 31, 2026" });
    await user.click(dec31);

    expect(dec31).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "December 30, 2026" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("allows selecting a different time slot", async () => {
    const user = userEvent.setup();
    render(<BookingForm />);

    const slot = screen.getByRole("button", { name: "01:00 PM" });
    await user.click(slot);

    expect(slot).toHaveAttribute("aria-pressed", "true");
  });

  it("submits the selected date, time, name, and email to the API", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    const user = userEvent.setup();
    render(<BookingForm />);

    await user.type(screen.getByLabelText("Full Name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.click(screen.getByRole("button", { name: /confirm appointment/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/schedule-consultation",
        expect.objectContaining({ method: "POST" })
      );
    });

    const body = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
    expect(body.name).toBe("Jane Doe");
    expect(body.email).toBe("jane@example.com");
    expect(body.time).toBe("10:30 AM");
    expect(body.date).toBe("2026-12-30");
  });

  it("shows a success state referencing the selected slot after booking", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    const user = userEvent.setup();
    render(<BookingForm />);

    await user.type(screen.getByLabelText("Full Name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.click(screen.getByRole("button", { name: /confirm appointment/i }));

    expect(await screen.findByText("Appointment requested.")).toBeInTheDocument();
  });

  it("includes previously stored Discovery context in the submission", async () => {
    sessionStorage.setItem(
      "jg-funnel-intake",
      JSON.stringify({ goal: "growth", businessStage: "scaling" })
    );

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    const user = userEvent.setup();
    render(<BookingForm />);

    await user.type(screen.getByLabelText("Full Name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.click(screen.getByRole("button", { name: /confirm appointment/i }));

    await waitFor(() => {
      const body = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
      expect(body.goal).toBe("growth");
      expect(body.businessStage).toBe("scaling");
    });
  });

  it("clears funnel storage after a successful booking", async () => {
    sessionStorage.setItem("jg-funnel-intake", JSON.stringify({ goal: "growth" }));

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    const user = userEvent.setup();
    render(<BookingForm />);

    await user.type(screen.getByLabelText("Full Name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.click(screen.getByRole("button", { name: /confirm appointment/i }));

    await waitFor(() => {
      expect(sessionStorage.getItem("jg-funnel-intake")).toBeNull();
    });
  });

  it("shows server-provided field errors on failure", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: "Validation failed.",
        fieldErrors: { time: "Choose a time." },
      }),
    });

    const user = userEvent.setup();
    render(<BookingForm />);

    await user.type(screen.getByLabelText("Full Name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.click(screen.getByRole("button", { name: /confirm appointment/i }));

    expect(await screen.findByText("Choose a time.")).toBeInTheDocument();
  });
});
