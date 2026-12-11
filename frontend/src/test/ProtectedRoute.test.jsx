import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import AdminRoute from "../components/AdminRoute";
import ProtectedRoute from "../components/ProtectedRoute";
import { AuthContext } from "../context/AuthContext";

describe("Route Guards", () => {
  it("redirects unauthenticated user to /login from ProtectedRoute", () => {
    render(
      <MemoryRouter initialEntries={["/cart"]}>
        <AuthContext.Provider value={{ isAuthenticated: false, isAdmin: false, loading: false }}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <div>Cart Screen</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByText("Login Screen")).toBeInTheDocument();
  });

  it("redirects non-admin customer away from AdminRoute", () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AuthContext.Provider value={{ isAuthenticated: true, isAdmin: false, loading: false }}>
          <Routes>
            <Route path="/" element={<div>Storefront Home</div>} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <div>Admin Panel</div>
                </AdminRoute>
              }
            />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByText("Storefront Home")).toBeInTheDocument();
  });

  it("allows admin user into AdminRoute", () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AuthContext.Provider value={{ isAuthenticated: true, isAdmin: true, loading: false }}>
          <Routes>
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <div>Admin Panel</div>
                </AdminRoute>
              }
            />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByText("Admin Panel")).toBeInTheDocument();
  });
});
