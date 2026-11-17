import fs from 'fs';
import db from './src/models/db.js';

const sql = fs.readFileSync(new URL('./src/setup.sql', import.meta.url), 'utf8');

try {
    await db.query(sql);
    console.log('setup.sql ran successfully');
} catch (error) {
    console.error('setup.sql failed:', error.message);
}

process.exit(0);