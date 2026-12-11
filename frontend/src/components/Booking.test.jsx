import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import EventCard from "./EventCard";
import BookingModal from "./BookingModal";

const futureEvent = {
  _id: "event-123",
  code: "EVT-123",
  name: "Winter Music Festival",
  venue: "Mumbai Arena",
  category: "concert",
  date: new Date(Date.now() + 86400000).toISOString(),
  price: 500,
  seatsAvailable: 10,
};

import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    post: vi.fn(),
  },
  errorText: (error) => error.message,
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("EventCard booking restrictions", () => {
  it("disables booking when an event is sold out", () => {
    render(
      <EventCard
        event={{ ...futureEvent, seatsAvailable: 0 }}
        onBook={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: /sold out/i })).toBeDisabled();
  });

  it("disables booking when an event has started", () => {
    render(
      <EventCard
        event={{
          ...futureEvent,
          date: new Date(Date.now() - 86400000).toISOString(),
        }}
        onBook={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: /started/i })).toBeDisabled();
  });
});

describe("BookingModal validation", () => {
  it("disables confirmation when no seats are available", () => {
    render(
      <BookingModal
        event={{ ...futureEvent, seatsAvailable: 0 }}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: /confirm booking/i }),
    ).toBeDisabled();
  });

  it("starts with one ticket and prevents decreasing below one", () => {
    render(
      <BookingModal
        event={futureEvent}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: /remove ticket/i }),
    ).toBeDisabled();

    expect(screen.getByText("₹500")).toBeInTheDocument();
  });

  it("increases ticket quantity and updates the total price", () => {
    render(
      <BookingModal
        event={futureEvent}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /add ticket/i }));

    expect(screen.getByText("₹1,000")).toBeInTheDocument();
  });

  it("prevents selecting more tickets than available seats", () => {
    render(
      <BookingModal
        event={{ ...futureEvent, seatsAvailable: 2 }}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );

    const addButton = screen.getByRole("button", {
      name: /add ticket/i,
    });

    fireEvent.click(addButton);

    expect(addButton).toBeDisabled();
    expect(screen.getByText("₹1,000")).toBeInTheDocument();
  });

  it("disables booking for an event that has already started", () => {
    render(
      <BookingModal
        event={{
          ...futureEvent,
          date: new Date(Date.now() - 86400000).toISOString(),
        }}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: /confirm booking/i }),
    ).toBeDisabled();
  });
});

describe("BookingModal API interactions", () => {
  it("submits the selected ticket count and calls onSuccess", async () => {
    const onSuccess = vi.fn();
    api.post.mockResolvedValueOnce({ data: { success: true } });

    render(
      <BookingModal
        event={futureEvent}
        onClose={vi.fn()}
        onSuccess={onSuccess}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /add ticket/i }));

    fireEvent.click(screen.getByRole("button", { name: /confirm booking/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/events/event-123/book", {
        tickets: 2,
      });
      expect(onSuccess).toHaveBeenCalledOnce();
    });
  });

  it("displays an error when booking fails", async () => {
    const onSuccess = vi.fn();

    api.post.mockRejectedValueOnce(new Error("Not enough seats available"));

    render(
      <BookingModal
        event={futureEvent}
        onClose={vi.fn()}
        onSuccess={onSuccess}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /confirm booking/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Not enough seats available",
    );

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("prevents duplicate submissions while processing", async () => {
    let resolveRequest;

    api.post.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    render(
      <BookingModal
        event={futureEvent}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );

    const confirmButton = screen.getByRole("button", {
      name: /confirm booking/i,
    });

    fireEvent.click(confirmButton);
    fireEvent.click(confirmButton);

    expect(api.post).toHaveBeenCalledTimes(1);
    expect(confirmButton).toBeDisabled();

    resolveRequest({ data: { success: true } });

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledTimes(1);
    });
  });
});
