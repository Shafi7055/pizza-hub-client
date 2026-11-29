"use client";

export default function FavoriteButton({ itemName, isFavorite, isLoading, onClick }) {
  return (
    <button
      className={`favorite-button${isFavorite ? " is-favorite" : ""}`}
      type="button"
      onClick={onClick}
      disabled={isLoading}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? `Remove ${itemName} from favorites` : `Add ${itemName} to favorites`}
    >
      {isFavorite ? "♥" : "♡"}
    </button>
  );
}
