import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function LoginSuccess() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");

    if (token) {
      // save token
      localStorage.setItem("token", token);

      // redirect to dashboard
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  }, []);

  return <h2>Logging you in...</h2>;
}

export default LoginSuccess;