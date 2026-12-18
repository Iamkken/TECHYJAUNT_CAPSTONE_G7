
BEGIN;

-- 1. Extend the permitted booking statuses
ALTER TABLE bookings
DROP CONSTRAINT bookings_status_check;

ALTER TABLE bookings
ADD CONSTRAINT bookings_status_check
CHECK (
    status IN (
        'pending',
        'accepted',
        'declined',
        'in_progress',
        'awaiting_customer_confirmation',
        'completion_disputed',
        'completed',
        'cancelled'
    )
);

-- 2. Identify the type of complaint
ALTER TABLE complaints
ADD COLUMN complaint_type VARCHAR(30) NOT NULL DEFAULT 'general';

ALTER TABLE complaints
ADD CONSTRAINT complaints_type_check
CHECK (
    complaint_type IN ('general', 'completion_dispute')
);

-- 3. Record the outcome of administrative investigations
ALTER TABLE complaints
ADD COLUMN resolution_outcome VARCHAR(40);

ALTER TABLE complaints
ADD COLUMN resolution_notes TEXT;

ALTER TABLE complaints
ADD COLUMN resolved_at TIMESTAMP;

ALTER TABLE complaints
ADD CONSTRAINT complaints_resolution_outcome_check
CHECK (
    resolution_outcome IS NULL
    OR resolution_outcome IN (
        'customer_satisfied',
        'artisan_must_rework',
        'customer_claim_rejected'
    )
);

COMMIT;
