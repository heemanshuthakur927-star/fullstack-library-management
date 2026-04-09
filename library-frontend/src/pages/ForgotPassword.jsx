import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendLink = async () => {
    if (!email) {
      toast.error("Enter email");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post("http://localhost:5000/send-link", {
        email
      });

      if (res.data.success) {
        toast.success("Login link sent to your Gmail");
      } else {
        toast.error(res.data.message);
      }

    } catch (err) {
      console.log(err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animated-bg">
      <motion.div
        style={styles.card}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2> Login via Email</h2>

        <input
          style={styles.input}
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <motion.button
          style={styles.button}
          onClick={handleSendLink}
          whileHover={{ scale: 1.05 }}
          disabled={loading}
        >
          {loading ? "Sending..." : "Send Login Link"}
        </motion.button>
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
    boxShadow: "0 8px 20px rgba(0,0,0,0.2)"
  },

  input: {
    padding: "10px",
    borderRadius: "5px",
    border: "1px solid #ccc"
  },

  button: {
    padding: "12px",
    background: "#28a745",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
  }
};

export default ForgotPassword;