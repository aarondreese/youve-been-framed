import React, { useState } from "react";
import { Quote } from "../types";
import QuoteModal from "./QuoteModal";

const SearchQuotes: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [results, setResults] = useState<Quote[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const searchResults = await window.electronAPI.searchQuotes(
        searchTerm,
        startDate || undefined,
        endDate || undefined,
      );
      setResults(searchResults);
      setHasSearched(true);
    } catch (error) {
      console.error("Error searching quotes:", error);
      alert("Error searching quotes");
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setStartDate("");
    setEndDate("");
    setResults([]);
    setHasSearched(false);
  };

  const handleViewQuote = (quote: Quote) => {
    setSelectedQuote(quote);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedQuote(null);
    // Re-run search to refresh results
    if (hasSearched) {
      handleSearch(new Event("submit") as any);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB");
  };

  const getStatusBadge = (status: string) => {
    return (
      <span className={`status-badge status-${status}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div>
      <div className="page-header">
        <h1>Search Quotes</h1>
        <p>Search by customer name, email, phone, description, or date range</p>
      </div>

      <div className="search-container">
        <form onSubmit={handleSearch}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label>Search Term</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, phone, or description..."
              />
            </div>
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <div className="button-group">
            <button type="submit" className="btn-primary">
              Search
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleClearSearch}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {hasSearched && (
        <>
          <div style={{ marginBottom: "15px", color: "#7f8c8d" }}>
            Found {results.length} result{results.length !== 1 ? "s" : ""}
          </div>

          {results.length === 0 ? (
            <div className="empty-state">
              <h3>No quotes found</h3>
              <p>Try adjusting your search criteria</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Contact</th>
                    <th>Description</th>
                    <th>Size</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((quote) => (
                    <tr key={quote.id}>
                      <td>{formatDate(quote.createdAt)}</td>
                      <td style={{ fontWeight: 600 }}>{quote.customerName}</td>
                      <td>
                        <div style={{ fontSize: "12px" }}>
                          <div>{quote.customerEmail}</div>
                          <div style={{ color: "#7f8c8d" }}>
                            {quote.customerPhone}
                          </div>
                        </div>
                      </td>
                      <td>{quote.description || "No description"}</td>
                      <td>
                        {quote.width}cm × {quote.height}cm
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        £{quote.price.toFixed(2)}
                      </td>
                      <td>{getStatusBadge(quote.status)}</td>
                      <td>
                        <button
                          className="btn-primary"
                          onClick={() => handleViewQuote(quote)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {showModal && selectedQuote && (
        <QuoteModal quote={selectedQuote} onClose={handleCloseModal} />
      )}
    </div>
  );
};

export default SearchQuotes;
