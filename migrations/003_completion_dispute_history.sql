
BEGIN;

CREATE TABLE completion_dispute_history (
    id SERIAL PRIMARY KEY,
    complaint_id INTEGER NOT NULL
        REFERENCES complaints(id) ON DELETE CASCADE,
    resolution_outcome VARCHAR(40) NOT NULL
        CHECK (
            resolution_outcome IN (
                'customer_satisfied',
                'artisan_must_rework',
                'customer_claim_rejected'
            )
        ),
    resolution_notes TEXT NOT NULL,
    investigated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX completion_dispute_history_complaint_id_idx
ON completion_dispute_history (complaint_id);

COMMIT;
