import db from './db.js';

const getAllProjects = async () => {
    const query = `
        SELECT projects.project_id,
               projects.date,
               projects.location,
               projects.project_title,
               organization.name AS organization_name
        FROM public.projects
        JOIN public.organization
          ON projects.organization_id = organization.organization_id
        ORDER BY projects.date, projects.project_id;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getProjectsByOrganizationId = async (organizationId) => {
    const query = `
        SELECT project_id,
               organization_id,
               project_title,
               description,
               location,
               date
        FROM public.projects
        WHERE organization_id = $1
        ORDER BY date, project_id;
    `;

    const queryParams = [organizationId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const getUpcomingProjects = async (number_of_projects) => {
    const query = `
        SELECT projects.project_id,
               projects.project_title,
               projects.description,
               projects.date,
               projects.location,
               projects.organization_id,
               organization.name AS organization_name
        FROM public.projects
        JOIN public.organization
          ON projects.organization_id = organization.organization_id
        WHERE projects.date >= CURRENT_DATE
        ORDER BY projects.date, projects.project_id
        LIMIT $1;
    `;

    const queryParams = [number_of_projects];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const getProjectDetails = async (id) => {
    const query = `
        SELECT projects.project_id,
               projects.project_title,
               projects.description,
               projects.date,
               projects.location,
               projects.organization_id,
               organization.name AS organization_name
        FROM public.projects
        JOIN public.organization
          ON projects.organization_id = organization.organization_id
        WHERE projects.project_id = $1;
    `;

    const queryParams = [id];
    const result = await db.query(query, queryParams);

    // Return the first row of the result set, or null if no rows are found
    return result.rows.length > 0 ? result.rows[0] : null;
};

const getProjectsByCategoryId = async (categoryId) => {
    const query = `
        SELECT projects.project_id,
               projects.project_title,
               projects.description,
               projects.date,
               projects.location,
               projects.organization_id,
               organization.name AS organization_name
        FROM public.projects
        JOIN public.project_category
          ON projects.project_id = project_category.project_id
        JOIN public.organization
          ON projects.organization_id = organization.organization_id
        WHERE project_category.category_id = $1
        ORDER BY projects.date, projects.project_id;
    `;

    const queryParams = [categoryId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const createProject = async (title, description, location, date, organizationId) => {
    const query = `
        INSERT INTO public.projects (project_title, description, location, date, organization_id)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING project_id;
    `;

    const queryParams = [title, description, location, date, organizationId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create project');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new project with ID:', result.rows[0].project_id);
    }

    return result.rows[0].project_id;
};

const updateProject = async (projectId, title, description, location, date, organizationId) => {
    const query = `
        UPDATE public.projects
        SET project_title = $1, description = $2, location = $3, date = $4, organization_id = $5
        WHERE project_id = $6
        RETURNING project_id;
    `;

    const queryParams = [title, description, location, date, organizationId, projectId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        const err = new Error('Project not found');
        err.status = 404;
        throw err;
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Updated project with ID:', projectId);
    }

    return result.rows[0].project_id;
};

// Export the model functions
export {
    getAllProjects,
    getProjectsByOrganizationId,
    getUpcomingProjects,
    getProjectDetails,
    getProjectsByCategoryId,
    createProject,
    updateProject
};