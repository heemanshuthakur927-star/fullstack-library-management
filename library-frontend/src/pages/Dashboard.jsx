import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  // ✅ NEW AUTH SYSTEM
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  // ================= FETCH BOOKS =================
  const fetchBooks = async () => {
    try {
      const res = await fetch("http://localhost:5000/books");
      const data = await res.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log(err);
      setBooks([]);
    }
  };

  // ================= LOAD =================
  useEffect(() => {
    // ✅ FIXED AUTH CHECK
    if (!token && !user) {
      navigate("/");
    } else {
      fetchBooks();
    }
  }, []);

  // ================= LOGOUT =================
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token"); // ✅ IMPORTANT
    navigate("/");
  };

  // ================= ADD BOOK =================
  const addBook = async () => {
    if (!title || !author) return;

    await fetch("http://localhost:5000/books", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        role: user?.role || "user" // fallback
      },
      body: JSON.stringify({ title, author })
    });

    setTitle("");
    setAuthor("");
    fetchBooks();
  };

  // ================= DELETE =================
  const deleteBook = async (id) => {
    await fetch(`http://localhost:5000/books/${id}`, {
      method: "DELETE",
      headers: {
        role: user?.role || "user"
      }
    });

    fetchBooks();
  };

  // ================= ISSUE =================
  const issueBook = async (id) => {
    await fetch(`http://localhost:5000/books/issue/${id}`, {
      method: "PUT",
      headers: {
        email: user?.email || ""
      }
    });

    fetchBooks();
  };

  // ================= RETURN =================
  const returnBook = async (id) => {
    await fetch(`http://localhost:5000/books/return/${id}`, {
      method: "PUT",
      headers: {
        role: user?.role || "user"
      }
    });

    fetchBooks();
  };

  // ================= UI =================
  return (
    <div style={styles.container}>
      
      {/* HEADER */}
      <div style={styles.header}>
        <h1> Library Dashboard</h1>

        <button style={styles.logoutBtn} onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>

      {/* ADD BOOK */}
      {user?.role === "admin" && (
        <div style={styles.addBox}>
          <input
            style={styles.input}
            placeholder="Book Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <input
            style={styles.input}
            placeholder="Author Name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />

          <button style={styles.addBtn} onClick={addBook}>
             Add Book
          </button>
        </div>
      )}

      {/* SEARCH */}
      <input
        style={styles.search}
        placeholder=" Search books..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* BOOK LIST */}
      <div style={styles.grid}>
        {books
          .filter((b) =>
            b.title.toLowerCase().includes(search.toLowerCase())
          )
          .map((book) => (
            <div key={book.id} style={styles.card}>
              
              <p><b> {book.title}</b></p>
              <p> {book.author}</p>
              <p>
                Status:{" "}
                <b>
                  {book.available === 1 ? "Available" : "Issued"}
                </b>
              </p>

              {book.available === 1 ? (
                <button
                  style={styles.issueBtn}
                  onClick={() => issueBook(book.id)}
                >
                  Issue
                </button>
              ) : (
                <button
                  style={styles.returnBtn}
                  onClick={() => returnBook(book.id)}
                >
                  Return
                </button>
              )}

              {user?.role === "admin" && (
                <button
                  style={{
                    ...styles.deleteBtn,
                    background:
                      book.available === 1 ? "#dc3545" : "#aaa",
                    cursor:
                      book.available === 1
                        ? "pointer"
                        : "not-allowed"
                  }}
                  disabled={book.available !== 1}
                  onClick={() => deleteBook(book.id)}
                >
                  Delete
                </button>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}

// ================= STYLES =================
const styles = {
  container: {
    padding: "20px",
    background: "#f4f6f9",
    minHeight: "100vh"
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px"
  },

  logoutBtn: {
    padding: "8px 12px",
    background: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "5px"
  },

  addBox: {
    marginBottom: "20px"
  },

  input: {
    padding: "10px",
    marginRight: "10px",
    borderRadius: "5px",
    border: "1px solid #ccc"
  },

  addBtn: {
    padding: "10px",
    background: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "5px"
  },

  search: {
    padding: "10px",
    width: "300px",
    marginBottom: "20px"
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "20px"
  },

  card: {
    background: "#fff",
    padding: "15px",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
  },

  issueBtn: {
    background: "#007bff",
    color: "white",
    border: "none",
    padding: "8px",
    marginRight: "5px",
    borderRadius: "5px"
  },

  returnBtn: {
    background: "#ffc107",
    border: "none",
    padding: "8px",
    borderRadius: "5px"
  },

  deleteBtn: {
    color: "white",
    border: "none",
    padding: "8px",
    marginTop: "10px",
    borderRadius: "5px"
  }
};

export default Dashboard;