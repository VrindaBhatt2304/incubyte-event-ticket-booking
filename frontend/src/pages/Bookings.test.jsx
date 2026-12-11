import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Bookings from "./Bookings";
import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
  errorText: (error) =>
    error.response?.data?.error || "Something went wrong. Please try again.",
}));

const futureDate = "2099-06-15T18:00:00.000Z";

const sampleBooking = {
  _id: "booking-1",
  status: "confirmed",
  tickets: 2,
  totalPrice: 1000,
  event: {
    _id: "event-1",
    name: "Music Festival",
    venue: "Mumbai",
    date: futureDate,
  },
};

describe("My Bookings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays booking history returned by the API", async () => {
    api.get.mockResolvedValue({
      data: { bookings: [sampleBooking] },
    });

    render(<Bookings />);

    expect(await screen.findByText("Music Festival")).toBeInTheDocument();

    expect(screen.getByText("Mumbai")).toBeInTheDocument();
    expect(screen.getByText(/2 ticket\(s\)/i)).toBeInTheDocument();
    expect(screen.getByText(/₹1,000/)).toBeInTheDocument();
    expect(screen.getByText("confirmed")).toBeInTheDocument();

    expect(api.get).toHaveBeenCalledWith("/bookings/me");
  });

  it("shows an empty state when no bookings exist", async () => {
    api.get.mockResolvedValue({
      data: { bookings: [] },
    });

    render(<Bookings />);

    expect(await screen.findByText("No bookings yet")).toBeInTheDocument();
  });

  it("shows a loading state while bookings are being fetched", async () => {
    let resolveRequest;

    api.get.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    render(<Bookings />);

    expect(screen.getByText(/loading bookings/i)).toBeInTheDocument();
    expect(screen.queryByText("No bookings yet")).not.toBeInTheDocument();

    resolveRequest({ data: { bookings: [] } });

    expect(await screen.findByText("No bookings yet")).toBeInTheDocument();

    expect(screen.queryByText(/loading bookings/i)).not.toBeInTheDocument();
  });

  it("cancels an upcoming booking and refreshes booking history", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    try {
      api.get
        .mockResolvedValueOnce({
          data: { bookings: [sampleBooking] },
        })
        .mockResolvedValueOnce({
          data: {
            bookings: [
              {
                ...sampleBooking,
                status: "cancelled",
              },
            ],
          },
        });

      api.post.mockResolvedValue({
        data: { message: "Booking cancelled" },
      });

      render(<Bookings />);

      const cancelButton = await screen.findByRole("button", {
        name: /cancel booking/i,
      });

      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith("/bookings/booking-1/cancel");
      });

      expect(confirmSpy).toHaveBeenCalled();

      await waitFor(() => {
        expect(screen.getByText("cancelled")).toBeInTheDocument();
        expect(
          screen.queryByRole("button", {
            name: /cancel booking/i,
          }),
        ).not.toBeInTheDocument();
      });

      expect(api.get).toHaveBeenCalledTimes(2);
    } finally {
      confirmSpy.mockRestore();
    }
  });

  it("does not cancel when the user rejects confirmation", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);

    try {
      api.get.mockResolvedValue({
        data: { bookings: [sampleBooking] },
      });

      render(<Bookings />);

      const cancelButton = await screen.findByRole("button", {
        name: /cancel booking/i,
      });

      fireEvent.click(cancelButton);

      expect(confirmSpy).toHaveBeenCalled();
      expect(api.post).not.toHaveBeenCalled();

      expect(screen.getByText("confirmed")).toBeInTheDocument();
    } finally {
      confirmSpy.mockRestore();
    }
  });

  it("shows an error and keeps the booking confirmed when cancellation fails", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    try {
      api.get.mockResolvedValue({
        data: { bookings: [sampleBooking] },
      });

      api.post.mockRejectedValue({
        response: {
          data: {
            error: "Cancellation is not allowed",
          },
        },
      });

      render(<Bookings />);

      const cancelButton = await screen.findByRole("button", {
        name: /cancel booking/i,
      });

      fireEvent.click(cancelButton);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Cancellation is not allowed",
      );

      expect(screen.getByText("confirmed")).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: /cancel booking/i,
        }),
      ).toBeEnabled();

      expect(api.get).toHaveBeenCalledTimes(1);
    } finally {
      confirmSpy.mockRestore();
    }
  });

  it("does not allow cancellation of an already cancelled booking", async () => {
    api.get.mockResolvedValue({
      data: {
        bookings: [
          {
            ...sampleBooking,
            status: "cancelled",
          },
        ],
      },
    });

    render(<Bookings />);

    expect(await screen.findByText("Music Festival")).toBeInTheDocument();

    expect(screen.getByText("cancelled")).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: /cancel booking/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("does not allow cancellation after the event has started", async () => {
    api.get.mockResolvedValue({
      data: {
        bookings: [
          {
            ...sampleBooking,
            event: {
              ...sampleBooking.event,
              date: "2020-01-01T18:00:00.000Z",
            },
          },
        ],
      },
    });

    render(<Bookings />);

    expect(await screen.findByText("Music Festival")).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: /cancel booking/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("prevents duplicate cancellation requests while one is pending", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    let resolveCancellation;

    try {
      api.get.mockResolvedValue({
        data: { bookings: [sampleBooking] },
      });

      api.post.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveCancellation = resolve;
          }),
      );

      render(<Bookings />);

      const cancelButton = await screen.findByRole("button", {
        name: /cancel booking/i,
      });

      fireEvent.click(cancelButton);
      fireEvent.click(cancelButton);

      expect(api.post).toHaveBeenCalledTimes(1);

      expect(
        screen.getByRole("button", { name: /cancelling/i }),
      ).toBeDisabled();

      resolveCancellation({
        data: { message: "Booking cancelled" },
      });

      await waitFor(() => {
        expect(api.get).toHaveBeenCalledTimes(2);
      });
    } finally {
      confirmSpy.mockRestore();
    }
  });
});
