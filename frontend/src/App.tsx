import { Routes, Route, Navigate } from "react-router-dom";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Crew from "@/pages/Crew";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/customer" element={<Home />} />
      <Route path="/crew" element={<Crew />} />
    </Routes>
  );
}