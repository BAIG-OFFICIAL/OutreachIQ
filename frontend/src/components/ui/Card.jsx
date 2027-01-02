import React from 'react';

const Card = ({ children, className = '', header = null }) => {
  return (
    <div className={`bg-surface-card rounded-xl shadow-soft border border-border ${className}`}>
      {header && (
        <div className="px-6 py-4 border-b border-border bg-surface-main rounded-t-xl">
          {header}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

export default Card;