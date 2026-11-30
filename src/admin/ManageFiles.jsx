
import { useEffect, useState } from "react";
import AdminHeader from "./AdminHeader.jsx";

function ManageFiles() {
  const [files, setFiles] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingFile, setDeletingFile] = useState(null);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const res = await fetch("https://skillswap-hub-8sp1.onrender.com/api/files");
      const data = await res.json();
      if (res.ok) {
        setFiles(data.files || []);
      }
    } catch (err) {
      console.error("Fetch files error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleDeleteFile = async (folder, filename) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${filename}" from the server and database?`);
    if (!confirmDelete) return;

    try {
      setDeletingFile(filename);
      const res = await fetch(`https://skillswap-hub-8sp1.onrender.com/api/files/${folder}/${filename}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Unable to delete file");
      }

      setFiles((prev) => prev.filter((f) => f.name !== filename));
      alert("File deleted successfully!");
    } catch (err) {
      console.error("Delete file error:", err);
      alert("Unable to delete file!");
    } finally {
      setDeletingFile(null);
    }
  };

  const filteredFiles = files.filter((file) =>
    (file.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (file.folder || "").toLowerCase().includes(search.toLowerCase()) ||
    (file.linkedTo || "").toLowerCase().includes(search.toLowerCase())
  );

  const formatBytes = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <main className="admin-main">
      <AdminHeader
        title="Manage Uploaded Files"
        subtitle="View, download, and manage PDFs, documents, images, and materials stored in MongoDB and uploads directory"
        action={
          <div className="skills-count" style={{ background: "#ffffff", padding: "10px 16px", borderRadius: "10px", fontWeight: "bold", color: "#1e3a8a", border: "1px solid #e2e8f0" }}>
            Total Files: {files.length}
          </div>
        }
      />

      <div className="manage-requests-section" style={{ marginTop: "10px" }}>
        <div className="skills-search-box" style={{ marginBottom: "25px" }}>
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            placeholder="Search files by name, folder, or linked resource..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>File Name</th>
                <th>Category / Folder</th>
                <th>Linked Resource</th>
                <th>Size</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>
                    Loading uploaded files...
                  </td>
                </tr>
              ) : filteredFiles.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>
                    No uploaded files found.
                  </td>
                </tr>
              ) : (
                filteredFiles.map((file, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td style={{ fontWeight: "500", maxWidth: "250px", wordBreak: "break-all" }}>
                      <i
                        className={
                          file.name.endsWith(".pdf")
                            ? "fa-solid fa-file-pdf"
                            : file.name.match(/\.(jpg|png|webp|jpeg)$/i)
                            ? "fa-solid fa-file-image"
                            : "fa-solid fa-file"
                        }
                        style={{ marginRight: "8px", color: "#2563eb" }}
                      ></i>
                      {file.name}
                    </td>
                    <td>
                      <span className="user-status active">
                        {file.folder}
                      </span>
                    </td>
                    <td>{file.linkedTo || "-"}</td>
                    <td>{formatBytes(file.size)}</td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <a
                          href={`https://skillswap-hub-8sp1.onrender.com/api/files/download/${file.folder}/${encodeURIComponent(file.name)}`}
                          download
                          className="manage-view-btn"
                          title="Download / View File"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            textDecoration: "none",
                            color: "inherit",
                          }}
                        >
                          <i className="fa-solid fa-download"></i>
                        </a>

                        <button
                          className="manage-delete-btn"
                          onClick={() => handleDeleteFile(file.folder, file.name)}
                          disabled={deletingFile === file.name}
                          title="Delete File"
                        >
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

export default ManageFiles;
