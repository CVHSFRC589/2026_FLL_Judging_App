import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View, Image } from 'react-native';
import { getSupabaseClient } from '../../../lib/supabase';
import * as ScreenOrientation from 'expo-screen-orientation';

interface PregameProps {
	onBack: () => void;
	onContinue: (teamNumber: number) => void;
	initialTeam?: number | null;
}

interface TeamRow {
	team_name: string | null;
	team_number: number;
}

export default function Pregame({ onBack, onContinue, initialTeam = null }: PregameProps) {
	const [teams, setTeams] = useState<TeamRow[]>([]);
	const [teamNumber, setTeamNumber] = useState<number | null>(initialTeam);
	const [search, setSearch] = useState(initialTeam === null ? '' : String(initialTeam));
	const [dropdownVisible, setDropdownVisible] = useState(initialTeam === null);
	const [loadingTeams, setLoadingTeams] = useState(true);
	const [teamError, setTeamError] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
		return () => {
			ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
		};
	}, []);

	useEffect(() => {
		const controller = new AbortController();

		const loadTeams = async () => {
			setLoadingTeams(true);
			setTeamError(null);
			try {
				const { data, error: queryError } = await getSupabaseClient()
					.from('teams')
					.select('team_name, team_number')
					.order('team_name')
					.abortSignal(controller.signal);

				if (queryError) throw queryError;
				if (!controller.signal.aborted) {
					setTeams(data ?? []);
				}
			} catch (queryError: unknown) {
				if (controller.signal.aborted) return;

				console.error('Failed to load teams from Supabase:', queryError);
				setTeams([]);
				setTeamError(queryError instanceof Error ? queryError.message : 'Unable to load teams.');
			} finally {
				if (!controller.signal.aborted) setLoadingTeams(false);
			}
		};

		void loadTeams();
		return () => controller.abort();
	}, []);

	const filteredTeams = useMemo(() => {
		const query = search.trim();
		return query
			? teams.filter((team) =>
				String(team.team_number).includes(query) ||
				(team.team_name ?? '').toLowerCase().includes(query.toLowerCase())
			)
			: teams;
	}, [search, teams]);

	const handleSubmit = async () => {
		if (teamNumber === null) {
			setError('Select a team number.');
			return;
		}

		setSaving(true);
		setError(null);
		try {
			await AsyncStorage.setItem('teamNumber', JSON.stringify(teamNumber));
			onContinue(teamNumber);
		} catch (saveError) {
			setError(saveError instanceof Error ? saveError.message : 'Unable to save the team number.');
		} finally {
			setSaving(false);
		}
	};

	const dismissSearch = () => {
		Keyboard.dismiss();
		setDropdownVisible(false);
	};

	return (
		<KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
			<ScrollView
				style={styles.flex}
				contentContainerStyle={styles.container}
				keyboardShouldPersistTaps="handled"
				keyboardDismissMode="on-drag"
				nestedScrollEnabled
			>
			<View style={styles.container}>
				<View style={styles.header}>
					<Text style={styles.title}>Pregame</Text>
					<Text style={styles.subtitle}>Enter the team to begin.</Text>
				</View>
				<Text style={styles.label}>Team</Text>
				<TextInput
					accessibilityLabel="Search teams"
					style={styles.input}
					placeholder={loadingTeams ? 'Loading teams...' : 'Search teams'}
					placeholderTextColor="#9AA3AD"
					value={search}
					onChangeText={(value) => {
						setSearch(value);
						setTeamNumber(null);
						setError(null);
						setDropdownVisible(true);
					}}
					maxLength={10}
					editable={!saving}
					onFocus={() => setDropdownVisible(true)}
				/>
				{loadingTeams && <ActivityIndicator style={styles.loading} color="#0071BC" />}
				{teamError && <Text accessibilityRole="alert" style={styles.error}>{teamError}</Text>}
				{dropdownVisible && (
					<>
						{!loadingTeams && !teamError && filteredTeams.length === 0 && <Text style={styles.notice}>No teams match that search.</Text>}
						<ScrollView style={styles.dropdown} nestedScrollEnabled keyboardShouldPersistTaps="handled">
							{filteredTeams.map((team) => (
								<Pressable
									key={team.team_number}
									accessibilityRole="button"
									accessibilityLabel={team.team_name ? `${team.team_name}, team ${team.team_number}` : `Team ${team.team_number}`}
									accessibilityState={{ selected: team.team_number === teamNumber }}
									style={[styles.option, team.team_number === teamNumber && styles.selectedOption]}
									onPress={() => {
										setTeamNumber(team.team_number);
										setSearch(String(team.team_number));
										setError(null);
										setDropdownVisible(false);
									}}
									disabled={saving}
								>
									{team.team_name ? <Text style={styles.optionName}>{team.team_name}</Text> : null}
									<Text style={styles.optionText}>Team {team.team_number}</Text>
								</Pressable>
							))}
						</ScrollView>
					</>
				)}
				{error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
				<Pressable
					accessibilityRole="button"
					style={[styles.button, (teamNumber === null || saving) && styles.buttonDisabled]}
					onPress={handleSubmit}
					disabled={teamNumber === null || saving}
				>
					<Text style={styles.buttonText}>{saving ? 'Saving...' : 'Continue'}</Text>
				</Pressable>
			</View>
		</ScrollView>
		<Pressable
			accessibilityRole="button"
			accessibilityLabel="Go back"
			hitSlop={12}
			style={styles.backButton}
			onPress={onBack}
			disabled={saving}
		>
			<Image source={require('../../../assets/back_arrow.png')} style={styles.backImage} resizeMode="contain" />
		</Pressable>
	</KeyboardAvoidingView>
	);
}

const styles = StyleSheet.create({
	flex: {
		flex: 1,
		backgroundColor: '#F5F9FA',
	},
	container: {
		flexGrow: 1,
		padding: 40,
		paddingTop: 20,
		paddingBottom: 160,
	},
	backButton: {
		position: 'absolute',
		top: 30,
		left: 30,
	},
	backImage: {
		width: 32,
		height: 32,
	},
	header: {
		marginBottom: 10,
	},
	dropdown: {
		maxHeight: 210,
		marginTop: 8,
		borderWidth: 1,
		borderColor: '#ccc',
		borderRadius: 8,
		backgroundColor: '#fff',
	},
	buttonRow: {
		flexDirection: 'row',
		gap: 10,
	},
	button: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: 10,
		backgroundColor: '#0071BC',
		borderWidth: 10,
		borderColor: '#0071BC',
		marginTop: 10,
	},
	title: {
		fontFamily: 'Koulen',
		fontSize: 40,
		color: '#000',
	},
	subtitle: {
		fontFamily: 'InterBold',
		fontSize: 15,
		color: 'rgba(127, 127, 127, 255)',
		marginBottom: 10,
	},
	label: {
		fontFamily: 'InterBold',
		fontSize: 16,
		textAlign: 'left',
		color: '#0071BC',
		marginTop: 10,
		marginBottom: 4,
	},
	input: {
		height: 45,
		width: '100%',
		borderWidth: 2,
		borderColor: '#BDBDBD',
		borderRadius: 10,
		paddingHorizontal: 10,
		backgroundColor: '#fff',
		fontSize: 14,
		color: '#000',
	},
	loading: {
		marginVertical: 16,
	},
	option: {
		padding: 10,
		borderBottomWidth: 1,
		borderBottomColor: '#eee',
	},
	selectedOption: {
		backgroundColor: '#EAF3FF',
	},
	optionName: {
		fontFamily: 'InterBold',
		fontSize: 14,
		color: '#000',
		marginBottom: 2,
	},
	optionText: {
		fontSize: 14,
		color: '#000',
	},
	notice: {
		textAlign: 'center',
		padding: 15,
		fontSize: 16,
		color: '#BDBDBD',
	},
	buttonDisabled: {
		backgroundColor: '#00BCF0',
		borderColor: '#00BCF0',
	},
	buttonText: {
		fontFamily: 'InterBold',
		fontSize: 16,
		color: '#fff',
		fontWeight: 'bold',
		marginRight: 5,
	},
	secondaryButton: {
		backgroundColor: '#606770',
		borderColor: '#606770',
	},
	disabled: {
		opacity: 0.5,
	},
	error: {
		textAlign: 'center',
		padding: 15,
		fontSize: 16,
		color: '#ff0000',
	},
});