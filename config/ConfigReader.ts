import fs from 'fs';
import path from 'path';

// Lightweight zero-dependency .env loader for local development.
// Existing environment variables (e.g. CI / Docker / GitHub Secrets) always take precedence.
function loadDotEnv(): void {
    const envPath = path.resolve(process.cwd(), '.env');
    if (!fs.existsSync(envPath)) {
        return;
    }

    const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) {
            continue;
        }
        const separatorIndex = line.indexOf('=');
        if (separatorIndex === -1) {
            continue;
        }
        const key = line.slice(0, separatorIndex).trim();
        const value = line.slice(separatorIndex + 1).trim().replace(/^['"]|['"]$/g, '');
        if (key && process.env[key] === undefined) {
            process.env[key] = value;
        }
    }
}

loadDotEnv();

function getRequiredEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(
            `Missing required environment variable "${name}". Copy .env.example to .env locally or configure it in GitHub Actions Secrets.`
        );
    }
    return value;
}

export const config = {
    baseUrl: process.env.BASE_URL || 'https://demowebshop.tricentis.com',
    get validEmail(): string {
        return getRequiredEnv('VALID_EMAIL');
    },
    get validPassword(): string {
        return getRequiredEnv('VALID_PASSWORD');
    },
};
