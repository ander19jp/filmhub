// src/pages/MovieDetail.jsx
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

function MovieDetail() {
  const navigate = useNavigate();
  const { movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!movieId) return;

    const fetchMovie = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = `https://api.themoviedb.org/3/movie/${movieId}?api_key=${API_KEY}&language=ja-JP`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`ステータス ${res.status}`);
        const data = await res.json();
        setMovie(data);
      } catch (err) {
        setError(err.message || '取得エラー');
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [movieId]);

  if (loading) return <div className="movie-detail">読み込み中...</div>;
  if (error) return (
    <div className="movie-detail">
      <button className="back-button" onClick={() => navigate(-1)}>← 戻る</button>
      <div>エラー: {error}</div>
    </div>
  );

  const posterUrl = movie && movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : 'https://via.placeholder.com/500x750?text=No+Image';

  return (
    <div className="movie-detail">
      <button className="back-button" onClick={() => navigate(-1)}>← 戻る</button>
      <div className="detail-content">
        <img src={posterUrl} alt={movie.title} className="detail-poster" />
        <div className="detail-info">
          <h2>{movie.title}</h2>
          {movie.tagline && <p className="tagline">{movie.tagline}</p>}
          <div className="detail-meta">
            <span>⭐ {movie.vote_average}</span>
            {movie.release_date && <span>{movie.release_date.slice(0, 4)}年</span>}
            {movie.runtime && <span>{movie.runtime}分</span>}
          </div>
          <div className="genres">
            {movie.genres && movie.genres.map((genre) => (
              <span key={genre.id} className="genre-tag">{genre.name}</span>
            ))}
          </div>
          <h3>あらすじ</h3>
          <p>{movie.overview}</p>
        </div>
      </div>
    </div>
  );
}

export default MovieDetail;