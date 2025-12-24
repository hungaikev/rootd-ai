-- Respondents table
CREATE TABLE respondents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email_hash VARCHAR(255),
    web3_wallet_address VARCHAR(255),
    trust_score DECIMAL(3,2) DEFAULT 1.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_respondents_email_hash ON respondents(email_hash);
CREATE INDEX idx_respondents_wallet_address ON respondents(web3_wallet_address);

