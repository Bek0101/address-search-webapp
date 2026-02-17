import React from 'react';
import type { AddressRow } from '../lib/types';
import './ConfirmModal.css';

interface ConfirmModalProps {
  address: AddressRow;
  onClose: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ address, onClose }) => {
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>Confirmed Address</h2>
          <button
            onClick={onClose}
            className="modal-close"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="address-field">
            <label>Postal Code</label>
            <div className="address-value">{address.zip7}</div>
          </div>

          <div className="address-field">
            <label>Prefecture (都道府県)</label>
            <div className="address-value">{address.prefKanji}</div>
            <div className="address-kana">{address.prefKanaNorm}</div>
          </div>

          <div className="address-field">
            <label>City (市区町村)</label>
            <div className="address-value">{address.cityKanji}</div>
            <div className="address-kana">{address.cityKanaNorm}</div>
          </div>

          <div className="address-field">
            <label>Town/District (町丁目)</label>
            <div className="address-value">{address.townKanji}</div>
            <div className="address-kana">{address.townKanaNorm}</div>
          </div>

          <div className="full-address">
            <label>Full Address (in Kanji)</label>
            <div className="address-value full">
              {address.prefKanji}
              {address.cityKanji}
              {address.townKanji}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn-close">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
