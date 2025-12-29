import { useEffect, useState } from "react";
import {
  db,
  auth,
  collection,
  query,
  where,
  getDocs,
  onAuthStateChanged,
} from "../firebase";
import { Link } from "react-router-dom";
import { HiDocumentText } from "react-icons/hi";
import { MdPendingActions, MdCheckCircle } from "react-icons/md";

export default function AllContracts() {
  const [contracts, setContracts] = useState([]);
  const [userEmail, setUserEmail] = useState(null);

  // ------------------- FIX #1: WAIT FOR AUTH -------------------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user?.email) {
        setUserEmail(user.email.toLowerCase().trim());
      }
    });

    return () => unsub();
  }, []);

  // ------------------- FETCH CONTRACTS -------------------
  useEffect(() => {
    if (!userEmail) return; // do nothing until auth is ready

    const load = async () => {
      try {
        const ref = collection(db, "contracts");
        const q = query(
          ref,
          where("participants", "array-contains", userEmail)
        );

        const snap = await getDocs(q);
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

        console.log("Loaded contracts:", list); // DEBUG

        setContracts(list);
      } catch (err) {
        console.error("Error loading contracts:", err);
      }
    };

    load();
  }, [userEmail]);

  // ------------------- STATUS BADGES -------------------
  const statusBadge = (status) => {
    if (status === "completed") {
      return (
        <span className="flex items-center text-green-700 bg-green-100 px-2 py-1 rounded-md text-xs">
          <MdCheckCircle className="mr-1" /> Completed
        </span>
      );
    }
    if (status === "signed-by-one") {
      return (
        <span className="flex items-center text-yellow-700 bg-yellow-100 px-2 py-1 rounded-md text-xs">
          <MdPendingActions className="mr-1" /> Pending Second Signature
        </span>
      );
    }
    return (
      <span className="flex items-center text-blue-700 bg-blue-100 px-2 py-1 rounded-md text-xs">
        <MdPendingActions className="mr-1" /> Draft
      </span>
    );
  };

  // ------------------- UI -------------------
  return (
    <div className="max-w-5xl mx-auto mt-10 px-4">
      <h1 className="text-3xl font-bold mb-6">All Contracts</h1>

      {!userEmail && (
        <p className="text-gray-500">Loading your account…</p>
      )}

      {userEmail && contracts.length === 0 && (
        <p className="text-gray-500">You are not part of any contract yet.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {contracts.map((c) => (
          <div
            key={c.id}
            className="border rounded-xl p-5 bg-white shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center">
                <HiDocumentText className="text-blue-600 text-3xl mr-2" />
                <h2 className="font-semibold text-lg">
                  {c.title || "Untitled Contract"}
                </h2>
              </div>
              {statusBadge(c.status)}
            </div>

            <div className="mt-3 text-sm text-gray-700 space-y-1">
              <p>
                <strong>Party A:</strong> {c.partyA}
              </p>
              <p>
                <strong>Party B:</strong> {c.partyB}
              </p>

              <p className="mt-2 text-gray-500 text-xs">
                Created:{" "}
                {c.createdAt?.toDate
                  ? c.createdAt.toDate().toLocaleDateString()
                  : "—"}
              </p>
            </div>

            <Link
              to={`/view/${c.id}`}
              className="inline-block mt-4 text-blue-600 font-medium hover:underline"
            >
              View Contract →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
