import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { api } from "./lib/api";
import Portfolio from "./pages/Portfolio";
import Admin from "./pages/Admin";

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      const result = await api.get("/portfolio");
      setData(result);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { refresh(); }, []);

  return (
    <Routes>
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={
        error ? <main className="page-center"><p className="muted">Could not load portfolio: {error}. Is the backend running?</p></main>
        : !data ? <main className="page-center"><div className="loader" /></main>
        : <Portfolio data={data} onRefresh={refresh} />
      } />
    </Routes>
  );
}
