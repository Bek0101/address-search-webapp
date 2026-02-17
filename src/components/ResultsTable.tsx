import React from 'react';
import type { AddressRow } from '../lib/types';
import './ResultsTable.css';

interface ResultsTableProps {
  results: AddressRow[];
  onSelectRow: (address: AddressRow) => void;
}

const ResultsTable: React.FC<ResultsTableProps> = ({ results, onSelectRow }) => {
  return (
    <div className="results-table-wrapper">
      <table className="results-table">
        <thead>
          <tr>
            <th className="col-zip">Postal Code</th>
            <th className="col-pref">Prefecture</th>
            <th className="col-city">City</th>
            <th className="col-town">Town</th>
          </tr>
        </thead>
        <tbody>
          {results.map((row, idx) => (
            <tr
              key={`${row.zip7}-${idx}`}
              className="table-row"
              onClick={() => onSelectRow(row)}
              role="button"
              tabIndex={0}
              onKeyPress={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onSelectRow(row);
                }
              }}
            >
              <td className="col-zip">{row.zip7}</td>
              <td className="col-pref">{row.prefKanji}</td>
              <td className="col-city">{row.cityKanji}</td>
              <td className="col-town">{row.townKanji}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ResultsTable;
