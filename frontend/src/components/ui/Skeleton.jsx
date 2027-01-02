import React from 'react';

const Skeleton = ({ className = 'h-4 bg-lavender-soft rounded', style = {} }) => {
  return (
    <div className={`animate-pulse ${className}`} style={style} />
  );
};

export default Skeleton;