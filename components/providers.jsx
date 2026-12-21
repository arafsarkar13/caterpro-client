"use client";

import { ToastContainer } from "react-toastify";

// Toast messages (success and error) appear through this container.
export default function Providers() {
  return <ToastContainer position="top-right" autoClose={3500} theme="colored" />;
}
