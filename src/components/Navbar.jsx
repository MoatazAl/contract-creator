import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          {/* Logo */}
          <Link to="/dashboard" className="text-xl font-bold text-blue-600">
            ContractCreator
          </Link>

          {/* Right side */}
          <div className="flex space-x-6 items-center">
            <Link
              to="/dashboard"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              Dashboard
            </Link>

            <Link
              to="/contracts"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              Contracts
            </Link>

            <button
              onClick={handleLogout}
              className="bg-blue-600 hover:bg-blue-700 text-white py-1.5 px-4 rounded-lg font-medium transition"
            >
              Logout
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}
