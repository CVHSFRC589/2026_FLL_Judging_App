import React, { useEffect, useState } from 'react';
import { Image, Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { type LeaderboardTeam } from './Leaderboard';
import { getSupabaseClient } from '../../lib/supabase';
import * as ScreenOrientation from 'expo-screen-orientation';

const BLUE = '#0071BC';
const GOLD = '#F2D36B';
const SILVER = '#D9D9D9';
const BRONZE = '#B5763F';

const podium = [
	{ place: 2, color: SILVER, ring: '#9A9A9A', height: 160 },
	{ place: 1, color: GOLD, ring: '#D9A93E', height: 240 },
	{ place: 3, color: BRONZE, ring: '#8A4F26', height: 120 },
];

const NAME_KEYS = ['team_name', 'name'];
const NUMBER_KEYS = ['team_number', 'number'];
const SCORE_KEYS = ['score', 'best_score', 'total_score', 'max_score', 'total', 'points'];
const RANK_KEYS = ['rank', 'place', 'position'];

interface LeaderboardEntry {
	name: string | null;
	teamNumber: number | null;
	score: number | null;
	rank: number | null;
}

const pickString = (row: Record<string, unknown>, keys: string[]): string | null => {
	for (const key of keys) {
		const value = row[key];
		if (typeof value === 'string' && value.trim() !== '') return value.trim();
	}
	return null;
};

const pickNumber = (row: Record<string, unknown>, keys: string[]): number | null => {
	for (const key of keys) {
		const value = row[key];
		if (typeof value === 'number' && Number.isFinite(value)) return value;
		if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
	}
	return null;
};

const toTopThree = (rows: Record<string, unknown>[]): LeaderboardEntry[] => {
	const entries = rows.map((row) => ({
		name: pickString(row, NAME_KEYS),
		teamNumber: pickNumber(row, NUMBER_KEYS),
		score: pickNumber(row, SCORE_KEYS),
		rank: pickNumber(row, RANK_KEYS),
	}));

	entries.sort((a, b) => {
		if (a.rank !== null && b.rank !== null) return a.rank - b.rank;
		if (a.score !== null && b.score !== null) return b.score - a.score;
		return 0;
	});

	return entries.slice(0, 3);
};

const displayName = (entry: LeaderboardEntry | undefined, loading: boolean): string => {
	if (loading) return '...';
	if (!entry) return '???';
	if (entry.name) return entry.name;
	if (entry.teamNumber !== null) return `Team ${entry.teamNumber}`;
	return '???';
};

export type HomeProps = {
	onBack: () => void;
	onOpenLeaderboard: () => void;
	onOpenInnovation: () => void;
	onOpenMatch: () => void;
	teams?: LeaderboardTeam[];
};

export default function Home({
	onBack,
	onOpenLeaderboard,
	onOpenInnovation,
	onOpenMatch,
	teams = [],
}: HomeProps) {
	const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
	const [leaderboardLoading, setLeaderboardLoading] = useState(true);
	const [leaderboardError, setLeaderboardError] = useState<string | null>(null);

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
					.select('*')
					.abortSignal(controller.signal);

				if (error) throw error;
				if (!controller.signal.aborted) {
					setEntries(toTopThree((data ?? []) as unknown as Record<string, unknown>[]));
				}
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

			{teams.length > 0 ? (
				<View style={styles.teamSummary}>
					<Text style={styles.summaryText}>Teams tracked: {teams.length}</Text>
				</View>
			) : null}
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