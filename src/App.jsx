import { Routes, Route, useLocation } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateContract from "./pages/CreateContract";
import MyContracts from "./pages/MyContracts";
import ReceivedContracts from "./pages/ReceivedContracts";
import ViewContract from "./pages/ViewContract";
import AllContracts from "./pages/AllContracts";

import Navbar from "./components/Navbar";

function App() {
  const location = useLocation();

  // Hide navbar on login & register
  const hideNavbar =
    location.pathname === "/" || location.pathname === "/register";

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/create" element={<CreateContract />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/new" element={<CreateContract />} />
        <Route path="/my-contracts" element={<MyContracts />} />
        <Route path="/received-contracts" element={<ReceivedContracts />} />

        <Route path="/contracts" element={<AllContracts />} />
        <Route path="/view/:id" element={<ViewContract />} />
      </Routes>
    </>
  );
}

export default App;
