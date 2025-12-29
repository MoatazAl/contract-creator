import { useState } from "react";
import { db, auth, addDoc, collection, serverTimestamp } from "../firebase";
import { useNavigate } from "react-router-dom";

export default function CreateContract() {
  const nav = useNavigate();

  const [data, setData] = useState({
    title: "",
    partyA: "",
    partyB: "",
    partnerEmail: "",
    description: "",
    startDate: "",
    endDate: "",
    payment: "",
  });

  const update = (e) => setData({ ...data, [e.target.name]: e.target.value });

  const createContract = async () => {
    const userEmail = auth.currentUser.email;

    await addDoc(collection(db, "contracts"), {
      ...data,

      // Creator info
      creator: userEmail,
      creatorId: auth.currentUser.uid,

      // REQUIRED for showing contracts to both sides
      participants: [userEmail, data.partnerEmail],

      // Full contract text
      text: buildContractText(data),

      // Status and metadata
      status: "draft",
      remarks: [],
      signatures: {
        creator: null,
        partner: null,
      },

      createdAt: serverTimestamp(),
    });

    nav("/my-contracts");
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="w-full max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-md border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Create Contract
        </h2>

        {/* Title */}
        <input
          name="title"
          className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500"
          placeholder="Contract Title"
          onChange={update}
        />

        {/* Party A */}
        <input
          name="partyA"
          className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500"
          placeholder="Party A (You)"
          onChange={update}
        />

        {/* Party B */}
        <input
          name="partyB"
          className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500"
          placeholder="Party B (Other side)"
          onChange={update}
        />

        {/* Email */}
        <input
          name="partnerEmail"
          type="email"
          className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500"
          placeholder="Other side email"
          onChange={update}
        />

        {/* Description */}
        <textarea
          name="description"
          className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 resize-none"
          placeholder="Description"
          onChange={update}
        />

        {/* Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-gray-700 text-sm">Start Date</label>
            <input
              name="startDate"
              type="date"
              className="w-full px-4 py-2 border rounded-lg mt-1 focus:ring-2 focus:ring-blue-500"
              onChange={update}
            />
          </div>

          <div>
            <label className="text-gray-700 text-sm">End Date</label>
            <input
              name="endDate"
              type="date"
              className="w-full px-4 py-2 border rounded-lg mt-1 focus:ring-2 focus:ring-blue-500"
              onChange={update}
            />
          </div>
        </div>

        {/* Payment */}
        <textarea
          name="payment"
          className="w-full px-4 py-2 border rounded-lg mb-6 focus:ring-2 focus:ring-blue-500 resize-none"
          placeholder="Payment terms"
          onChange={update}
        />

        {/* Submit */}
        <button
          onClick={createContract}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
        >
          Create Contract
        </button>
      </div>
    </div>
  );
}

function buildContractText(d) {
  return `
Contract Title: ${d.title}

Between:
- ${d.partyA}
and
- ${d.partyB}

Service Description:
${d.description}

Start Date: ${d.startDate}
${d.endDate ? `End Date: ${d.endDate}\n` : ""}

${d.payment ? `Payment Terms: ${d.payment}\n` : ""}

Both parties agree to the above terms.
`;
}
