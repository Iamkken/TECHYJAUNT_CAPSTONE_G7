CREATE TABLE customer_favourites (
    id SERIAL PRIMARY KEY,

    customer_id INTEGER NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    artisan_id INTEGER NOT NULL
        REFERENCES artisan_profiles(id)
        ON DELETE CASCADE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT customer_favourites_unique
        UNIQUE (customer_id, artisan_id)
);