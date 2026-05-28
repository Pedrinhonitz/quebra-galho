import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Logo } from "./Logo";

vi.mock("next/image", () => ({
  default: (props: { alt: string }) => <img alt={props.alt} />,
}));

describe("Logo", () => {
  it("renders wordmark with Quebra and Galho", () => {
    render(<Logo variant="wordmark" />);
    expect(screen.getByText("Quebra")).toBeInTheDocument();
    expect(screen.getByText("Galho")).toBeInTheDocument();
  });
});
