
// Calculate expiry one calendar month after activation.
const calculateExpiryDate = (startDate = new Date()) => {
    const expiryDate = new Date(startDate);
    const originalDay = expiryDate.getUTCDate();

    expiryDate.setUTCDate(1);
    expiryDate.setUTCMonth(expiryDate.getUTCMonth() + 1);

    const lastDayOfMonth = new Date(
        Date.UTC(
            expiryDate.getUTCFullYear(),
            expiryDate.getUTCMonth() + 1,
            0
        )
    ).getUTCDate();

    expiryDate.setUTCDate(
        Math.min(originalDay, lastDayOfMonth)
    );

    return expiryDate;
};

module.exports = calculateExpiryDate;
