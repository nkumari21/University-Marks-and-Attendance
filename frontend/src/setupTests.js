// frontend\src\setupTests.js

import "@testing-library/jest-dom";

// Hide React Router v7 future warnings during tests
const originalWarn = console.warn;
console.warn = (...args) => {
  if (
    typeof args[0] === "string" &&
    args[0].includes("React Router Future Flag Warning")
  ) {
    return; // skip warning
  }
  originalWarn(...args);
};

