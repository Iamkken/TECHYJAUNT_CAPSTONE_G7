
const pool = require('../config/db');

const getAdminUsers = async (filters) => {
    const {
        page,
        limit,
        role,
        account_status,
        is_email_verified,
        search
    } = filters;

    const offset = (page - 1) * limit;

    const conditions = [];
    const values = [];

    const addCondition = (condition, value) => {
        values.push(value);
        conditions.push(condition.replace('?', `$${values.length}`));
    };

    if (role) {
        addCondition('role = ?', role);
    }

    if (account_status) {
        addCondition('account_status = ?', account_status);
    }

    if (is_email_verified !== undefined) {
        addCondition('is_email_verified = ?', is_email_verified);
    }

    if (search) {
        values.push(`%${search}%`);
        const parameter = `$${values.length}`;

        conditions.push(
            `(full_name ILIKE ${parameter}
              OR email ILIKE ${parameter}
              OR phone ILIKE ${parameter})`
        );
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

    const countResult = await pool.query(
        `SELECT COUNT(*) AS total
         FROM users
         ${whereClause}`,
        values
    );

    const totalRecords = Number(countResult.rows[0].total);

    const usersResult = await pool.query(
        `SELECT
            id,
            full_name,
            email,
            phone,
            role,
            is_email_verified,
            account_status,
            city,
            area,
            created_at
         FROM users
         ${whereClause}
         ORDER BY created_at DESC, id DESC
         LIMIT $${values.length + 1}
         OFFSET $${values.length + 2}`,
        [...values, limit, offset]
    );

    return {
        total: totalRecords,
        pagination: {
            current_page: page,
            limit,
            total_records: totalRecords,
            total_pages: Math.ceil(totalRecords / limit),
            has_next_page: page * limit < totalRecords,
            has_previous_page: page > 1
        },
        users: usersResult.rows
    };
};


const updateUserStatus = async (userId, accountStatus, adminId) => {
    if (Number(userId) === Number(adminId)) {
        return {
            error: 'You cannot change your own account status.',
            statusCode: 403
        };
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const userResult = await client.query(
            `SELECT id, account_status
             FROM users
             WHERE id = $1
             FOR UPDATE`,
            [userId]
        );

        if (userResult.rows.length === 0) {
            await client.query('ROLLBACK');

            return {
                error: 'User not found.',
                statusCode: 404
            };
        }

        const user = userResult.rows[0];

        if (user.role === 'admin') {
            await client.query('ROLLBACK');

            return {
                error: 'Administrator accounts cannot be suspended or reactivated through user management.',
                statusCode: 403
            };
        }

        if (user.account_status === 'removed') {
            await client.query('ROLLBACK');

            return {
                error: 'Removed accounts cannot be reactivated through this endpoint.',
                statusCode: 409
            };
        }

        if (user.account_status === accountStatus) {
            await client.query('ROLLBACK');

            return {
                error: `User account is already ${accountStatus}.`,
                statusCode: 409
            };
        }

        const updateResult = await client.query(
            `UPDATE users
             SET account_status = $1,
                 token_version = token_version + 1
             WHERE id = $2
             RETURNING
                id,
                full_name,
                email,
                role,
                account_status`,
            [accountStatus, userId]
        );

        await client.query('COMMIT');

        return {
            user: updateResult.rows[0]
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};


module.exports = {
    getAdminUsers,
    updateUserStatus
};
