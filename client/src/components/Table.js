import React from 'react';

const Table = ({ headers, rows, sortBy, sortOrder, onSort, rowKey }) => {
  const renderSortIndicator = (field) => {
    if (sortBy !== field) return null;
    return sortOrder === 'asc' ? ' ▲' : ' ▼';
  };

  return (
    <table className="min-w-full bg-white border">
      <thead>
        <tr>
          {headers.map(({ label, field, sortable }) => (
            <th
              key={field}
              className={`p-2 border-b cursor-${sortable ? 'pointer' : 'default'}`}
              onClick={sortable ? () => onSort(field) : undefined}
              scope="col"
              aria-sort={sortBy === field ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
            >
              {label}
              {sortable && renderSortIndicator(field)}
            </th>
          ))}
          <th className="p-2 border-b">Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={headers.length + 1} className="text-center p-4">No data found.</td>
          </tr>
        ) : (
          rows.map((row) => (
            <tr key={row[rowKey]} className="hover:bg-gray-100">
              {headers.map(({ field }) => (
                <td key={field} className="p-2 border-b">{row[field]}</td>
              ))}
              <td className="p-2 border-b space-x-2">
                {row.actions && row.actions.map(({ label, onClick, className }, idx) => (
                  <button key={idx} onClick={() => onClick(row)} className={className}>
                    {label}
                  </button>
                ))}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
};

export default Table;
