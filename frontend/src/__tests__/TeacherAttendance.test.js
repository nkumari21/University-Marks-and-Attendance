// frontend\src\_tests\TeacherAttendance.test.js

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import TeacherAttendance from "../pages/TeacherAttendance";
jest.mock("axios"); 

test("renders input fields and button", () => {
  render(
    <MemoryRouter>
      <TeacherAttendance />
    </MemoryRouter>
  );

  expect(screen.getByPlaceholderText("Student Email")).toBeInTheDocument();
  expect(screen.getByPlaceholderText("Subject")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Mark Attendance/i })).toBeInTheDocument();
});
