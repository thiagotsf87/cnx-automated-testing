export function assertEnvVars(vars: string[], context?: string): void {
  const missing = vars.filter(name => {
    const value = process.env[name];
    return !value || value.trim() === '';
  });

  if (missing.length > 0) {
    const scope = context ? ` (${context})` : '';
    throw new Error(`Missing required environment variables${scope}: ${missing.join(', ')}`);
  }
}
