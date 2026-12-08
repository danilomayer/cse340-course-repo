import bcrypt from 'bcrypt';
import { body, validationResult } from 'express-validator';
import { createUser } from '../models/users.js';

// Define validation rules for the registration form
const registrationValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
    body('email')
        .trim()
        .toLowerCase()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email address')
        .isLength({ max: 100 }).withMessage('Email cannot exceed 100 characters'),
    // bcrypt only uses the first 72 bytes of a password, so longer ones are rejected
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 8, max: 72 }).withMessage('Password must be between 8 and 72 characters')
];

const showUserRegistrationForm = (req, res) => {
    res.render('register', { title: 'Register' });
};

const processUserRegistrationForm = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/register');
    }

    const { name, email, password } = req.body;

    try {
        // Hash the password before storing it
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create the user in the database
        await createUser(name, email, passwordHash);

        // Redirect to the home page after successful registration
        req.flash('success', 'Registration successful! Please log in.');
        res.redirect('/');
    } catch (error) {
        // 23505 is PostgreSQL's "unique violation": this email is already registered
        if (error.code === '23505') {
            req.flash('error', 'That email address is already registered.');
            return res.redirect('/register');
        }

        console.error('Error registering user:', error);
        req.flash('error', 'An error occurred during registration. Please try again.');
        res.redirect('/register');
    }
};

export { showUserRegistrationForm, processUserRegistrationForm, registrationValidation };