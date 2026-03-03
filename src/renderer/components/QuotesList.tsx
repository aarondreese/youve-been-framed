import React, { useState, useEffect } from "react";
import { Quote } from "../types";
import QuoteModal from "./QuoteModal";

const QuotesList: React.FC = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<
    "all" | "quote" | "job" | "completed"
  >("all");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

  useEffect(() => {
    loadQuotes();
  }, []);

  const loadQuotes = async () => {
    try {
      if (!window.electronAPI) {
        console.error("electronAPI not available");
        return;
      }
      const allQuotes = await window.electronAPI.getAllQuotes();
      setQuotes(allQuotes);
    } catch (error) {
      console.error("Error loading quotes:", error);
    }
  };

  const handleViewQuote = (quote: Quote) => {
    setSelectedQuote(quote);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedQuote(null);
    loadQuotes(); // Reload quotes after closing modal
  };

  const handleDeleteQuote = async (id: number) => {
    if (confirm("Are you sure you want to delete this quote?")) {
      try {
        await window.electronAPI.deleteQuote(id);
        loadQuotes();
      } catch (error) {
        console.error("Error deleting quote:", error);
        alert("Error deleting quote");
      }
    }
  };

  const filteredQuotes =
    filterStatus === "all"
      ? quotes
      : quotes.filter((q) => q.status === filterStatus);

  // Sort jobs by scheduled date
  const sortedQuotes = [...filteredQuotes].sort((a, b) => {
    if (filterStatus === "job" && a.scheduledDate && b.scheduledDate) {
      return (
        new Date(a.scheduledDate).getTime() -
        new Date(b.scheduledDate).getTime()
      );
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB");
  };

  const getDateStatus = (scheduledDate: string | undefined) => {
    if (!scheduledDate) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const scheduled = new Date(scheduledDate);
    scheduled.setHours(0, 0, 0, 0);

    if (scheduled < today) {
      return "overdue";
    } else if (scheduled.getTime() === today.getTime()) {
      return "today";
    } else {
      return "future";
    }
  };

  const getDateStatusColor = (status: string | null) => {
    switch (status) {
      case "overdue":
        return "#e74c3c"; // red
      case "today":
        return "#27ae60"; // green
      case "future":
        return "#3498db"; // blue
      default:
        return "#7f8c8d"; // grey
    }
  };

  const getStatusBadge = (status: string) => {
    return (
      <span className={`status-badge status-${status}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const handleExportCsv = async () => {
    try {
      // Get the quotes to export (based on current filter)
      const quotesToExport = sortedQuotes;

      // Create CSV header
      const headers = [
        "Quote ID",
        "Date Created",
        "Customer Name",
        "Email",
        "Phone",
        "Description",
        "Width (cm)",
        "Height (cm)",
        "Frame Material",
        "Mount Material",
        "Glass Type",
        "Price (£)",
        "Status",
        "Scheduled Date",
        "Notes",
      ];

      // Create CSV rows
      const rows = quotesToExport.map((quote) => [
        quote.id || "",
        formatDate(quote.createdAt),
        quote.customerName,
        quote.customerEmail,
        quote.customerPhone,
        quote.description || "",
        quote.width,
        quote.height,
        quote.frameMaterial,
        quote.mountMaterial,
        quote.glassType,
        quote.price.toFixed(2),
        quote.status.charAt(0).toUpperCase() + quote.status.slice(1),
        quote.scheduledDate ? formatDate(quote.scheduledDate) : "",
        quote.notes.replace(/"/g, '""').replace(/\n/g, " "), // Escape quotes and newlines
      ]);

      // Convert to CSV format
      const csvContent = [
        headers.join(","),
        ...rows.map((row) =>
          row
            .map((cell) =>
              typeof cell === "string" &&
              (cell.includes(",") || cell.includes('"') || cell.includes("\n"))
                ? `"${cell}"`
                : cell,
            )
            .join(","),
        ),
      ].join("\n");

      // Generate filename with today's date
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const day = String(today.getDate()).padStart(2, "0");
      const filename = `YouveBeenFramed_${year}_${month}_${day}.csv`;

      // Call the export function
      const savedPath = await window.electronAPI.exportCsv(
        csvContent,
        filename,
      );

      if (savedPath) {
        alert(`CSV exported successfully to:\n${savedPath}`);
      } else {
        alert("Export cancelled");
      }
    } catch (error) {
      console.error("Error exporting CSV:", error);
      alert("Error exporting CSV file");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Quotes & Jobs</h1>
        <p>View and manage all quotes and jobs</p>
      </div>

      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className={filterStatus === "all" ? "btn-primary" : "btn-secondary"}
            onClick={() => setFilterStatus("all")}
          >
            All ({quotes.length})
          </button>
          <button
            className={
              filterStatus === "quote" ? "btn-primary" : "btn-secondary"
            }
            onClick={() => setFilterStatus("quote")}
          >
            Quotes ({quotes.filter((q) => q.status === "quote").length})
          </button>
          <button
            className={filterStatus === "job" ? "btn-primary" : "btn-secondary"}
            onClick={() => setFilterStatus("job")}
          >
            Jobs ({quotes.filter((q) => q.status === "job").length})
          </button>
          <button
            className={
              filterStatus === "completed" ? "btn-primary" : "btn-secondary"
            }
            onClick={() => setFilterStatus("completed")}
          >
            Completed ({quotes.filter((q) => q.status === "completed").length})
          </button>
        </div>

        <button
          className="btn-secondary"
          onClick={handleExportCsv}
          style={{ marginLeft: "10px" }}
        >
          Export to CSV
        </button>

        {filterStatus === "job" && (
          <div style={{ display: "flex", gap: "10px", marginLeft: "auto" }}>
            <button
              className={viewMode === "list" ? "btn-primary" : "btn-secondary"}
              onClick={() => setViewMode("list")}
            >
              List View
            </button>
            <button
              className={
                viewMode === "calendar" ? "btn-primary" : "btn-secondary"
              }
              onClick={() => setViewMode("calendar")}
            >
              Calendar View
            </button>
          </div>
        )}
      </div>

      {sortedQuotes.length === 0 ? (
        <div className="empty-state">
          <h3>No quotes found</h3>
          <p>Create a new quote to get started</p>
        </div>
      ) : viewMode === "calendar" && filterStatus === "job" ? (
        <CalendarView
          quotes={sortedQuotes}
          onSelectQuote={handleViewQuote}
          getDateStatus={getDateStatus}
          getDateStatusColor={getDateStatusColor}
        />
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Quote #</th>
                <th>Date Created</th>
                {filterStatus === "job" && <th>Scheduled Date</th>}
                <th>Customer</th>
                <th>Description</th>
                <th>Size</th>
                <th>Price</th>
                {filterStatus !== "job" && <th>Status</th>}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedQuotes.map((quote) => {
                const dateStatus = getDateStatus(quote.scheduledDate);
                return (
                  <tr key={quote.id}>
                    <td style={{ fontWeight: 600, color: "#3498db" }}>
                      {quote.id?.toString().padStart(5, "0")}
                    </td>
                    <td>{formatDate(quote.createdAt)}</td>
                    {filterStatus === "job" && (
                      <td
                        style={{
                          fontWeight: 600,
                          color: getDateStatusColor(dateStatus),
                        }}
                      >
                        {quote.scheduledDate
                          ? formatDate(quote.scheduledDate)
                          : "Not scheduled"}
                      </td>
                    )}
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {quote.customerName}
                      </div>
                      <div style={{ fontSize: "12px", color: "#7f8c8d" }}>
                        {quote.customerEmail}
                      </div>
                    </td>
                    <td>{quote.description || "No description"}</td>
                    <td>
                      {quote.width}cm × {quote.height}cm
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      £{quote.price.toFixed(2)}
                    </td>
                    {filterStatus !== "job" && (
                      <td>{getStatusBadge(quote.status)}</td>
                    )}
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-primary"
                          onClick={() => handleViewQuote(quote)}
                        >
                          View
                        </button>
                        <button
                          className="btn-danger"
                          onClick={() => handleDeleteQuote(quote.id!)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && selectedQuote && (
        <QuoteModal quote={selectedQuote} onClose={handleCloseModal} />
      )}
    </div>
  );
};

// Calendar View Component
interface CalendarViewProps {
  quotes: Quote[];
  onSelectQuote: (quote: Quote) => void;
  getDateStatus: (date: string | undefined) => string | null;
  getDateStatusColor: (status: string | null) => string;
}

const CalendarView: React.FC<CalendarViewProps> = ({
  quotes,
  onSelectQuote,
  getDateStatus,
  getDateStatusColor,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek, year, month };
  };

  const getQuotesForDate = (date: Date) => {
    const dateString = date.toISOString().split("T")[0];
    return quotes.filter((q) => {
      if (!q.scheduledDate) return false;
      const quoteDateString = new Date(q.scheduledDate)
        .toISOString()
        .split("T")[0];
      return quoteDateString === dateString;
    });
  };

  const { daysInMonth, startingDayOfWeek, year, month } =
    getDaysInMonth(currentDate);

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div style={{ background: "white", padding: "20px", borderRadius: "8px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <button className="btn-secondary" onClick={previousMonth}>
          ← Previous
        </button>
        <h2 style={{ margin: 0 }}>
          {monthNames[month]} {year}
        </h2>
        <button className="btn-secondary" onClick={nextMonth}>
          Next →
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: "10px",
        }}
      >
        {dayNames.map((day) => (
          <div
            key={day}
            style={{
              fontWeight: 600,
              textAlign: "center",
              padding: "10px",
              background: "#ecf0f1",
              borderRadius: "4px",
            }}
          >
            {day}
          </div>
        ))}

        {Array.from({ length: startingDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} style={{ minHeight: "100px" }}></div>
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const date = new Date(year, month, day);
          const dateQuotes = getQuotesForDate(date);
          const isToday = date.getTime() === today.getTime();

          return (
            <div
              key={day}
              style={{
                border: isToday ? "2px solid #3498db" : "1px solid #ddd",
                borderRadius: "8px",
                padding: "8px",
                minHeight: "100px",
                background: isToday ? "#ebf5fb" : "white",
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: "8px",
                  fontSize: "14px",
                }}
              >
                {day}
              </div>
              {dateQuotes.map((quote) => {
                const dateStatus = getDateStatus(quote.scheduledDate);
                return (
                  <div
                    key={quote.id}
                    onClick={() => onSelectQuote(quote)}
                    style={{
                      background: getDateStatusColor(dateStatus),
                      color: "white",
                      padding: "4px 6px",
                      borderRadius: "4px",
                      fontSize: "11px",
                      marginBottom: "4px",
                      cursor: "pointer",
                      wordBreak: "break-word",
                    }}
                    title={`${quote.customerName} - ${quote.description || "No description"}`}
                  >
                    <div style={{ fontWeight: 600 }}>{quote.customerName}</div>
                    <div style={{ fontSize: "10px", opacity: 0.9 }}>
                      £{quote.price.toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: "20px",
          display: "flex",
          gap: "20px",
          justifyContent: "center",
          fontSize: "14px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div
            style={{
              width: "20px",
              height: "20px",
              background: "#e74c3c",
              borderRadius: "4px",
            }}
          ></div>
          <span>Overdue</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div
            style={{
              width: "20px",
              height: "20px",
              background: "#27ae60",
              borderRadius: "4px",
            }}
          ></div>
          <span>Due Today</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div
            style={{
              width: "20px",
              height: "20px",
              background: "#3498db",
              borderRadius: "4px",
            }}
          ></div>
          <span>Future</span>
        </div>
      </div>
    </div>
  );
};

export default QuotesList;
