import { createContext, useContext, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  initialInquiries,
  initialAudit,
  initialRates,
  initialUsers,
  type Inquiry,
  type Role,
  type User,
  type Audit,
  type Rates,
} from "./model";
interface Store {
  inquiries: Inquiry[];
  user: User;
  signedIn: boolean;
  users: User[];
  audit: Audit[];
  rates: Rates;
  setRates: (r: Rates) => void;
  setUsers: (u: User[]) => void;
  switchRole: (r: Role) => void;
  signOut: () => void;
  login: (email: string, password: string) => boolean;
  update: (id: string, patch: Partial<Inquiry>, action?: string, reason?: string) => void;
  add: (i: Inquiry) => void;
  log: (action: string, record: string, previous?: string, value?: string) => void;
}
const Context = createContext<Store | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [users, updateUsers] = useState(initialUsers);
  const [user, setUser] = useState<User>(
    initialUsers[0] ?? {
      name: "Priya Sharma",
      email: "maker@firststeps.com",
      role: "Maker",
      active: true,
      customers: [],
    },
  );
  const [signedIn, setSignedIn] = useState(false);
  const [audit, setAudit] = useState(initialAudit);
  const [rates, setRates] = useState(initialRates);
  function setUsers(next: User[]) {
    updateUsers(next);
    const current = next.find((u) => u.email === user.email);
    if (current) {
      setUser(current);
      if (!current.active) setSignedIn(false);
    }
  }
  function log(action: string, record: string, previous = "", value = "") {
    setAudit((a) => [
      {
        id: crypto.randomUUID(),
        user: user.name,
        action,
        record,
        previous,
        value,
        time: new Date().toISOString(),
      },
      ...a,
    ]);
  }
  function update(id: string, patch: Partial<Inquiry>, action = "Record updated", reason = "") {
    setInquiries((a) => a.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    const old = inquiries.find((i) => i.id === id);
    log(
      action,
      id,
      patch.status
        ? (old?.status ?? "")
        : JSON.stringify(
            old && Object.fromEntries(Object.keys(patch).map((k) => [k, old[k as keyof Inquiry]])),
          ),
      JSON.stringify(patch) + (reason ? " · Reason: " + reason : ""),
    );
  }
  function add(i: Inquiry) {
    setInquiries((a) => [i, ...a]);
    log("Inquiry created", i.id, "", i.style);
    toast.success("Inquiry saved");
  }
  function switchRole(role: Role) {
    const u = users.find((u) => u.role === role && u.active);
    if (u) {
      setUser(u);
      setSignedIn(true);
      toast.success(`Switched to ${role}`);
    }
  }
  function login(email: string, password: string) {
    const u = users.find((u) => u.email === email && u.active);
    if (!u || password !== "Demo@123") return false;
    setUser(u);
    setSignedIn(true);
    log("Demo sign in", u.email);
    return true;
  }
  return (
    <Context.Provider
      value={{
        inquiries,
        user,
        users,
        audit,
        rates,
        signedIn,
        setRates,
        setUsers,
        switchRole,
        signOut: () => setSignedIn(false),
        login,
        update,
        add,
        log,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useDemo() {
  const store = useContext(Context);
  if (!store) throw new Error("DemoProvider is required");
  return store;
}
