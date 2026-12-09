import db from './src/models/db.js';

const result = await db.query(
    `UPDATE users
     SET role_id = (SELECT role_id FROM roles WHERE role_name = 'admin')
     WHERE email = 'admin@example.com'
     RETURNING user_id, email;`
);

console.log(result.rows);
process.exit(0);