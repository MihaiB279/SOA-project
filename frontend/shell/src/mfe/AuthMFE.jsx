import { useState } from "react";

const API_BASE = "http://localhost:80"; // nginx load balancer

export default function AuthMFE({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        const regRes = await fetch(`${API_BASE}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (!regRes.ok) {
          throw new Error("Registration failed");
        }
      }

      const loginRes = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!loginRes.ok) {
        throw new Error("Login failed");
      }

      const data = await loginRes.json();
      localStorage.setItem("jwt", data.token);
      localStorage.setItem("email", email);
      onLogin(email);
    } catch (err) {
      console.error(err);
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      display: "flex", 
      justifyContent: "center", 
      alignItems: "center", 
      minHeight: "100vh",
      padding: "20px"
    }}>
      <div style={{ 
        maxWidth: "420px", 
        width: "100%",
        padding: "2.5rem", 
        backgroundColor: "white", 
        borderRadius: "16px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
      }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "48px", marginBottom: "10px" }}>📚</div>
          <h2 style={{ margin: "0 0 8px 0", color: "#1a1a2e", fontSize: "1.8rem" }}>
            Study Room Booking
          </h2>
          <p style={{ color: "#666", margin: 0 }}>
            {isRegister ? "Create your account" : "Welcome back!"}
          </p>
        </div>
        
        {error && (
          <div style={{ 
            padding: "12px 16px", 
            backgroundColor: "#ffebee", 
            color: "#c62828", 
            borderRadius: "8px", 
            marginBottom: "1.5rem",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#555", fontWeight: "500", fontSize: "14px" }}>
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ 
                width: "100%", 
                padding: "12px 16px", 
                borderRadius: "8px", 
                border: "2px solid #e0e0e0",
                fontSize: "16px",
                transition: "border-color 0.2s",
                boxSizing: "border-box",
                outline: "none"
              }}
              onFocus={(e) => e.target.style.borderColor = "#667eea"}
              onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
            />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#555", fontWeight: "500", fontSize: "14px" }}>
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ 
                width: "100%", 
                padding: "12px 16px", 
                borderRadius: "8px", 
                border: "2px solid #e0e0e0",
                fontSize: "16px",
                transition: "border-color 0.2s",
                boxSizing: "border-box",
                outline: "none"
              }}
              onFocus={(e) => e.target.style.borderColor = "#667eea"}
              onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: loading ? "#ccc" : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "16px",
              fontWeight: "600",
              transition: "transform 0.2s, box-shadow 0.2s"
            }}
          >
            {loading ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
          </button>
        </form>
        
        <div style={{ 
          marginTop: "1.5rem", 
          textAlign: "center",
          paddingTop: "1.5rem",
          borderTop: "1px solid #eee"
        }}>
          <span style={{ color: "#666", fontSize: "14px" }}>
            {isRegister ? "Already have an account?" : "Don't have an account?"}
          </span>
          <button
            onClick={() => setIsRegister(!isRegister)}
            style={{
              marginLeft: "8px",
              padding: "0",
              backgroundColor: "transparent",
              border: "none",
              color: "#667eea",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600"
            }}
          >
            {isRegister ? "Sign In" : "Sign Up"}
          </button>
        </div>
      </div>
    </div>
  );
}
