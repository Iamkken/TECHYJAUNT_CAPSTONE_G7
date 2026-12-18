
-- 005_booking_messaging.sql

-- One conversation per booking.
CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,

    booking_id INTEGER NOT NULL UNIQUE
        REFERENCES bookings(id) ON DELETE CASCADE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Messages exchanged between the customer and artisan.
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,

    conversation_id INTEGER NOT NULL
        REFERENCES conversations(id) ON DELETE CASCADE,

    sender_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,

    message TEXT NOT NULL
        CHECK (LENGTH(TRIM(message)) > 0),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL
);

-- Efficient chronological retrieval of conversation messages.
CREATE INDEX idx_messages_conversation_created
ON messages (conversation_id, created_at, id);

-- Efficient retrieval of messages by sender.
CREATE INDEX idx_messages_sender
ON messages (sender_id);

-- Efficient lookup of conversations by booking.
CREATE INDEX idx_conversations_booking
ON conversations (booking_id);
