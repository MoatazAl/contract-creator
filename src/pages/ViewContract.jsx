// src/pages/ViewContract.jsx

import { useEffect, useState } from "react";
import { db, auth, doc, getDoc, updateDoc, arrayUnion } from "../firebase";
import { useParams } from "react-router-dom";
import { generateContractPDF } from "../utils/generateContractPDF";

function highlightTerms(text) {
  if (!text) return "";

  return text
    .replace(
      /Contract Title:/gi,
      "<strong style='color:#000'>Contract Title:</strong>"
    )
    .replace(/Between:/gi, "<strong style='color:#000'>Between:</strong>")
    .replace(
      /Service Description:/gi,
      "<strong style='color:#000'>Service Description:</strong>"
    )
    .replace(/Start Date:/gi, "<strong style='color:#000'>Start Date:</strong>")
    .replace(/End Date:/gi, "<strong style='color:#000'>End Date:</strong>")
    .replace(
      /Payment Terms:/gi,
      "<strong style='color:#000'>Payment Terms:</strong>"
    )
    .replace(
      /Both parties agree to the above terms\./gi,
      "<strong style='color:#000'>Both parties agree to the above terms.</strong>"
    );
}

export default function ViewContract() {
  const { id } = useParams();
  const [contract, setContract] = useState(null);
  const [remark, setRemark] = useState("");
  const [loading, setLoading] = useState(true);

  const user = auth.currentUser;

  const [editBuffer, setEditBuffer] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // ------------------------------------------------ LOAD CONTRACT
  const load = async () => {
    const ref = doc(db, "contracts", id);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      const data = snap.data();
      setContract({
        id: snap.id,
        ...data,
        remarks: Array.isArray(data.remarks) ? data.remarks : [],
        signatures: data.signatures || { creator: null, partner: null },
      });

      setEditBuffer(data.text);
    }
  };

  useEffect(() => {
    load().then(() => setLoading(false));
  }, [id]);

  if (loading || !contract) return <div className="p-6">Loading...</div>;

  // ------------------------------------------------ ROLE DETECTION
  const normalize = (v) => (v ? v.trim().toLowerCase() : "");

  const isCreator = normalize(user?.email) === normalize(contract.creator);
  const isPartner = normalize(user?.email) === normalize(contract.partnerEmail);

  const userRole = isCreator ? "creator" : isPartner ? "partner" : null;
  const otherRole = isCreator ? "partner" : "creator";

  const alreadySigned = contract.signatures?.[userRole] || false;
  const otherSigned = contract.signatures?.[otherRole] || false;

  const canSign = userRole && !alreadySigned;

  // ------------------------------------------------ EDITING LOGIC
  const editingAllowed =
    userRole === "creator" && // Only Party A can edit
    !contract.signatures.creator && // Creator hasn’t signed
    !contract.signatures.partner; // Partner hasn’t signed

  // ------------------------------------------------ SEND REMARK
  const sendRemark = async () => {
    if (!remark.trim()) return;

    const ref = doc(db, "contracts", id);

    await updateDoc(ref, {
      remarks: arrayUnion({
        by: user.email,
        text: remark.trim(),
      }),
    });

    setRemark("");

    await load();
  };

  // ------------------------------------------------ SIGN CONTRACT
  const signContract = async () => {
    if (!userRole) return;

    const ref = doc(db, "contracts", id);

    await updateDoc(ref, {
      [`signatures.${userRole}`]: new Date(), // Clean timestamp
      status: otherSigned ? "completed" : "signed-by-one",
    });

    await load();
  };

  // ------------------------------------------------ UI
  return (
    <div className="max-w-4xl mx-auto mt-10 mb-16 px-4">
      {/* HEADER */}
      <h1 className="text-3xl font-bold mb-2">{contract.title}</h1>

      <p className="text-gray-600 mb-4">
        Status: <span className="font-semibold">{contract.status}</span>
      </p>

      {/* PARTIES */}
      <div className="mt-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">
          Parties to This Agreement
        </h2>

        <div className="border border-gray-300 rounded p-4">
          <div className="mb-4">
            <h3 className="font-bold text-lg">Party A</h3>
            <p>
              Name: <strong>{contract.partyA}</strong>
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg">Party B</h3>
            <p>
              Name: <strong>{contract.partyB}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* CONTRACT TERMS */}
      <div className="mt-6 bg-white border rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-3">Contract Terms</h2>

        {/* EDIT MODE */}
        {editingAllowed ? (
          <>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-3 py-1 bg-yellow-500 text-white rounded mb-4"
              >
                Edit Contract
              </button>
            )}

            {isEditing ? (
              <>
                <textarea
                  className="w-full border rounded-lg p-3 mb-3 h-40"
                  value={editBuffer}
                  onChange={(e) => setEditBuffer(e.target.value)}
                />

                <div className="flex gap-3">
                  <button
                    onClick={async () => {
                      await updateDoc(doc(db, "contracts", id), {
                        text: editBuffer,
                      });
                      setContract((prev) => ({ ...prev, text: editBuffer }));
                      setIsEditing(false);
                      setSaveMessage("Changes saved.");
                      setTimeout(() => setSaveMessage(""), 2000);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                  >
                    Save Changes
                  </button>

                  <button
                    onClick={() => {
                      setEditBuffer(contract.text);
                      setIsEditing(false);
                    }}
                    className="px-4 py-2 bg-gray-400 text-white rounded"
                  >
                    Cancel
                  </button>
                </div>

                {saveMessage && (
                  <p className="text-green-600 text-sm mt-2">{saveMessage}</p>
                )}
              </>
            ) : (
              <div
                className="whitespace-pre-line leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: highlightTerms(contract.text),
                }}
              ></div>
            )}
          </>
        ) : (
          <div
            className="whitespace-pre-line leading-relaxed"
            dangerouslySetInnerHTML={{ __html: highlightTerms(contract.text) }}
          ></div>
        )}
      </div>

      {/* REMARKS */}
      <div className="mt-6 bg-white border rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-3">Remarks</h2>

        {contract.remarks.length === 0 ? (
          <p className="text-gray-500">No remarks yet.</p>
        ) : (
          contract.remarks.map((r, i) => (
            <div key={i} className="bg-gray-100 px-3 py-2 rounded mb-2">
              <div className="font-semibold">{r.by}</div>
              <div>{r.text}</div>
            </div>
          ))
        )}

        {userRole && !alreadySigned && !otherSigned && (
          <div className="mt-3 flex gap-3">
            <input
              className="flex-1 border rounded-lg px-3 py-2"
              placeholder="Add a remark..."
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
            <button
              onClick={sendRemark}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white"
            >
              Send
            </button>
          </div>
        )}
      </div>

      {/* SIGNATURES */}
      <div className="mt-6 bg-white border rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-6 text-center">Signatures</h2>

        <div className="grid grid-cols-2 gap-12 text-center mt-10">
          <div>
            {contract.signatures.creator ? (
              <p className="signature-font text-2xl">{contract.partyA}</p>
            ) : (
              <p className="italic text-gray-400">Awaiting signature...</p>
            )}
            <div className="border-t border-gray-700 w-48 mx-auto mt-2"></div>
          </div>

          <div>
            {contract.signatures.partner ? (
              <p className="signature-font text-2xl">{contract.partyB}</p>
            ) : (
              <p className="italic text-gray-400">Awaiting signature...</p>
            )}
            <div className="border-t border-gray-700 w-48 mx-auto mt-2"></div>
          </div>
        </div>

        {canSign && (
          <button
            onClick={signContract}
            className="mt-6 px-6 py-2 bg-green-600 text-white rounded-lg"
          >
            Sign Contract
          </button>
        )}

        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-lg mt-4"
          onClick={() => generateContractPDF(contract)}
        >
          Download Contract (PDF)
        </button>
      </div>

      {/* ------------------ FULL PDF PREVIEW (VISIBLE) ------------------ */}
      <div id="contractPDF" className="bg-white p-12 text-gray-900 pdf-font">
        {/* TITLE */}
        <div className="pdf-section">
          <h1 className="text-3xl font-bold text-center mb-2 tracking-wide">
            {contract.title || "Contract Agreement"}
          </h1>

          <p className="text-center text-sm mb-10 text-gray-600">
            This agreement is made between the parties listed below.
          </p>
        </div>

        {/* PARTIES */}
        <div className="pdf-section">
          <h2 className="text-xl font-semibold mb-4">
            Parties to This Agreement
          </h2>

          <div className="border border-gray-300 rounded-lg p-5 mb-10 bg-gray-50">
            <div className="mb-4">
              <h3 className="font-bold text-lg mb-1">Party A</h3>
              <p className="text-gray-800">
                Name: <strong>{contract.partyA}</strong> 
              </p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-1">Party B</h3>
              <p className="text-gray-800">
                Name: <strong>{contract.partyB}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* TERMS */}
        <div className="pdf-section">
          <h2 className="text-xl font-semibold mb-4">Terms & Conditions</h2>

          <div
            className="whitespace-pre-line leading-relaxed"
            dangerouslySetInnerHTML={{ __html: highlightTerms(contract.text) }}
          ></div>
        </div>

        {/* SIGNATURES */}
        <div className="pdf-section">
          <h2 className="text-xl font-semibold mt-12 mb-6 text-center">
            Signatures
          </h2>

          <div className="grid grid-cols-2 gap-10 mt-10 text-center">
            <div>
              {contract.signatures?.creator ? (
                <p className="signature-font text-2xl mb-2">
                  {contract.partyA}
                </p>
              ) : (
                <p className="italic text-gray-400 mb-2">
                  Awaiting signature...
                </p>
              )}
              <div className="border-t border-gray-700 w-48 mx-auto mb-2"></div>
              <p className="text-xs text-gray-600">
                {contract.signatures?.creator ? "Signed" : "Not signed"}
              </p>
            </div>

            <div>
              {contract.signatures?.partner ? (
                <p className="signature-font text-2xl mb-2">
                  {contract.partyB}
                </p>
              ) : (
                <p className="italic text-gray-400 mb-2">
                  Awaiting signature...
                </p>
              )}
              <div className="border-t border-gray-700 w-48 mx-auto mb-2"></div>
              <p className="text-xs text-gray-600">
                {contract.signatures?.partner ? "Signed" : "Not signed"}
              </p>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="pdf-section">
          <p className="text-center text-xs text-gray-500 mt-12">
            This document represents the full agreement between both parties.
          </p>
        </div>
      </div>
    </div>
  );
}
