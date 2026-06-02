// src/App.jsx
import { useState } from "react";
import axios from "axios";
import "./App.css"; // Optional: Use default Vite styling or add your own

function App() {
  const [file, setFile] = useState(null);
  const [ffmResult, setFfmResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle file selection
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError("");
    }
  };

  // Upload file to the FastAPI backend
  const handleGenerateFFM = async () => {
    if (!file) {
      setError("Please select an Excel file first.");
      return;
    }

    setIsLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        "https://ffm-backend-wsql.onrender.com/generate-ffm",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      setFfmResult(response.data.ffm_string);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "An error occurred while generating the FFM.",
      );
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Copy textarea contents to clipboard
  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(ffmResult);
      alert("FFM copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy to clipboard:", err); // Now 'err' is used
      alert("Failed to copy text.");
    }
  };
  // Controlled component handler for the textarea
  const handleTextareaChange = (e) => {
    setFfmResult(e.target.value);
  };

  return (
    <div
      style={{
        padding: "2rem",
        maxWidth: "800px",
        margin: "0 auto",
        fontFamily: "sans-serif",
      }}
    >
      <h2>EGM Manifest to FFM Generator</h2>

      <div
        style={{
          marginBottom: "1rem",
          padding: "1rem",
          border: "1px solid #ccc",
          borderRadius: "8px",
        }}
      >
        <input type="file" accept=".xlsx, .xls" onChange={handleFileChange} />
        <button
          onClick={handleGenerateFFM}
          disabled={!file || isLoading}
          style={{
            marginLeft: "1rem",
            padding: "0.5rem 1rem",
            cursor: "pointer",
          }}
        >
          {isLoading ? "Generating..." : "Generate FFM"}
        </button>
      </div>

      {error && (
        <div style={{ color: "red", marginBottom: "1rem" }}>{error}</div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <label htmlFor="ffm-output" style={{ fontWeight: "bold" }}>
            Generated FFM:
          </label>
          <button
            onClick={handleCopyToClipboard}
            disabled={!ffmResult}
            style={{ padding: "0.5rem 1rem", cursor: "pointer" }}
          >
            Copy to Clipboard
          </button>
        </div>

        <textarea
          id="ffm-output"
          value={ffmResult}
          onChange={handleTextareaChange}
          rows={20}
          style={{
            width: "100%",
            padding: "10px",
            fontFamily: "monospace",
            resize: "vertical",
          }}
          placeholder="Your generated FFM will appear here..."
        />
      </div>
    </div>
  );
}

export default App;
