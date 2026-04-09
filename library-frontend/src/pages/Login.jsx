import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import "../App.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Enter all fields");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post("http://localhost:5000/login", {
        email,
        password
      });

      if (res.data.success) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
        toast.success("Login successful");
        navigate("/dashboard");
      } else {
        toast.error(res.data.message || "Invalid credentials");
      }

    } catch (err) {
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animated-bg">
      <motion.div
        style={styles.card}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h2 style={styles.title}> Library Login</h2>

        <input
          style={styles.input}
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          style={styles.input}
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <motion.button
          style={styles.button}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </motion.button>

        {/* Divider */}
        <div style={styles.divider}></div>

        {/* Forgot Password */}
        <p
          onClick={() => navigate("/forgot-password")}
          style={styles.link}
        >
          Forgot Password?
        </p>

        {/* Register */}
        <p
          onClick={() => navigate("/register")}
          style={styles.link}
        >
          Create Account
        </p>
      </motion.div>
    </div>
  );
}

const styles = {
  card: {
    background: "rgba(255,255,255,0.9)",
    padding: "30px",
    borderRadius: "15px",
    width: "350px",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
    backdropFilter: "blur(10px)"
  },

  title: {
    textAlign: "center"
  },

  input: {
    padding: "10px",
    borderRadius: "5px",
    border: "1px solid #ccc",
    outline: "none"
  },

  button: {
    padding: "12px",
    background: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
  },

  divider: {
    height: "1px",
    background: "#ddd",
    margin: "10px 0"
  },

  link: {
    color: "#007bff",
    cursor: "pointer",
    textAlign: "center",
    fontSize: "14px"
  }
};

export default Login;