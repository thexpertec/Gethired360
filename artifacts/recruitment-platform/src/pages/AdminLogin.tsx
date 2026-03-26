import { useEffect } from "react";
import { useLocation } from "wouter";

export default function AdminLogin() {
  const [, navigate] = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const name = params.get("name");

    if (id) {
      localStorage.setItem("candidateId", id);
      localStorage.setItem("candidateName", name || "");
      navigate(`/candidate/${id}`);
    } else {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-sm text-muted-foreground">Logging in...</p>
    </div>
  );
}
