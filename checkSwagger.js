
const spec = require('./config/swagger');

const missing = [];

for (const [path, methods] of Object.entries(spec.paths || {})) {
    for (const [method, op] of Object.entries(methods)) {

        if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) {
            continue;
        }

        const endpoint = `${method.toUpperCase()} ${path}`;

        if (!op.summary) {
            missing.push(`${endpoint}: missing summary`);
        }

        if (!op.responses || !Object.keys(op.responses).length) {
            missing.push(`${endpoint}: missing responses`);
        }

        if (path.includes('{') && !op.parameters?.length) {
            missing.push(`${endpoint}: check path parameters`);
        }

        const bodylessEndpoints = [
            'POST /api/auth/logout',
            'PUT /api/customer/bookings/{bookingId}/confirm-completion',
            'PUT /api/messages/bookings/{bookingId}/read',
            'PUT /api/notifications/{notificationId}/read',
            'PUT /api/notifications/read-all'
        ];

        if (
            ['post', 'put', 'patch'].includes(method) &&
            !op.requestBody &&
            !bodylessEndpoints.includes(endpoint)
        ) {
            missing.push(`${endpoint}: missing request body`);
        }
    }
}

console.log('Documentation completeness check');
console.log('Issues found:', missing.length);

missing.forEach(item => console.log('-', item));
