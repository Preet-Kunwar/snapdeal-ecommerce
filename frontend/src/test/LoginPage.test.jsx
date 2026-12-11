import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../context/AuthContext";
import LoginPage from "../pages/LoginPage";

describe("LoginPage", () => {
  it("submits credentials and displays API errors when login fails", async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockRejectedValue({
      response: { data: { detail: "No active account found with the given credentials" } },
    });

    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ login: loginMock }}>
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/username/i), "customer");
    await user.type(screen.getByLabelText(/password/i), "wrongpass");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(loginMock).toHaveBeenCalledWith({
      username: "customer",
      password: "wrongpass",
    });
    expect(
      await screen.findByText(/no active account found with the given credentials/i)
    ).toBeInTheDocument();
  });
});
