import { useEffect, useState } from "react";
import { db, auth, collection, query, where, getDocs } from "../firebase";
import { Link } from "react-router-dom";

export default function MyContracts() {
  const [list, setList] = useState([]);

  useEffect(() => {
    const load = async () => {
      const q = query(
        collection(db, "contracts"),
        where("creatorId", "==", auth.currentUser.uid)
      );
      const snap = await getDocs(q);
      setList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 px-6 py-10">
      <div className="max-w-4xl mx-auto">
        
        {/* Page Title */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          My Contracts
        </h2>

        {/* Empty State */}
        {list.length === 0 && (
          <div className="bg-white p-8 rounded-xl shadow text-center text-gray-500">
            You have not created any contracts yet.
          </div>
        )}

        {/* Contract Cards */}
        <div className="space-y-4">
          {list.map((c) => (
            <div
              key={c.id}
              className="bg-white px-6 py-4 rounded-xl shadow flex justify-between items-center border border-gray-200"
            >
              <div>
                <div className="text-lg font-semibold text-gray-800">
                  {c.title}
                </div>

                <div className="text-sm text-gray-500">
                  Status:{" "}
                  <span className="font-medium text-blue-600">
                    {c.status}
                  </span>
                </div>
              </div>

              <Link
                to={`/view/${c.id}`}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                View →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
