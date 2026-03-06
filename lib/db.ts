import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'users.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(process.cwd(), 'data'))) {
    fs.mkdirSync(path.join(process.cwd(), 'data'));
}

// Ensure users.json exists
if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify([]));
}

const PROFILES_PATH = path.join(process.cwd(), 'data', 'profiles.json');

// Ensure profiles.json exists
if (!fs.existsSync(PROFILES_PATH)) {
    fs.writeFileSync(PROFILES_PATH, JSON.stringify([]));
}

export const getUsers = () => {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
};

export const saveUser = (user: any) => {
    const users = getUsers();
    users.push(user);
    fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2));
};

export const findUserByEmail = (email: string) => {
    const users = getUsers();
    return users.find((u: any) => u.email === email);
};

export const getProfiles = () => {
    const data = fs.readFileSync(PROFILES_PATH, 'utf-8');
    return JSON.parse(data);
};

export const saveProfile = (profile: any) => {
    const profiles = getProfiles();
    const index = profiles.findIndex((p: any) => p.userId === profile.userId);
    if (index !== -1) {
        profiles[index] = profile;
    } else {
        profiles.push(profile);
    }
    fs.writeFileSync(PROFILES_PATH, JSON.stringify(profiles, null, 2));
};

export const findProfileByUserId = (userId: string) => {
    const profiles = getProfiles();
    return profiles.find((p: any) => p.userId === userId);
};
const JOBS_PATH = path.join(process.cwd(), 'data', 'jobs.json');

// Ensure jobs.json exists
if (!fs.existsSync(JOBS_PATH)) {
    fs.writeFileSync(JOBS_PATH, JSON.stringify([]));
}

const APPLICATIONS_PATH = path.join(process.cwd(), 'data', 'applications.json');

// Ensure applications.json exists
if (!fs.existsSync(APPLICATIONS_PATH)) {
    fs.writeFileSync(APPLICATIONS_PATH, JSON.stringify([]));
}

export const getJobs = () => {
    const data = fs.readFileSync(JOBS_PATH, 'utf-8');
    return JSON.parse(data);
};

export const saveJob = (job: any) => {
    const jobs = getJobs();
    const index = jobs.findIndex((j: any) => j.id === job.id);
    if (index !== -1) {
        jobs[index] = job;
    } else {
        jobs.push(job);
    }
    fs.writeFileSync(JOBS_PATH, JSON.stringify(jobs, null, 2));
};

export const findJobById = (id: string) => {
    const jobs = getJobs();
    return jobs.find((j: any) => j.id === id);
};

export const getApplications = () => {
    const data = fs.readFileSync(APPLICATIONS_PATH, 'utf-8');
    return JSON.parse(data);
};

export const saveApplication = (app: any) => {
    const apps = getApplications();
    apps.push(app);
    fs.writeFileSync(APPLICATIONS_PATH, JSON.stringify(apps, null, 2));
};
