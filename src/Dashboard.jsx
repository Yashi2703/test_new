import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import LogCreateModal from "./LogCreateModal";

const Dashboard = () => {
    const navigate = useNavigate();
    const [logs, setLogs] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [filters, setFilters] = useState({
        service: "",
        level: "",
    });

    const fetchLogs = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            console.error("No token found in localStorage");
            return;
        }

        setIsLoading(true);
        try {
            // Filtering by removing empty strings
            const activeFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, v]) => v !== "")
            );

            const res = await axios.get("http://localhost:3000/logs/", {
                params: activeFilters,
                headers: { Authorization: token }
            });
            if (res.data && res.data.data) {
                setLogs(res.data.data.user || []);
            }
        } catch (err) {
            console.error("Failed to fetch logs:", err);
        } finally {
            setIsLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    return (
        <div style={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h1>Dashboard - Logs</h1>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>

            <div className="dashboard-actions" style={{ marginBottom: "20px", display: "flex", gap: "10px", alignItems: "center" }}>
                <button onClick={() => setIsModalOpen(true)} className="create-btn">Create Log</button>

                <div className="filters" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <input
                        type="text"
                        name="service"
                        placeholder="Filter by Service"
                        value={filters.service}
                        onChange={handleFilterChange}
                    />
                    <select name="level" value={filters.level} onChange={handleFilterChange}>
                        <option value="">All Levels</option>
                        <option value="info">Info</option>
                        <option value="warn">Warn</option>
                    </select>
                </div>
            </div>

            {isLoading ? (
                <p>Loading logs...</p>
            ) : (
                <div className="table-container">
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#f4f4f4", textAlign: "left" }}>
                                <th style={{ padding: "10px", border: "1px solid #ddd" }}>Service</th>
                                <th style={{ padding: "10px", border: "1px solid #ddd" }}>Level</th>
                                <th style={{ padding: "10px", border: "1px solid #ddd" }}>Message</th>
                                <th style={{ padding: "10px", border: "1px solid #ddd" }}>Timestamp</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.length > 0 ? (
                                logs.map((log) => (
                                    <tr key={log._id}>
                                        <td style={{ padding: "10px", border: "1px solid #ddd" }}>{log.service}</td>
                                        <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                                            <span className={`badge ${log.level}`}>
                                                {log.level}
                                            </span>
                                        </td>
                                        <td style={{ padding: "10px", border: "1px solid #ddd" }}>{log.message}</td>
                                        <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                                            {new Date(log.createdAt).toLocaleString()}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: "center", padding: "20px" }}>No logs found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <LogCreateModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchLogs}
            />
        </div>
    );
};

export default Dashboard;
