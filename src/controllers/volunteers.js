// Import any needed model functions
import { getProjectDetails } from '../models/projects.js';
import { addVolunteer, removeVolunteer } from '../models/volunteers.js';

// Only two return places are allowed, so the form cannot redirect users to another site
const getReturnPath = (req, projectId) => {
    return req.body.returnTo === 'dashboard' ? '/dashboard' : `/project/${projectId}`;
};

// Define any controller functions
const processVolunteerSignup = async (req, res, next) => {
    const projectId = Number(req.params.projectId);

    // A non-numeric id can never match a project
    if (!Number.isInteger(projectId)) {
        const err = new Error('Project Not Found');
        err.status = 404;
        return next(err);
    }

    const project = await getProjectDetails(projectId);
    if (!project) {
        const err = new Error('Project Not Found');
        err.status = 404;
        return next(err);
    }

    await addVolunteer(req.session.user.user_id, projectId);

    req.flash('success', `You are now volunteering for ${project.project_title}.`);
    res.redirect(getReturnPath(req, projectId));
};

const processVolunteerRemoval = async (req, res, next) => {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId)) {
        const err = new Error('Project Not Found');
        err.status = 404;
        return next(err);
    }

    const project = await getProjectDetails(projectId);
    if (!project) {
        const err = new Error('Project Not Found');
        err.status = 404;
        return next(err);
    }

    await removeVolunteer(req.session.user.user_id, projectId);

    req.flash('success', `You are no longer volunteering for ${project.project_title}.`);
    res.redirect(getReturnPath(req, projectId));
};

// Export any controller functions
export { processVolunteerSignup, processVolunteerRemoval };