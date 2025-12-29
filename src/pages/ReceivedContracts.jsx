import { useEffect, useState } from "react";
import { db, auth, collection, query, where, getDocs } from "../firebase";
import { Link } from "react-router-dom";

export default function ReceivedContracts() {
  const [list, setList] = useState([]);

  useEffect(() => {
    const load = async () => {
      const q = query(
        collection(db, "contracts"),
        where("partnerEmail", "==", auth.currentUser.email)
      );
      const snap = await getDocs(q);
      setList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    };

    load();
  }, []);

  return (
    <div className="max-w-4xl mx-auto mt-10">

      <h1 className="text-2xl font-bold mb-6">Received Contracts</h1>

      {list.length === 0 && (
        <div className="text-gray-500 italic">
          No contracts received yet.
        </div>
      )}

      <div className="space-y-4">
        {list.map((c) => (
          <div
            key={c.id}
            className="bg-white border rounded-lg shadow-sm p-5"
          >
            <h2 className="text-xl font-semibold">{c.title}</h2>
            <p className="text-gray-600 mt-1">
              From: <span className="font-medium">{c.creator}</span>
            </p>
            <p className="text-gray-600">
              Status: <span className="capitalize">{c.status}</span>
            </p>

            <Link
              to={`/view/${c.id}`}
              className="inline-block mt-3 text-blue-600 hover:underline"
            >
              Open Contract →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
