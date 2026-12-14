import { render, screen, waitFor } from "@testing-library/react";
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
      return new Response(JSON.stringify(data), { status: 200 });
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
