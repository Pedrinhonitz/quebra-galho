import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PasswordStrength } from "./PasswordStrength";
import styles from "./PasswordStrength.module.css";

describe("PasswordStrength", () => {
  it("shows no active segments for empty password", () => {
    const { container } = render(<PasswordStrength password="" />);
    expect(container.querySelectorAll(`.${styles.active}`).length).toBe(0);
  });

  it("activates segments as password strength increases", () => {
    const { container, rerender } = render(
      <PasswordStrength password="short" />,
    );
    expect(container.querySelectorAll(`.${styles.active}`).length).toBe(0);

    rerender(<PasswordStrength password="longenough" />);
    expect(container.querySelectorAll(`.${styles.active}`).length).toBe(1);

    rerender(<PasswordStrength password="Longenough1" />);
    expect(container.querySelectorAll(`.${styles.active}`).length).toBe(2);

    rerender(<PasswordStrength password="Longenough1!" />);
    expect(container.querySelectorAll(`.${styles.active}`).length).toBe(3);
  });
});
