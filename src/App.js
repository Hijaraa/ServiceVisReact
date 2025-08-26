import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import B2B from "./pages/b2b";
import B2C from "./pages/b2c";
import "./App.css";
import Homepage from "./pages/home";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/stab2b" element={<B2B />} />
        <Route path="/stab2c" element={<B2C />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
