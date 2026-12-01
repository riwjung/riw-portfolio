import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("placeholder home page", () => {
  it("shows the site name as the main heading", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1, name: "Riw Portfolio" })).toBeInTheDocument();
  });
});
