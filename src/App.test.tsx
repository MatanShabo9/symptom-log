import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import type { Entry } from "./types";

// Recharts needs real layout, which jsdom doesn't have.
vi.mock("./components/SeverityChart", () => ({ SeverityChart: () => <div data-testid="chart" /> }));

const existing: Entry = { id: "1", date: "2026-01-01", symptom: "headache", severity: 6, notes: "" };

function mockFetch() {
  let data = [existing];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        const created = { id: "2", ...JSON.parse(init.body as string) };
        data = [...data, created];
        return new Response(JSON.stringify(created), { status: 201 });
      }
      if (init?.method === "DELETE") {
        data = data.filter((e) => !url.endsWith(e.id));
        return new Response(null, { status: 204 });
      }
      const { searchParams } = new URL(url, "http://localhost");
      const from = searchParams.get("from");
      const to = searchParams.get("to");
      return new Response(JSON.stringify(data.filter((entry) =>
        (!from || entry.date >= from) && (!to || entry.date <= to)
      )), { status: 200 });
    }),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("App", () => {
  it("loads and shows existing entries", async () => {
    mockFetch();
    render(<App />);
    expect(await screen.findByText("headache", { selector: "strong" })).toBeInTheDocument();
    expect(screen.getByTestId("chart")).toBeInTheDocument();
  });

  it("sends date bounds to the API, includes both endpoints, and clears the filter", async () => {
    mockFetch();
    render(<App />);
    await screen.findByText("headache", { selector: "strong" });
    const setDate = async (label: string, value: string, url: string) => {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
      expect(fetch).toHaveBeenLastCalledWith(url, undefined);
      await waitFor(() => expect(screen.queryByText("Loading...")).not.toBeInTheDocument());
    };

    await setDate("From", "2026-01-01", "/api/entries?from=2026-01-01");
    await setDate("To", "2026-01-01", "/api/entries?from=2026-01-01&to=2026-01-01");
    expect(screen.getByText("headache", { selector: "strong" })).toBeInTheDocument();
    await setDate("From", "2026-01-02", "/api/entries?from=2026-01-02&to=2026-01-01");
    expect(screen.getByText("No entries match.")).toBeInTheDocument();
    await setDate("From", "", "/api/entries?to=2026-01-01");
    await setDate("To", "2025-12-31", "/api/entries?to=2025-12-31");
    expect(screen.getByText("No entries match.")).toBeInTheDocument();
    await setDate("To", "", "/api/entries");
    expect(screen.getByText("headache", { selector: "strong" })).toBeInTheDocument();
  });

  it("keeps the date field focused while entries reload", async () => {
    mockFetch();
    render(<App />);
    await screen.findByText("headache", { selector: "strong" });
    const from = screen.getByLabelText("From");
    from.focus();
    fireEvent.change(from, { target: { value: "2026-01-01" } });
    await screen.findByText("headache", { selector: "strong" });
    expect(from).toHaveFocus();
    expect(screen.getByLabelText("From")).toBe(from);
  });

  it("saves an out-of-range entry without showing it until the range is cleared", async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("headache", { selector: "strong" });
    fireEvent.change(screen.getByLabelText("To"), { target: { value: "2026-01-01" } });
    await screen.findByText("headache", { selector: "strong" });
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2026-01-02" } });
    await user.type(screen.getByPlaceholderText("e.g. headache"), "fatigue");
    await user.click(screen.getByRole("button", { name: "Add entry" }));
    expect(screen.queryByText("fatigue", { selector: "strong" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("To"), { target: { value: "" } });
    expect(await screen.findByText("fatigue", { selector: "strong" })).toBeInTheDocument();
  });

  it("adds a new entry through the form", async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("headache", { selector: "strong" });

    await user.type(screen.getByPlaceholderText("e.g. headache"), "fatigue");
    await user.click(screen.getByRole("button", { name: "Add entry" }));

    expect(await screen.findByText("fatigue", { selector: "strong" })).toBeInTheDocument();
  });

  it("validates an empty symptom without calling the API", async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("headache", { selector: "strong" });

    await user.click(screen.getByRole("button", { name: "Add entry" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Please enter a symptom");
    expect(fetch).toHaveBeenCalledTimes(1); // only the initial load
  });

  it("deletes an entry", async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: /delete headache/i }));
    await waitFor(() => expect(screen.getByText("No entries match.")).toBeInTheDocument());
  });
});
