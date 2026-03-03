import React, { useState } from "react";
import NewQuote from "./components/NewQuote";
import QuotesList from "./components/QuotesList";
import SearchQuotes from "./components/SearchQuotes";
import Configuration from "./components/Configuration";

type View = "new-quote" | "quotes-list" | "search" | "configuration";

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>("quotes-list");

  return (
    <div className="app">
      <div className="sidebar">
        <div className="logo">You've Been Framed</div>
        <nav>
          <div
            className={`nav-item ${currentView === "new-quote" ? "active" : ""}`}
            onClick={() => setCurrentView("new-quote")}
          >
            📝 New Quote
          </div>
          <div
            className={`nav-item ${currentView === "quotes-list" ? "active" : ""}`}
            onClick={() => setCurrentView("quotes-list")}
          >
            📋 All Quotes & Jobs
          </div>
          <div
            className={`nav-item ${currentView === "search" ? "active" : ""}`}
            onClick={() => setCurrentView("search")}
          >
            🔍 Search
          </div>
          <div
            className={`nav-item ${currentView === "configuration" ? "active" : ""}`}
            onClick={() => setCurrentView("configuration")}
          >
            ⚙️ Configuration
          </div>
        </nav>
      </div>
      <div className="main-content">
        {currentView === "new-quote" && <NewQuote />}
        {currentView === "quotes-list" && <QuotesList />}
        {currentView === "search" && <SearchQuotes />}
        {currentView === "configuration" && <Configuration />}
      </div>
    </div>
  );
};

export default App;
