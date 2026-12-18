BEGIN;

CREATE UNIQUE INDEX complaints_one_completion_dispute_per_booking
ON complaints (booking_id)
WHERE complaint_type = 'completion_dispute';

COMMIT;