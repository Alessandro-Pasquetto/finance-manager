ALTER TABLE positions
    DROP CONSTRAINT chk_positions_quantity;

ALTER TABLE positions
    ADD CONSTRAINT chk_positions_quantity
        CHECK (quantity > 0);