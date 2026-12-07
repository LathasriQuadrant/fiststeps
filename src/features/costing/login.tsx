import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.png.asset.json";
import { useDemo } from "./store";
import { initialInquiries, type Role } from "./model";
export function Login() {
  const { login } = useDemo();
  const [email, setEmail] = useState("maker@firststeps.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="login-page">
      <section className="login-visual">
        <img src={logo.url} alt="First Steps Babywear" />
        <div className="eyebrow">First Steps Babywear</div>
        <h1>
          Intelligent Garment
          <br />
          Costing Platform
        </h1>
        <p>Intelligent Garment Costing & Product Analysis</p>
        <div className="login-garments">
          {initialInquiries.map((i) => (
            <img key={i.id} src={i.image} alt={i.description} />
          ))}
        </div>
      </section>
      <form
        className="login-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!login(email, password))
            setError("Enter an active demo account and the demo password.");
        }}
      >
        <ShieldCheck size={27} className="text-primary mb-5" />
        <h2>Welcome back</h2>
        <p>Sign in to your First Steps workspace.</p>
        <label className="field">
          Email address
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <div className="actions mb-5 justify-between">
          <label className="text-xs">
            <input type="checkbox" /> Remember me
          </label>
          <Button
            variant="link"
            size="sm"
            type="button"
            onClick={() => toast.info("Demo password: Demo@123")}
          >
            Forgot password?
          </Button>
        </div>
        {error && <p className="text-destructive">{error}</p>}
        <Button type="submit" className="w-full">
          Sign in
          <ArrowRight size={16} />
        </Button>
        <div className="mt-8 border-t border-border pt-5">
          <p className="mb-3">Demo accounts · Password: Demo@123</p>
          <div className="actions">
            {(["Maker", "Checker", "Admin"] as Role[]).map((role) => (
              <Button
                key={role}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setEmail(role.toLowerCase() + "@firststeps.com");
                  setPassword("Demo@123");
                  setError("");
                }}
              >
                {role}
              </Button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
