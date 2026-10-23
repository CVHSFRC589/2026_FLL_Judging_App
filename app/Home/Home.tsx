import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ScreenOrientation from 'expo-screen-orientation';
import { getSupabaseClient } from '../../lib/supabase';

const BLUE = '#0071BC';
const GOLD = '#F2D36B';
const SILVER = '#D9D9D9';
const BRONZE = '#B5763F';

const podium = [
	{ place: 2, color: SILVER, ring: '#9A9A9A', height: 160 },
	{ place: 1, color: GOLD, ring: '#D9A93E', height: 240 },
	{ place: 3, color: BRONZE, ring: '#8A4F26', height: 120 },
];

interface PodiumEntry {
	teamNumber: number;
	name: string | null;
}

type PublicLeaderboardRow = {
	team_number: number | string | null;
	team_name: string | null;
	leaderboard_rank: number | string | null;
};

const displayName = (entry: PodiumEntry | undefined, loading: boolean): string => {
	if (loading) return '...';
	if (!entry) return '???';
	return entry.name ?? `Team ${entry.teamNumber}`;
};

export type HomeProps = {
	onBack: () => void;
	onOpenLeaderboard: () => void;
	onOpenInnovation: () => void;
	onOpenMatch: () => void;
};

export default function Home({
	onBack,
	onOpenLeaderboard,
	onOpenInnovation,
	onOpenMatch,
}: HomeProps) {
	const [entries, setEntries] = useState<PodiumEntry[]>([]);
	const [leaderboardLoading, setLeaderboardLoading] = useState(true);
	const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
	const [deletingAccount, setDeletingAccount] = useState(false);

	const deleteAccount = async () => {
		if (deletingAccount) return;

		setDeletingAccount(true);

		try {
			const supabase = getSupabaseClient();

			const {
			data: { user },
			error: userError,
			} = await supabase.auth.getUser();

			if (userError) throw userError;

			if (!user) {
			throw new Error('You must be signed in to delete your profile.');
			}

			const { data, error } = await supabase.functions.invoke('delete-account');

			if (error) throw error;

			if (!data?.success) {
			throw new Error(data?.error ?? 'Account deletion failed.');
			}

			const { error: signOutError } = await supabase.auth.signOut();

			if (signOutError) throw signOutError;

			Alert.alert(
			'Profile Deleted',
			'Your profile has been deleted successfully.',
			);
		} catch (error: unknown) {
			console.error('Failed to delete profile:', error);

			Alert.alert(
			'Deletion Failed',
			error instanceof Error
				? error.message
				: 'Unable to delete your profile. Please try again.',
			);
		} finally {
			setDeletingAccount(false);
		}
		};

	useEffect(() => {
		ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
	}, []);

	useEffect(() => {
		const controller = new AbortController();

		const loadLeaderboard = async () => {
			setLeaderboardLoading(true);
			setLeaderboardError(null);
			try {
				const { data, error } = await getSupabaseClient()
					.from('public_leaderboard')
					.select('team_number, team_name, leaderboard_rank')
					.not('leaderboard_rank', 'is', null)
					.order('leaderboard_rank', { ascending: true })
					.limit(3)
					.abortSignal(controller.signal);

				if (error) throw error;
				if (controller.signal.aborted) return;

				const rows = (data ?? []) as unknown as PublicLeaderboardRow[];
				setEntries(
					rows.flatMap((row) => {
						const teamNumber = Number(row.team_number);
						if (row.team_number === null || !Number.isFinite(teamNumber)) return [];
						return [{ teamNumber, name: row.team_name?.trim() || null }];
					}),
				);
			} catch (loadError: unknown) {
				if (controller.signal.aborted) return;

				console.error('Failed to load the leaderboard from Supabase:', loadError);
				setEntries([]);
				setLeaderboardError('Unable to load the leaderboard.');
			} finally {
				if (!controller.signal.aborted) setLeaderboardLoading(false);
			}
		};

		void loadLeaderboard();
		return () => controller.abort();
	}, []);

	const confirmDeleteAccount = () => {
		Alert.alert(
			'Delete Account',
			'This will permanently delete your profile and cannot be undone. Continue?',
			[
			{
				text: 'Cancel',
				style: 'cancel',
			},
			{
				text: 'Delete',
				style: 'destructive',
				onPress: () => {
				void deleteAccount();
				},
			},
			],
		);
		};

	return (
		<View style={styles.container}>
			<View style={styles.headerRow}>
				<Pressable
					accessibilityRole="button"
					accessibilityLabel="Go back"
					hitSlop={12}
					onPress={onBack}
				>
					<Image source={require('../../assets/back_arrow.png')} style={styles.backIcon} resizeMode="contain" />
				</Pressable>
				<View style={styles.titleRow}>
					<Text style={styles.title}>HOME</Text>
					<Ionicons name="home" size={34} color="#000" style={styles.titleIcon} />
				</View>
			</View>

			<View style={styles.line} />

			<Pressable
				accessibilityRole="button"
				style={({ pressed }) => [styles.button, pressed && styles.pressed]}
				onPress={onOpenInnovation}
			>
				<View style={styles.iconSlot}>
					<Image source={require('../../assets/Idea Sharing.png')} style={styles.buttonIcon} resizeMode="contain" />
				</View>
				<Text style={styles.buttonText}>INNOVATION JUDGING</Text>
			</Pressable>

			<Pressable
				accessibilityRole="button"
				style={({ pressed }) => [styles.button, pressed && styles.pressed]}
				onPress={onOpenMatch}
			>
				<View style={styles.iconSlot}>
					<Image source={require('../../assets/Bot.png')} style={styles.buttonIcon} resizeMode="contain" />
				</View>
				<Text style={styles.buttonText}>MATCH SCORING</Text>
			</Pressable>

			<Pressable accessibilityRole="button" style={styles.leaderboardHeader} onPress={onOpenLeaderboard}>
				<Text style={styles.leaderboardTitle}>Leaderboard</Text>
				<Ionicons name="chevron-forward" size={26} color="#555" />
			</Pressable>

			<View style={styles.podiumCard}>
				{podium.map((p) => (
					<View key={p.place} style={styles.podiumColumn}>
						<View style={[styles.bar, { height: p.height, backgroundColor: p.color }]}>
							<View style={[styles.rankCircle, { borderColor: p.ring }]}>
								<Text style={[styles.rankText, { color: p.ring }]}>{p.place}</Text>
							</View>
							<Text
								numberOfLines={2}
								adjustsFontSizeToFit
								minimumFontScale={0.6}
								style={[
									styles.teamName,
									p.place === 3 ? styles.teamNameLight : { color: '#fff', textShadowColor: p.ring },
								]}
							>
								{displayName(entries[p.place - 1], leaderboardLoading)}
							</Text>
						</View>
					</View>
				))}
			</View>

			{leaderboardError ? (
				<Text accessibilityRole="alert" style={styles.errorText}>{leaderboardError}</Text>
			) : null}
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Delete account"
				disabled={deletingAccount}
				style={({ pressed }) => [
					styles.deleteAccountButton,
					pressed && styles.pressed,
					deletingAccount && styles.deleteAccountDisabled,
				]}
				onPress={confirmDeleteAccount}
				>
				<Text style={styles.deleteAccountText}>
					{deletingAccount ? 'DELETING PROFILE...' : 'Delete Account'}
				</Text>
				</Pressable>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#F5F9FA',
		padding: 25,
		paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 28 : 70,
	},
	headerRow: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	deleteAccountButton: {
		marginTop: 'auto',
		paddingVertical: 14,
		paddingHorizontal: 16,
		borderRadius: 10,
		alignItems: 'center',
		justifyContent: 'center',
		},

		deleteAccountText: {
		color: '#B42318',
		fontFamily: 'InterBold',
		fontSize: 16,
		},

		deleteAccountDisabled: {
		opacity: 0.6,
		},
	backIcon: {
		width: 32,
		height: 32,
	},
	titleRow: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: 2,
	},
	title: {
		fontSize: 40,
		fontFamily: 'Koulen',
		color: '#000',
	},
	titleIcon: {
		marginLeft: 8,
		marginBottom: 4,
	},
	line: {
		width: '100%',
		height: 2,
		backgroundColor: '#000',
		marginBottom: 20,
		borderRadius: 5,
	},
	button: {
		width: '100%',
		height: 90,
		backgroundColor: BLUE,
		borderRadius: 10,
		flexDirection: 'row',
		alignItems: 'center',
		paddingHorizontal: 15,
		marginBottom: 15,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 3 },
		shadowOpacity: 0.25,
		shadowRadius: 4,
		elevation: 5,
	},
	pressed: {
		opacity: 0.85,
	},
	iconSlot: {
		width: 70,
		alignItems: 'center',
		justifyContent: 'center',
	},
	buttonIcon: {
		width: 56,
		height: 56,
	},
	buttonText: {
		flex: 1,
		textAlign: 'center',
		fontFamily: 'InterBold',
		color: '#fff',
		fontSize: 20,
	},
	leaderboardHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginTop: 10,
		marginBottom: 10,
		paddingHorizontal: 5,
	},
	leaderboardTitle: {
		fontSize: 28,
		fontWeight: '700',
		color: BLUE,
	},
	podiumCard: {
		flexDirection: 'row',
		alignItems: 'flex-end',
		justifyContent: 'space-evenly',
		backgroundColor: BLUE,
		borderRadius: 14,
		paddingTop: 20,
		overflow: 'hidden',
	},
	podiumColumn: {
		width: '28%',
		alignItems: 'center',
	},
	bar: {
		width: '100%',
		borderTopLeftRadius: 8,
		borderTopRightRadius: 8,
		alignItems: 'center',
		paddingTop: 14,
		paddingHorizontal: 4,
	},
	rankCircle: {
		width: 50,
		height: 50,
		borderRadius: 25,
		borderWidth: 3,
		backgroundColor: '#fff',
		alignItems: 'center',
		justifyContent: 'center',
		marginBottom: 8,
	},
	rankText: {
		fontSize: 22,
		fontWeight: '700',
	},
	teamName: {
		fontSize: 24,
		fontFamily: 'Koulen',
		textAlign: 'center',
		textShadowOffset: { width: 0, height: 0 },
		textShadowRadius: 3,
	},
	teamNameLight: {
		color: '#fff',
	},
	errorText: {
		marginTop: 12,
		textAlign: 'center',
		fontFamily: 'InterBold',
		fontSize: 14,
		color: '#ff0000',
	},
	teamSummary: {
		marginTop: 16,
		paddingVertical: 8,
		paddingHorizontal: 12,
		backgroundColor: '#EAF3FF',
		borderRadius: 8,
	},
	summaryText: {
		color: '#1C4E80',
		fontFamily: 'InterBold',
		fontSize: 14,
	},
});