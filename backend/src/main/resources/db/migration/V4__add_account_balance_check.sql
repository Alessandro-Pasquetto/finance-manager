ALTER TABLE accounts
ADD CONSTRAINT chk_accounts_balance
CHECK (balance >= 0);