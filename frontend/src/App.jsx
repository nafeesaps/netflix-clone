import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

// Categories to show on the homepage. Each is just a search term OMDb understands.
const CATEGORIES = [
  { title: "Trending Now", query: "avengers" },
  { title: "Action Movies", query: "batman" },
  { title: "Comedy Picks", query: "comedy" },
  { title: "Sci-Fi & Fantasy", query: "star wars" },
];

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState(null); // null = no active search
  const [rows, setRows] = useState([]); // homepage rows
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [error, setError] = useState(null);

  // Load homepage rows once, when the app first mounts
  useEffect(() => {
    Promise.all(
      CATEGORIES.map((cat) =>
        axios.get(`http://127.0.0.1:8000/api/search/${cat.query}`)
      )
    ).then((responses) => {
      const loadedRows = responses.map((res, i) => ({
        title: CATEGORIES[i].title,
        movies: res.data.Search || [],
      }));
      setRows(loadedRows);
    });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setSearchResults(null);
      return;
    }
    axios
      .get(`http://127.0.0.1:8000/api/search/${searchTerm}`)
      .then((response) => {
        if (response.data.Response === "False") {
          setSearchResults([]);
          setError(response.data.Error || "No results found.");
        } else {
          setSearchResults(response.data.Search);
          setError(null);
        }
      })
      .catch(() => {
        setError("Something went wrong. Is the backend running?");
      });
  };

  const handlePosterClick = (imdbID) => {
    axios
      .get(`http://127.0.0.1:8000/api/details/${imdbID}`)
      .then((response) => {
        setSelectedMovie(response.data);
      })
      .catch(() => {
        setError("Couldn't load movie details.");
      });
  };

  const renderPoster = (movie) => (
    <div
      className="movie-card"
      key={movie.imdbID}
      onClick={() => handlePosterClick(movie.imdbID)}
    >
      <img
        src={movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/300x450/2a2a2a/666666?text=No+Image"}
        alt={movie.Title}
      />
      <p>{movie.Title}</p>
      <p className="year">{movie.Year}</p>
    </div>
  );

  return (
    <div className="App">
      <nav className="navbar">
        <h1>NETFLIX</h1>
        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search for a movie..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </nav>

      {error && <p className="error-message">{error}</p>}

      {/* If there's an active search, show results instead of homepage rows */}
      {searchResults ? (
        <div className="row-section">
          <h2 className="row-title">Results for "{searchTerm}"</h2>
          <div className="movie-grid">
            {searchResults.map(renderPoster)}
          </div>
        </div>
      ) : (
        rows.map((row) => (
          <div className="row-section" key={row.title}>
            <h2 className="row-title">{row.title}</h2>
            <div className="movie-row">
              {row.movies.map(renderPoster)}
            </div>
          </div>
        ))
      )}

      {selectedMovie && (
        <div className="modal-overlay" onClick={() => setSelectedMovie(null)}>
          <div className="details-box" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedMovie(null)}>✕</button>
            <img
              src={selectedMovie.Poster !== "N/A" ? selectedMovie.Poster : "https://via.placeholder.com/500x300/2a2a2a/666666?text=No+Image"}
              alt={selectedMovie.Title}
            />
            <div className="details-content">
              <h2>{selectedMovie.Title}</h2>
              <p className="meta">{selectedMovie.Year} • {selectedMovie.Genre} • {selectedMovie.Runtime}</p>
              <p className="rating">⭐ {selectedMovie.imdbRating} / 10</p>
              <p className="plot">{selectedMovie.Plot}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;