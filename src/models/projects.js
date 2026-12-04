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

// Export the model functions
export { getAllProjects, getProjectsByOrganizationId };