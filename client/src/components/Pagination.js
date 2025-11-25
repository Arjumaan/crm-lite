import React from 'react';

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <nav className="mt-4 flex gap-2 justify-center" aria-label="Pagination">
      <button
        onClick={() => onPageChange(Math.max(page - 1, 1))}
        disabled={page === 1}
        className="px-3 py-1 border rounded disabled:opacity-50"
        aria-label="Previous page"
      >
        Prev
      </button>
      <span className="px-3 py-1 border rounded" aria-live="polite">
        Page {page} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(Math.min(page + 1, totalPages))}
        disabled={page === totalPages}
        className="px-3 py-1 border rounded disabled:opacity-50"
        aria-label="Next page"
      >
        Next
      </button>
    </nav>
  );
};

export default Pagination;
