import { useState } from "react";

export default function AuthForm({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const apiBase = "http://localhost:8080/auth";

  const register = async () => {
    try {
      await fetch(`${apiBase}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      setMessage("Registered successfully! You can now log in.");
    } catch (err) {
      setMessage("Registration failed.");
    }
  };

  const login = async () => {
    try {
      const res = await fetch(`${apiBase}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      localStorage.setItem("jwt", data.token);
      onLogin(email);
      setMessage("Logged in!");
    } catch (err) {
      setMessage("Login failed.");
    }
  };

  return (
    <div>
      <h2>Auth</h2>
      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={register}>Register</button>
      <button onClick={login}>Login</button>
      <div>{message}</div>
    </div>
  );
}
