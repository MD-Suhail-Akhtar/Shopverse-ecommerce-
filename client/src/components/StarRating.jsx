import React, { useState } from 'react';
import { FiStar } from 'react-icons/fi';

const StarRating = ({
  rating = 0,
  maxStars = 5,
  interactive = false,
  onChange = () => {},
  size = 'md',
}) => {
  const [hoverRating, setHoverRating] = useState(0);

  const sizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-6 h-6',
  };

  const starClass = sizeClasses[size] || sizeClasses.md;

  return (
    <div className="flex items-center gap-1">
      {[...Array(maxStars)].map((_, index) => {
        const starValue = index + 1;
        const isFilled =
          (hoverRating || rating) >= starValue ||
          (rating > index && rating < starValue);

        return (
          <button
            key={index}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange(starValue)}
            onMouseEnter={() => interactive && setHoverRating(starValue)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            className={`${
              interactive ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'
            } focus:outline-none`}
            aria-label={`Rate ${starValue} stars`}
          >
            <FiStar
              className={`${starClass} ${
                isFilled
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-neutral-300'
              } transition-colors`}
            />
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
