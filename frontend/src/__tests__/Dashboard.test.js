// frontend\src\_tests_\Dashboard.test.js

import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Dashboard from "../pages/Dashboard";

afterEach(cleanup);

test("renders student buttons", () => {
  localStorage.setItem("role", "student");
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  );

  expect(screen.getByText("📄 View Marks")).toBeInTheDocument();
  expect(screen.getByText("📅 View Attendance")).toBeInTheDocument();
});

test("renders teacher buttons", () => {
  localStorage.setItem("role", "teacher");
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  );

  expect(screen.getByText("⬆️ Upload Marks")).toBeInTheDocument();
  expect(screen.getByText("📝 Mark Attendance")).toBeInTheDocument();
});
