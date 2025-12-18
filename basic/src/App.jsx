import { useEffect, useState } from "react";

const BACKEND_URL = "http://127.0.0.1:8000";

function App() {
  const [files, setFiles] = useState([]);
  const [file, setFile] = useState(null);
  const [uploadedInfo, setUploadedInfo] = useState(null);

  const fetchFiles = async () => {
    const res = await fetch(`${BACKEND_URL}/files-list`);
    setFiles(await res.json());
  };

  const uploadFile = async () => {
    if (!file) {
      alert("Please select a firmware file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${BACKEND_URL}/upload`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setUploadedInfo(data);
    setFile(null);
    fetchFiles();
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  return (
    <div className="page">
      <header className="header">
        <h1>Firmware Upload Portal</h1>
        <p>Secure firmware management system</p>
      </header>

      <main className="container">
        <section className="upload-card">
          <h2>Upload Firmware</h2>

          <div className="upload-row">
            <input type="file" onChange={(e) => setFile(e.target.files[0])} />
            <button onClick={uploadFile}>Upload</button>
          </div>

          {uploadedInfo && (
            <div className="info-box">
              <h3>Firmware Details</h3>
              <p><strong>File:</strong> {uploadedInfo.filename}</p>
              <p><strong>Type:</strong> {uploadedInfo.firmware_type}</p>
              <p><strong>Size:</strong> {uploadedInfo.size_kb} KB</p>
              <p><strong>Uploaded:</strong> {uploadedInfo.uploaded_at}</p>
              <p><strong>Summary:</strong> {uploadedInfo.summary}</p>
              <p><strong>Checksum (SHA256):</strong></p>
              <code>{uploadedInfo.checksum_sha256}</code>
            </div>
          )}
        </section>

        <section className="files-card">
          <h2>Available Firmware</h2>

          {files.length === 0 ? (
            <p className="empty">No firmware uploaded yet.</p>
          ) : (
            <ul>
              {files.map((f) => (
                <li key={f.filename}>
                  <a
                    href={`${BACKEND_URL}/files/${f.filename}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {f.filename}
                  </a>
                  <span className="size"> ({f.size_kb} KB)</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
