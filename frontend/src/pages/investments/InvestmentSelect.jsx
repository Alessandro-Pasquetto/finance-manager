import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';
import './InvestmentSelect.css';

function InvestmentSelect({ investments, value, onChange, disabled = false }) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef(null);

    const selectedInvestment = investments.find(
        investment => String(investment.id) === String(value)
    );

    const filteredInvestments = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return investments;
        }

        return investments.filter(investment =>
            [
                investment.name,
                investment.ticker,
                investment.isin,
                investment.category,
                investment.exchange
            ].some(field => field?.toLowerCase().includes(query))
        );
    }, [investments, search]);

    useEffect(() => {
        function handleClickOutside(event) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target)
            ) {
                setIsOpen(false);
                setSearch('');
            }
        }

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    function handleSelect(investment) {
        onChange(String(investment.id));
        setIsOpen(false);
        setSearch('');
    }

    function handleToggle() {
        if (disabled) return;

        setIsOpen(previous => !previous);
        setSearch('');
    }

    function formatCategory(category) {
        return category
            .replaceAll('_', ' ')
            .toLowerCase()
            .replace(/\b\w/g, char => char.toUpperCase());
    }

    return (
        <div className="investment-select" ref={containerRef}>
            <button
                type="button"
                className={`investment-select-trigger ${isOpen ? 'active' : ''}`}
                onClick={handleToggle}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
            >
                {selectedInvestment ? (
                    <div className="investment-select-selected">
                        <span className="investment-select-name">
                            {selectedInvestment.name}
                        </span>

                        <span className="investment-select-details">
                            <span className={`investment-category ${selectedInvestment.category.toLowerCase()}`}>
                                {formatCategory(selectedInvestment.category)}
                            </span>

                            {selectedInvestment.ticker && (
                                <span>{selectedInvestment.ticker}</span>
                            )}

                            {selectedInvestment.isin && (
                                <span>ISIN: {selectedInvestment.isin}</span>
                            )}
                        </span>
                    </div>
                ) : (
                    <span className="investment-select-placeholder">
                        Select an investment
                    </span>
                )}

                <ChevronDown
                    size={18}
                    className={`investment-select-chevron ${isOpen ? 'rotated' : ''}`}
                />
            </button>

            {isOpen && (
                <div className="investment-select-dropdown">
                    <div className="investment-select-search">
                        <Search size={17} />

                        <input
                            type="text"
                            placeholder="Search by name, ticker or ISIN..."
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            autoFocus
                        />
                    </div>

                    <div className="investment-select-options" role="listbox">
                        {filteredInvestments.length > 0 ? (
                            filteredInvestments.map(investment => {
                                const isSelected =
                                    String(investment.id) === String(value);

                                return (
                                    <button
                                        type="button"
                                        key={investment.id}
                                        className={`investment-select-option ${isSelected ? 'selected' : ''}`}
                                        onClick={() => handleSelect(investment)}
                                        role="option"
                                        aria-selected={isSelected}
                                    >
                                        <div className="investment-option-content">
                                            <span className="investment-option-name">
                                                {investment.name}
                                            </span>

                                            <div className="investment-option-details">
                                                <span className={`investment-category ${investment.category.toLowerCase()}`}>
                                                    {formatCategory(investment.category)}
                                                </span>

                                                {investment.ticker && (
                                                    <span>{investment.ticker}</span>
                                                )}
                                            </div>

                                            {investment.isin && (
                                                <span className="investment-option-isin">
                                                    ISIN: {investment.isin}
                                                </span>
                                            )}
                                        </div>

                                        {isSelected && (
                                            <Check size={18} className="investment-option-check" />
                                        )}
                                    </button>
                                );
                            })
                        ) : (
                            <div className="investment-select-empty">
                                No investments found.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default InvestmentSelect;