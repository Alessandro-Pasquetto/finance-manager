ALTER TABLE accounts
DROP CONSTRAINT uk_accounts_user_iban;

ALTER TABLE accounts
ADD CONSTRAINT uk_accounts_iban UNIQUE (iban);