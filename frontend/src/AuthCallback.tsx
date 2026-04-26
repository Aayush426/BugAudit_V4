import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const token = params.get("token");
    const name = params.get("name");
    const email = params.get("email");
    const picture = params.get("picture");

    if (token) {
      // ✅ store token
      localStorage.setItem("token", token);

      // ✅ store user (VERY IMPORTANT)
      if (email) {
        localStorage.setItem(
          "user",
          JSON.stringify({
            name,
            email,
            picture
          })
        );
      }

      // clean URL
      window.history.replaceState({}, document.title, "/dashboard");

      navigate("/dashboard");
    } else {
      const existingToken = localStorage.getItem("token");

      if (existingToken) {
        navigate("/dashboard");
      } else {
        navigate("/login");
      }
    }
  }, []);

  return <div>Signing you in...</div>;
}