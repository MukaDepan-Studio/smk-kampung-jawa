/**
 * First-boot owner seeding.
 *
 * Runs on the first request of an isolate: if `admin_users` is empty, the owner
 * account is created from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD. An existing
 * owner is never touched, and a missing secret only logs a warning so public
 * routes keep working on a half-configured preview.
 */
import { hashPassword, randomId } from './crypto';
import { countFrom } from './db';

let checked = false;

export async function ensureOwner(env: Env): Promise<void> {
  if (checked) return;
  checked = true;

  try {
    const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM admin_users').first<{ n: number }>();
    if (countFrom(row) > 0) return;

    const email = env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    const password = env.SEED_ADMIN_PASSWORD;
    if (!email || !password) {
      console.warn('ensureOwner: admin_users is empty and SEED_ADMIN_* is not configured');
      return;
    }
    if (password.length < 10) {
      console.warn('ensureOwner: SEED_ADMIN_PASSWORD must be at least 10 characters; skipped');
      return;
    }

    const { hash, salt } = await hashPassword(password);
    const id = randomId('usr', 12);
    await env.DB.prepare(
      `INSERT OR IGNORE INTO admin_users (id, email, name, role, password_hash, salt, active, created_by)
       VALUES (?1, ?2, ?3, 'owner', ?4, ?5, 1, NULL)`,
    )
      .bind(id, email, 'Pentadbir', hash, salt)
      .run();

    console.log('ensureOwner: seeded the owner account');
  } catch (error) {
    // Never take public routes down because seeding failed.
    console.error('ensureOwner failed', error);
  }
}

/** Test helper: forget the per-isolate memo. */
export function resetOwnerCheck(): void {
  checked = false;
}
