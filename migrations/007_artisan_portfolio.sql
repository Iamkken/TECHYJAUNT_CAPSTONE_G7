
CREATE TABLE artisan_portfolio (
    id SERIAL PRIMARY KEY,

    artisan_id INTEGER NOT NULL
        REFERENCES artisan_profiles(id)
        ON DELETE CASCADE,

    image_url TEXT NOT NULL,

    public_id TEXT NOT NULL UNIQUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_artisan_portfolio_artisan_id
ON artisan_portfolio(artisan_id);
