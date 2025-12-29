import Navbar from "../components/Navbar";
import { auth } from "../firebase";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaPlus, FaFolder, FaInbox } from "react-icons/fa";

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => setUser(u));
    return () => unsub();
  }, []);
  
  const username = user?.email?.split("@")[0] || "";

  return (
    <div className="min-h-screen bg-gray-100">

      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>

        <p className="text-gray-700 mb-6">
          Welcome, <span className="font-semibold capitalize">{username}</span>
        </p>

        {/* Quick links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Create Contract */}
          <Link
            to="/create"
            className="bg-white shadow-md hover:shadow-lg transition rounded-xl p-5 border border-gray-200 flex flex-col items-center text-center"
          >
            <FaPlus className="text-blue-600 text-3xl mb-3" />
            <h3 className="text-lg font-semibold text-gray-900">
              Create New Contract
            </h3>
            <p className="text-gray-600 text-sm mt-1">
              Start drafting a contract.
            </p>
          </Link>

          {/* My Contracts */}
          <Link
            to="/my-contracts"
            className="bg-white shadow-md hover:shadow-lg transition rounded-xl p-5 border border-gray-200 flex flex-col items-center text-center"
          >
            <FaFolder className="text-purple-600 text-3xl mb-3" />
            <h3 className="text-lg font-semibold text-gray-900">
              My Contracts
            </h3>
            <p className="text-gray-600 text-sm mt-1">
              View contracts you created.
            </p>
          </Link>

          {/* Received Contracts */}
          <Link
            to="/received-contracts"
            className="bg-white shadow-md hover:shadow-lg transition rounded-xl p-5 border border-gray-200 flex flex-col items-center text-center"
          >
            <FaInbox className="text-pink-600 text-3xl mb-3" />
            <h3 className="text-lg font-semibold text-gray-900">
              Received Contracts
            </h3>
            <p className="text-gray-600 text-sm mt-1">Contracts sent to you.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
