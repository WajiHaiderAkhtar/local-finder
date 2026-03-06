import React from 'react';

const ShopResultList = ({ results }) => {
  if (!results || results.length === 0) {
    return <p className="muted">No shops have responded Yes yet.</p>;
  }

  return (
    <div className="results-list">
      {results.map((shop) => (
        <div key={shop.id} className="result-item">
          <div>
            <div>{shop.shopName}</div>
            <div className="muted">
              {shop.ownerName} • {shop.shopCategory || 'General'}
            </div>
          </div>
          <div>
            {typeof shop.distanceKm === 'number' ? (
              <span className="badge">
                {shop.distanceKm.toFixed(2)} km
              </span>
            ) : (
              <span className="badge">Distance N/A</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ShopResultList;

