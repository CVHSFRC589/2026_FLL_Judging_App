import { getSupabaseClient } from './supabase';

const USERNAME_PATTERN = /^[a-z0-9._-]{3,32}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SignUpInput {
	name: string;
	username: string;
	email: string;
	password: string;
}

export function normalizeUsername(username: string): string {
	return username.trim().toLowerCase();
}

function friendlyError(message: string): string {
	const text = message.toLowerCase();
	if (text.includes('invalid login credentials')) return 'Incorrect username or password.';
	if (text.includes('already registered') || text.includes('already been registered') || text.includes('user_already_exists')) {
		return 'An account with that email already exists.';
	}
	if (text.includes('database error saving new user')) {
		return 'Supabase could not create the account profile. Apply supabase/migrations/20261022233000_fix_auth_profile_trigger.sql in the Supabase SQL Editor, then try again.';
	}
	return message;
}

async function findEmailForUsername(username: string): Promise<string | null> {
	const { data, error } = await getSupabaseClient().rpc('email_for_username', {
		p_username: normalizeUsername(username),
	});
	if (error) throw new Error(error.message);
	return data ?? null;
}

export async function signInWithUsername(username: string, password: string) {
	const email = await findEmailForUsername(username);
	if (!email) throw new Error('Incorrect username or password.');

	const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
	if (error) throw new Error(friendlyError(error.message));
	return data;
}

export async function signUpWithUsername({ name, username, email, password }: SignUpInput) {
	const normalized = normalizeUsername(username);
	const cleanEmail = email.trim().toLowerCase();

	if (!USERNAME_PATTERN.test(normalized)) {
		throw new Error('Usernames must be 3 to 32 characters and use only letters, numbers, dots, dashes, or underscores.');
	}
	if (!EMAIL_PATTERN.test(cleanEmail)) {
		throw new Error('Enter a valid email address.');
	}
	if (await findEmailForUsername(normalized)) {
		throw new Error('That username is already taken.');
	}

	const { data, error } = await getSupabaseClient().auth.signUp({
		email: cleanEmail,
		password,
		options: {
			data: {
				name: name.trim(),
				username: normalized,
			},
		},
	});
	if (error) throw new Error(friendlyError(error.message));
	if (!data.session) {
		throw new Error('Account created, but Supabase still wants email confirmation. Turn off "Confirm email" under Authentication, Sign In / Providers, Email, then try again.');
	}
	return data;
}

export async function signOut() {
	const { error } = await getSupabaseClient().auth.signOut();
	if (error) throw new Error(error.message);
}