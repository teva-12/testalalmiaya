import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

const auth = vi.hoisted(() => ({ state: { user: null as unknown, role: null as string | null, ready: true } }));
vi.mock("../auth/AuthContext", () => ({
  useAuth: () => auth.state,
  homeFor: (r: string | null) => (r === "Admin" ? "/app/admin" : r === "Freelancer" ? "/app/freelancer" : r === "Client" ? "/app/client" : "/login"),
}));

import { Guard } from "../App";

function Where() { const l = useLocation(); return <div data-testid="where">{l.pathname + l.search}</div>; }
function setup(role: "Admin" | undefined, path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<Where />} />
        <Route path="/app/client" element={<Where />} />
        <Route path="/app/admin" element={<Guard role={role}><p>secret admin page</p></Guard>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Guard", () => {
  it("sends a visitor to the login page and remembers where they were going", () => {
    auth.state = { user: null, role: null, ready: true };
    setup("Admin", "/app/admin");
    expect(screen.getByTestId("where")).toHaveTextContent("/login?next=%2Fapp%2Fadmin");
  });
  it("sends a client away from an admin page to their own home", () => {
    auth.state = { user: { id: "1" }, role: "Client", ready: true };
    setup("Admin", "/app/admin");
    expect(screen.getByTestId("where")).toHaveTextContent("/app/client");
  });
  it("lets an admin in", () => {
    auth.state = { user: { id: "1" }, role: "Admin", ready: true };
    setup("Admin", "/app/admin");
    expect(screen.getByText("secret admin page")).toBeInTheDocument();
  });
});
