from pathlib import Path

path = Path("src/App.tsx")
source = path.read_text(encoding="utf-8")
start_marker = '      <div data-tauri-drag-region className="kanta-workspace h-full grid grid-cols-1 lg:grid-cols-5 gap-4">'
end_marker = '      </div>\n    </AppLayout>'
start = source.find(start_marker)
if start < 0:
    raise SystemExit("Single-screen patch: workspace start marker not found")
end = source.find(end_marker, start)
if end < 0:
    raise SystemExit("Single-screen patch: workspace end marker not found")
replacement = """      <main className="kanta-one-screen" aria-label="Kanta Pro Studio performance workspace">
        <section className="kanta-one-decks"><ControlRoom /></section>
        <section className="kanta-one-output">
          <div className="kanta-output-heading">
            <span className="kanta-section-kicker">MASTER VIDEO OUTPUT</span>
            <span className="kanta-output-source">LIVE DISPLAY</span>
          </div>
          <div className="kanta-output-player">
            {currentVideo ? <VideoPlayerArea /> : (
              <div className="kanta-empty-output">
                <span className="text-3xl">▶</span>
                <span>Carica un video su Deck A o Deck B e invialo al player principale</span>
              </div>
            )}
          </div>
          <div className="kanta-output-controls"><PlayerControls /></div>
        </section>
        <section className="kanta-one-browser">
          <div className="kanta-browser-sidebar">
            <div className="kanta-browser-title">PLAYLIST & LIBRARY</div>
            <SessionBar />
            <div className="kanta-browser-tabs">
              <button onClick={() => setMainTab("search")} className={mainTab === "search" ? "active" : ""}>SEARCH</button>
              <button onClick={() => setMainTab("library")} className={mainTab === "library" ? "active" : ""}>LIBRARY</button>
              <button onClick={() => setActiveTab("queue")} className={activeTab === "queue" ? "active" : ""}>QUEUE</button>
              <button onClick={() => setActiveTab("history")} className={activeTab === "history" ? "active" : ""}>HISTORY</button>
            </div>
            <SearchBar ref={searchBarRef} onSearch={handleSearch} isLoading={isSearching} />
            <AuthStatus />
          </div>
          <div className="kanta-browser-main">
            <div className="kanta-browser-pane">
              {mainTab === "library" ? (
                <LibraryBrowser ref={libraryBrowserRef} onPlay={handleLocalPlay} onAddToQueue={handleLocalAddToQueue} onPlayNext={handleLocalPlayNext} />
              ) : searchMode === "local" ? (
                <LocalSearchResults ref={localSearchResultsRef} results={localSearchResults} isLoading={isLocalSearching} error={searchError} onPlay={handleLocalPlay} onAddToQueue={handleLocalAddToQueue} onPlayNext={handleLocalPlayNext} displayedCount={displayedCount} onLoadMore={handleLoadMore} />
              ) : (
                <SearchResults ref={searchResultsRef} results={searchResults} isLoading={isSearching} error={searchError} onPlay={handlePlay} onAddToQueue={handleAddToQueue} onPlayNext={handlePlayNext} displayedCount={displayedCount} onLoadMore={handleLoadMore} />
              )}
            </div>
            <aside className="kanta-browser-queue">
              <div className="kanta-browser-title">{activeTab === "queue" ? "UP NEXT" : "HISTORY"}</div>
              <div className="kanta-queue-content">{activeTab === "queue" ? <QueuePanel /> : <HistoryPanel />}</div>
            </aside>
          </div>
        </section>
      </main>"""
source = source[:start] + replacement + source[end + len('      </div>'):]
# Remove declarations made obsolete by the single-screen navigation.
source = source.replace(", ActiveSingerSelector", "")
source = source.replace("ActiveSingerSelector, ", "")
source = source.replace('function getTabClassName(isActive: boolean): string {\n  const base = "kanta-tab flex-1 py-2 px-4 font-semibold transition-colors";\n  const active = "kanta-tab-active";\n  const inactive = "kanta-tab-inactive";\n  return `${base} ${isActive ? active : inactive}`;\n}\n\n', "")
path.write_text(source, encoding="utf-8")
print("Applied single-screen performance workspace")
