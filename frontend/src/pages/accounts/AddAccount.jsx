import { useState } from 'react';
import { X } from 'lucide-react';
import './AddAccount.css';

function AddAccount({ onClose, onSave }) {
    const [formData, setFormData] = useState({
        name: '',
        bank: '',
        iban: '',
        balance: ''
    });

    function handleChange(event) {
        const { name, value } = event.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        onSave({
            ...formData,
            balance: Number(formData.balance)
        });
    }

    return (
        <div className="add-account-overlay" onClick={onClose}>
            <div className="add-account-modal" onClick={event => event.stopPropagation()}>
                <div className="add-account-header">
                    <div>
                        <h2>Add Account</h2>
                        <p>Enter the details of your bank account.</p>
                    </div>
                    <button
                        type="button"
                        className="close-modal-button"
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="add-account-fields">
                        <div className="form-group">
                            <label htmlFor="account-name">Account Name</label>
                            <input
                                id="account-name"
                                type="text"
                                name="name"
                                placeholder="e.g. Main Account"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="account-bank">Bank</label>
                            <input
                                id="account-bank"
                                type="text"
                                name="bank"
                                placeholder="e.g. Intesa Sanpaolo"
                                value={formData.bank}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="account-iban">IBAN</label>
                            <input
                                id="account-iban"
                                type="text"
                                name="iban"
                                placeholder="e.g. IT60 X054 2811..."
                                value={formData.iban}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="account-balance">Initial Balance (€)</label>
                            <input
                                id="account-balance"
                                type="number"
                                name="balance"
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                value={formData.balance}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="add-account-actions">
                        <button
                            type="button"
                            className="cancel-account-button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="save-account-button">
                            Save Account
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddAccount;