import { useState } from "react";
import axios from "axios";

export default function App({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isRegister) {
        await axios.post("http://localhost:8080/auth/register", { email, password });
      }
      const res = await axios.post("http://localhost:8080/auth/login", { email, password });
      const token = res.data.token;

      localStorage.setItem("jwt", token);
      localStorage.setItem("email", email);
      onLogin(email); // Notify Shell that user logged in
    } catch (err) {
      console.error(err);
      alert("Login/Register failed");
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "2rem auto" }}>
      <h2>{isRegister ? "Register" : "Login"}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <br />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <br />
        <button type="submit">{isRegister ? "Register" : "Login"}</button>
      </form>
      <button onClick={() => setIsRegister(!isRegister)} style={{ marginTop: "1rem" }}>
        {isRegister ? "Go to Login" : "Go to Register"}
      </button>
    </div>
  );
}
