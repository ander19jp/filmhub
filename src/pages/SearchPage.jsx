// src/pages/SearchPage.jsx
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

function SearchPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState("");
  const [movies, setMovies] = useState([]);
  const [rawResults, setRawResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sort, setSort] = useState('relevance');
  const [searched, setSearched] = useState(false);

  // マウント時に ?q= を読み取り、自動検索
  useEffect(() => {
    const q = searchParams.get("q") || "";
    const s = searchParams.get("sort") || 'relevance';
    setSort(s);
    if (q) {
      setKeyword(q);
      if (q.trim().length >= 2) {
        doSearch(q, s);
      } else {
        setSearched(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 実際の検索処理
  const sortMovies = (list, mode) => {
    if (!Array.isArray(list)) return [];
    if (mode === 'new') {
      return [...list].sort((a, b) => {
        const ta = a.release_date ? Date.parse(a.release_date) : 0;
        const tb = b.release_date ? Date.parse(b.release_date) : 0;
        return tb - ta;
      });
    }
    if (mode === 'old') {
      return [...list].sort((a, b) => {
        const ta = a.release_date ? Date.parse(a.release_date) : 0;
        const tb = b.release_date ? Date.parse(b.release_date) : 0;
        return ta - tb;
      });
    }
    if (mode === 'popular') {
      return [...list].sort((a, b) => {
        const pa = typeof a.popularity === 'number' ? a.popularity : 0;
        const pb = typeof b.popularity === 'number' ? b.popularity : 0;
        return pb - pa;
      });
    }
    return [...list];
  };

  const doSearch = async (q, s = sort) => {
    setLoading(true);
    setError(null);
    try {
      const url = `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}&language=ja-JP`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`ステータス ${response.status}`);
      const data = await response.json();
      const results = data.results || [];
      setRawResults(results);
      setMovies(sortMovies(results, s));
    } catch (err) {
      console.error(err);
      setError("映画データの取得に失敗しました");
      setMovies([]);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  // 検索ボタン押下用ラッパー：URLにクエリをセットして検索
  const searchMovies = async () => {
    const q = keyword.trim();
    if (!q) return;
    if (q.length < 2) {
      setError("検索ワードは2文字以上で入力してください");
      setMovies([]);
      setSearched(true);
      setSearchParams({});
      return;
    }
    setSearchParams({ q, sort });
    await doSearch(q, sort);
  };

  // 検索結果をクリアする
  const clearSearch = () => {
    setKeyword('');
    setMovies([]);
    setError(null);
    setSearched(false);
    setSearchParams({});
    setRawResults([]);
  };

  const handleSortChange = (e) => {
    const s = e.target.value;
    setSort(s);
    // reflect in URL
    const q = keyword.trim();
    if (q) setSearchParams({ q, sort: s });
    else setSearchParams({});

    // Re-sort current raw results (if any)
    if (rawResults && rawResults.length > 0) {
      setMovies(sortMovies(rawResults, s));
    }
  };

  return (
    <div>
      {/* 検索バー */}
      <form
        className="search-bar"
        onSubmit={(e) => {
          e.preventDefault();
          searchMovies();
        }}
      >
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="映画タイトルを入力..."
        />
        <button type="submit">検索</button>
        <button type="button" className="clear-button" onClick={clearSearch}>クリア</button>
      </form>

      {/* 並び替え */}
      <div style={{ margin: '12px 0', display: 'flex', gap: 8, alignItems: 'center' }}>
        <label style={{ color: '#ccc' }}>並び替え:</label>
        <select value={sort} onChange={handleSortChange}>
          <option value="relevance">関連度</option>
          <option value="popular">人気順</option>
          <option value="new">公開日が新しい順</option>
          <option value="old">公開日が古い順</option>
        </select>
      </div>

      {/* 検索結果表示 */}
      {loading && <div className="message">読み込み中...</div>}
      {error && <div className="message error">{error}</div>}
      {!error && searched && movies.length === 0 && (
        <div className="message empty">映画が見つかりませんでした</div>
      )}

      <div className="movie-grid">
        {movies.map((movie) => {
          const posterUrl = movie && movie.poster_path
            ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
            : "https://via.placeholder.com/300x450?text=No+Image";
          const year = movie.release_date ? movie.release_date.slice(0, 4) : "";
          return (
            <div
              key={movie.id}
              className="movie-card"
              onClick={() => navigate(`/movie/${movie.id}`)}
            >
              <img src={posterUrl} alt={movie.title} />
              <div className="movie-card-info">
                <h3>{movie.title}</h3>
                <p>{year}年</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SearchPage;
