import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Admin from "./Admin";
import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
  errorText: (error) =>
    error.response?.data?.error || "Something went wrong. Please try again.",
}));

const sampleEvent = {
  _id: "event-1",
  code: "MUSIC2027",
  name: "Music Festival",
  venue: "Mumbai",
  category: "concert",
  date: "2027-06-15T18:00:00.000Z",
  price: 500,
  seatsAvailable: 100,
  description: "Live music festival",
  imageUrl: "",
};

describe("Admin Dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays events returned by the API", async () => {
    api.get.mockResolvedValue({
      data: {
        events: [sampleEvent],
      },
    });

    render(<Admin />);

    expect(await screen.findByText("Music Festival")).toBeInTheDocument();

    expect(screen.getByText("MUSIC2027")).toBeInTheDocument();
    expect(screen.getByText(/Mumbai/)).toBeInTheDocument();

    expect(api.get).toHaveBeenCalledWith("/events");
  });

  it("shows an empty state when no events exist", async () => {
    api.get.mockResolvedValue({
      data: {
        events: [],
      },
    });

    render(<Admin />);

    expect(
      await screen.findByText(/No upcoming events yet/i),
    ).toBeInTheDocument();
  });

  it("creates a new event and refreshes the event list", async () => {
    api.get
      .mockResolvedValueOnce({
        data: { events: [] },
      })
      .mockResolvedValueOnce({
        data: { events: [sampleEvent] },
      });

    api.post.mockResolvedValue({
      data: { event: sampleEvent },
    });

    render(<Admin />);

    await screen.findByText(/No upcoming events yet/i);

    fireEvent.change(screen.getByLabelText(/Event code/i), {
      target: { value: "MUSIC2027" },
    });

    fireEvent.change(screen.getByLabelText(/Event name/i), {
      target: { value: "Music Festival" },
    });

    fireEvent.change(screen.getByLabelText(/^Venue$/i), {
      target: { value: "Mumbai" },
    });

    fireEvent.change(screen.getByLabelText(/Date & time/i), {
      target: { value: "2027-06-15T18:00" },
    });

    fireEvent.change(screen.getByLabelText(/Ticket price/i), {
      target: { value: "500" },
    });

    fireEvent.change(screen.getByLabelText(/Available seats/i), {
      target: { value: "100" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Create event/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        "/events",
        expect.objectContaining({
          code: "MUSIC2027",
          name: "Music Festival",
          venue: "Mumbai",
          price: 500,
          seatsAvailable: 100,
        }),
      );
    });

    expect(await screen.findByText("Music Festival")).toBeInTheDocument();

    expect(screen.getByRole("status")).toHaveTextContent("Event created");
  });

  it("displays an error when the event code already exists", async () => {
    api.get.mockResolvedValue({
      data: { events: [] },
    });

    api.post.mockRejectedValue({
      response: {
        data: {
          error: "Event code already exists",
        },
      },
    });

    render(<Admin />);

    await screen.findByText(/No upcoming events yet/i);

    fireEvent.change(screen.getByLabelText(/Event code/i), {
      target: { value: "MUSIC2027" },
    });

    fireEvent.change(screen.getByLabelText(/Event name/i), {
      target: { value: "Another Festival" },
    });

    fireEvent.change(screen.getByLabelText(/^Venue$/i), {
      target: { value: "Delhi" },
    });

    fireEvent.change(screen.getByLabelText(/Date & time/i), {
      target: { value: "2027-06-15T18:00" },
    });

    fireEvent.change(screen.getByLabelText(/Ticket price/i), {
      target: { value: "500" },
    });

    fireEvent.change(screen.getByLabelText(/Available seats/i), {
      target: { value: "100" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Create event/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Event code already exists",
    );

    expect(api.post).toHaveBeenCalledTimes(1);
  });

  it("loads an existing event into the form and saves changes", async () => {
    api.get.mockResolvedValue({
      data: { events: [sampleEvent] },
    });

    api.put.mockResolvedValue({
      data: {
        event: {
          ...sampleEvent,
          name: "Updated Music Festival",
          price: 750,
        },
      },
    });

    render(<Admin />);

    expect(await screen.findByText("Music Festival")).toBeInTheDocument();

    // Admin.jsx scrolls to the top when editing.
    window.scrollTo = vi.fn();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Edit Music Festival/i,
      }),
    );

    expect(
      screen.getByRole("heading", { name: /Edit event/i }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/Event code/i)).toHaveValue("MUSIC2027");

    expect(screen.getByLabelText(/Event name/i)).toHaveValue("Music Festival");

    // Update the name and ticket price.
    fireEvent.change(screen.getByLabelText(/Event name/i), {
      target: { value: "Updated Music Festival" },
    });

    fireEvent.change(screen.getByLabelText(/Ticket price/i), {
      target: { value: "750" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /Save changes/i,
      }),
    );

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        "/events/event-1",
        expect.objectContaining({
          code: "MUSIC2027",
          name: "Updated Music Festival",
          price: 750,
        }),
      );
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Event updated",
    );

    expect(
      screen.getByRole("heading", { name: /Create an event/i }),
    ).toBeInTheDocument();
  });

  it("cancels editing without updating the event", async () => {
    api.get.mockResolvedValue({
      data: { events: [sampleEvent] },
    });

    render(<Admin />);

    await screen.findByText("Music Festival");

    window.scrollTo = vi.fn();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Edit Music Festival/i,
      }),
    );

    expect(
      screen.getByRole("heading", { name: /Edit event/i }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Cancel edit/i,
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: /Create an event/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/Event name/i)).toHaveValue("");

    expect(api.put).not.toHaveBeenCalled();
  });

  it("does not delete an event when confirmation is rejected", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);

    try {
      api.get.mockResolvedValue({
        data: { events: [sampleEvent] },
      });

      render(<Admin />);

      await screen.findByText("Music Festival");

      fireEvent.click(
        screen.getByRole("button", {
          name: /Delete Music Festival/i,
        }),
      );

      expect(confirmSpy).toHaveBeenCalled();

      expect(api.delete).not.toHaveBeenCalled();

      expect(screen.getByText("Music Festival")).toBeInTheDocument();
    } finally {
      confirmSpy.mockRestore();
    }
  });

  it("shows an error and retains the event when deletion fails", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    try {
      api.get.mockResolvedValue({
        data: { events: [sampleEvent] },
      });

      api.delete.mockRejectedValue({
        response: {
          data: {
            error: "Unable to delete event",
          },
        },
      });

      render(<Admin />);

      await screen.findByText("Music Festival");

      fireEvent.click(
        screen.getByRole("button", {
          name: /Delete Music Festival/i,
        }),
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Unable to delete event",
      );

      expect(screen.getByText("Music Festival")).toBeInTheDocument();

      expect(api.delete).toHaveBeenCalledTimes(1);
    } finally {
      confirmSpy.mockRestore();
    }
  });

  it("adds seats to an event and refreshes its inventory", async () => {
    const promptSpy = vi.spyOn(window, "prompt").mockReturnValue("25");

    try {
      api.get
        .mockResolvedValueOnce({
          data: { events: [sampleEvent] },
        })
        .mockResolvedValueOnce({
          data: {
            events: [{ ...sampleEvent, seatsAvailable: 125 }],
          },
        });

      api.post.mockResolvedValue({
        data: { message: "Seats added successfully" },
      });

      render(<Admin />);

      await screen.findByText("Music Festival");

      fireEvent.click(
        screen.getByRole("button", {
          name: /Add seats to Music Festival/i,
        }),
      );

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith("/events/event-1/add-seats", {
          seats: 25,
        });
      });

      expect(await screen.findByText(/125 seats/i)).toBeInTheDocument();

      expect(api.get).toHaveBeenCalledTimes(2);
    } finally {
      promptSpy.mockRestore();
    }
  });

  it.each([
    ["0", "zero"],
    ["-5", "negative"],
    ["2.5", "decimal"],
    ["abc", "non-numeric"],
    ["", "empty"],
  ])("rejects %s (%s) when adding seats", async (input) => {
    const promptSpy = vi.spyOn(window, "prompt").mockReturnValue(input);

    try {
      api.get.mockResolvedValue({
        data: { events: [sampleEvent] },
      });

      render(<Admin />);

      await screen.findByText("Music Festival");

      fireEvent.click(
        screen.getByRole("button", {
          name: /Add seats to Music Festival/i,
        }),
      );

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Enter a positive whole number",
      );

      expect(api.post).not.toHaveBeenCalled();
    } finally {
      promptSpy.mockRestore();
    }
  });

  it.each([
    ["0", "zero"],
    ["-5", "negative"],
    ["2.5", "decimal"],
    ["abc", "non-numeric"],
    ["", "empty"],
  ])("rejects %s (%s) when adding seats", async (input) => {
    const promptSpy = vi.spyOn(window, "prompt").mockReturnValue(input);

    try {
      api.get.mockResolvedValue({
        data: { events: [sampleEvent] },
      });

      render(<Admin />);

      await screen.findByText("Music Festival");

      fireEvent.click(
        screen.getByRole("button", {
          name: /Add seats to Music Festival/i,
        }),
      );

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Enter a positive whole number",
      );

      expect(api.post).not.toHaveBeenCalled();
    } finally {
      promptSpy.mockRestore();
    }
  });

  it("does not add seats when the prompt is cancelled", async () => {
    const promptSpy = vi.spyOn(window, "prompt").mockReturnValue(null);

    try {
      api.get.mockResolvedValue({
        data: { events: [sampleEvent] },
      });

      render(<Admin />);

      await screen.findByText("Music Festival");

      fireEvent.click(
        screen.getByRole("button", {
          name: /Add seats to Music Festival/i,
        }),
      );

      expect(api.post).not.toHaveBeenCalled();
      expect(screen.getByText(/100 seats/i)).toBeInTheDocument();
    } finally {
      promptSpy.mockRestore();
    }
  });

  it("shows an error when adding seats fails", async () => {
    const promptSpy = vi.spyOn(window, "prompt").mockReturnValue("25");

    try {
      api.get.mockResolvedValue({
        data: { events: [sampleEvent] },
      });

      api.post.mockRejectedValue({
        response: {
          data: { error: "Unable to add seats" },
        },
      });

      render(<Admin />);

      await screen.findByText("Music Festival");

      fireEvent.click(
        screen.getByRole("button", {
          name: /Add seats to Music Festival/i,
        }),
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Unable to add seats",
      );

      expect(screen.getByText(/100 seats/i)).toBeInTheDocument();
      expect(api.post).toHaveBeenCalledTimes(1);
    } finally {
      promptSpy.mockRestore();
    }
  });

  it("prevents duplicate event creation while the request is pending", async () => {
    let resolveCreation;

    api.get.mockResolvedValue({
      data: { events: [] },
    });

    api.post.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCreation = resolve;
        }),
    );

    render(<Admin />);

    await screen.findByText(/No upcoming events yet/i);

    fireEvent.change(screen.getByLabelText(/Event code/i), {
      target: { value: "MUSIC2027" },
    });

    fireEvent.change(screen.getByLabelText(/Event name/i), {
      target: { value: "Music Festival" },
    });

    fireEvent.change(screen.getByLabelText(/^Venue$/i), {
      target: { value: "Mumbai" },
    });

    fireEvent.change(screen.getByLabelText(/Date & time/i), {
      target: { value: "2027-06-15T18:00" },
    });

    fireEvent.change(screen.getByLabelText(/Ticket price/i), {
      target: { value: "500" },
    });

    fireEvent.change(screen.getByLabelText(/Available seats/i), {
      target: { value: "100" },
    });

    const createButton = screen.getByRole("button", {
      name: /Create event/i,
    });

    fireEvent.click(createButton);
    fireEvent.click(createButton);

    expect(api.post).toHaveBeenCalledTimes(1);

    expect(createButton).toBeDisabled();

    resolveCreation({
      data: { event: sampleEvent },
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Event created",
    );
  });
});
