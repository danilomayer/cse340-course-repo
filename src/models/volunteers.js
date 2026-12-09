import db from './db.js';

const addVolunteer = async (userId, projectId) => {
    // ON CONFLICT DO NOTHING means a double click cannot create a duplicate signup
    const query = `
        INSERT INTO public.project_volunteer (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING;
    `;

    await db.query(query, [userId, projectId]);
};

const removeVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM public.project_volunteer
        WHERE user_id = $1 AND project_id = $2
        RETURNING project_id;
    `;

    const result = await db.query(query, [userId, projectId]);

    // true if a signup was removed, false if there was nothing to remove
    return result.rows.length > 0;
};

const isUserVolunteering = async (userId, projectId) => {
    const query = `
        SELECT 1
        FROM public.project_volunteer
        WHERE user_id = $1 AND project_id = $2;
    `;

    const result = await db.query(query, [userId, projectId]);

    return result.rows.length > 0;
};

const getVolunteerProjectsByUserId = async (userId) => {
    const query = `
        SELECT projects.project_id,
               projects.project_title,
               projects.date,
               projects.location,
               projects.organization_id,
               organization.name AS organization_name
        FROM public.project_volunteer
        JOIN public.projects
          ON project_volunteer.project_id = projects.project_id
        JOIN public.organization
          ON projects.organization_id = organization.organization_id
        WHERE project_volunteer.user_id = $1
        ORDER BY projects.date, projects.project_id;
    `;

    const result = await db.query(query, [userId]);

    return result.rows;
};

export { addVolunteer, removeVolunteer, isUserVolunteering, getVolunteerProjectsByUserId };