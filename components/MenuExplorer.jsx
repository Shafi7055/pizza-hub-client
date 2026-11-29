"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { menuCategories, menuItems } from "../lib/menu-data";
import { api } from "../lib/api";
import { useCart } from "./CartProvider";
import FavoriteButton from "./FavoriteButton";
import { useFavorites } from "../lib/use-favorites";

const locations = ["All locations", ...new Set(menuItems.map((item) => item.location))];

export default function MenuExplorer() {
  const [category, setCategory] = useState("All slices");
  const [location, setLocation] = useState("All locations");
  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("recommended");
  const [remoteItems, setRemoteItems] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addItem, items: cartItems } = useCart();
  const { favoriteIds, busyIds, loading: favoritesLoading, error: favoriteError, toggleFavorite } = useFavorites();

  useEffect(() => {
    api("/api/menu")
      .then(({ items }) => setRemoteItems(items))
      .catch((requestError) => {
        setError(requestError.message);
        setRemoteItems(menuItems);
      })
      .finally(() => setLoading(false));
  }, []);

  const sourceItems = remoteItems || menuItems;
  const locations = ["All locations", ...new Set(sourceItems.map((item) => item.location))];

  const items = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = sourceItems.filter((item) => {
      const matchesCategory = category === "All slices" || item.category === category;
      const matchesLocation = location === "All locations" || item.location === location;
      const matchesQuery =
        !normalizedQuery ||
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.vendor.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesLocation && matchesQuery;
    });

    if (sortOrder === "price-asc") return filtered.sort((a, b) => a.price - b.price);
    if (sortOrder === "price-desc") return filtered.sort((a, b) => b.price - a.price);
    return filtered;
  }, [category, location, query, sortOrder, sourceItems]);

  function addToCart(item) {
    addItem(item);
  }

  return (
    <>
      {loading && <p className="demo-note" role="status">Loading menu items…</p>}
      {error && <p className="demo-note" role="alert">{error} Showing sample menu items instead.</p>}
      {favoriteError && <p className="demo-note" role="alert">{favoriteError}</p>}
      <div className="browse-toolbar">
        <label className="search-field browse-search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.7" cy="8.7" r="5.6" /><path d="m13 13 4 4" /></svg>
          <input aria-label="Search menu items" onChange={(event) => setQuery(event.target.value)} placeholder="Search menu items or restaurants" value={query} />
        </label>
        <label className="select-field">
          <span>Category</span>
          <select aria-label="Filter by category" onChange={(event) => setCategory(event.target.value)} value={category}>
            {menuCategories.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label className="select-field">
          <span>Location</span>
          <select aria-label="Filter by location" onChange={(event) => setLocation(event.target.value)} value={location}>
            {locations.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label className="select-field sort-field">
          <span>Sort by</span>
          <select aria-label="Sort menu items" onChange={(event) => setSortOrder(event.target.value)} value={sortOrder}>
            <option value="recommended">Recommended</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>
      <p className="results-count">{items.length} {items.length === 1 ? "menu item" : "menu items"} to explore</p>
      {items.length ? (
        <div className="menu-grid">
          {items.map((item) => (
            <article className="menu-card" key={item.id}>
              <div className="card-image-wrap">
                <Link className="card-image-link" href={`/menu/${item.id}`} aria-label={`View ${item.name}`}>
                  <img className="card-image" src={item.image} alt={item.name} />
                  <span className="item-tag">{item.tag}</span>
                </Link>
                <FavoriteButton
                  itemName={item.name}
                  isFavorite={favoriteIds.includes(item.id)}
                  isLoading={favoritesLoading || busyIds.includes(item.id)}
                  onClick={() => toggleFavorite(item.id)}
                />
                {cartItems.some((cartItem) => cartItem.id === item.id) && <span className="cart-added-check" aria-label="Added to bag">✓</span>}
              </div>
              <div className="card-content">
                <div className="card-meta"><span>★ {item.rating}</span><i />{item.location}<i />{item.category}</div>
                <div className="card-title-row">
                  <h2><Link href={`/menu/${item.id}`}>{item.name}</Link></h2>
                  <span className="price">${item.price.toFixed(2)}</span>
                </div>
                <p>{item.description}</p>
                <div className="browse-card-footer">
                  <span>{item.vendor}</span>
                  <Link className="details-link" href={`/menu/${item.id}`}>View details <span>↗</span></Link>
                </div>
                <button className="add-button browse-add-button" type="button" onClick={() => addToCart(item)}>
                  Add to bag <span>+</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span>🍕</span>
          <h2>No menu items found just yet.</h2>
          <p>Try changing your search or filters to find another favorite.</p>
          <button type="button" onClick={() => {
            setCategory("All slices");
            setLocation("All locations");
            setQuery("");
            setSortOrder("recommended");
          }}>Reset filters</button>
        </div>
      )}
    </>
  );
}
