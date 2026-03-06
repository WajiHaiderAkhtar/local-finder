import React from 'react';

const NotificationModal = ({ visible, productCategory, onRespond }) => {
  if (!visible) return null;

  return (
    <div className="notification-modal">
      <div className="notification-content">
        <h2>New request</h2>
        <p className="muted">
          A nearby user is searching for: <strong>{productCategory}</strong>
        </p>
        <div className="notification-actions">
          <button type="button" onClick={() => onRespond('no')}>
            No
          </button>
          <button type="button" onClick={() => onRespond('yes')}>
            Yes
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;

