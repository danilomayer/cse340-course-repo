import bcrypt from 'bcrypt';
import db from './db.js';

const createUser = async (name, email, passwordHash) => {
    const default_role = 'user';
    const query = `
        INSERT INTO public.users (name, email, password_hash, role_id)
        VALUES ($1, $2, $3, (SELECT role_id FROM public.roles WHERE role_name = $4))
        RETURNING user_id;
    `;
    const queryParams = [name, email, passwordHash, default_role];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create user');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new user with ID:', result.rows[0].user_id);
    }

    return result.rows[0].user_id;
};

const findUserByEmail = async (email) => {
    const query = `
        SELECT u.user_id, u.name, u.email, u.password_hash, r.role_name
        FROM public.users u
        JOIN public.roles r ON u.role_id = r.role_id
        WHERE u.email = $1;
    `;
    const queryParams = [email];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        return null; // User not found
    }

    return result.rows[0];
};

const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash);
};

const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email);
    if (!user) {
        return null;
    }

    const passwordIsCorrect = await verifyPassword(password, user.password_hash);
    if (!passwordIsCorrect) {
        return null;
    }

    // Never keep the password hash on the user object that goes into the session
    delete user.password_hash;
    return user;
};

const getAllUsers = async () => {
    // Never select password_hash here: this list is shown on a web page
    const query = `
        SELECT u.user_id, u.name, u.email, r.role_name
        FROM public.users u
        LEFT JOIN public.roles r ON u.role_id = r.role_id
        ORDER BY u.name, u.user_id;
    `;

    const result = await db.query(query);

    return result.rows;
};

export { createUser, authenticateUser, getAllUsers };