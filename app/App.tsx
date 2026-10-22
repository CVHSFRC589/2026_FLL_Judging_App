import React, { useEffect, useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View } from 'react-native';
import { useFonts } from 'expo-font';
import type { Session } from '@supabase/supabase-js';
import Home from './Home/Home';
import Leaderboard, { type LeaderboardTeam } from './Home/Leaderboard';
import MapScreen from './Home/Match/Map';
import Mission from './Home/Match/Mission';
import Pregame from './Home/Match/Pregame';
import Signup from './signup';
import { EMPTY_REPORT, MatchReport } from '../lib/matchReport';
import { signInWithUsername, signOut } from '../lib/usernameAuth';
import { supabase, supabaseConfigurationError } from '../lib/supabase';

export default function App() {
	const [showSignup, setShowSignup] = useState(false);
	const [showLeaderboard, setShowLeaderboard] = useState(false);
	const [showPregame, setShowPregame] = useState(false);
	const [showMap, setShowMap] = useState(false);
	const [showInnovation, setShowInnovation] = useState(false);
	const [teams, setTeams] = useState<LeaderboardTeam[]>([]);
	const [matchTeam, setMatchTeam] = useState<number | null>(null);
	const [selectedMission, setSelectedMission] = useState<string | null>(null);
	const [report, setReport] = useState<MatchReport>(EMPTY_REPORT);
	const [session, setSession] = useState<Session | null>(null);
	const [authLoading, setAuthLoading] = useState(true);
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [authError, setAuthError] = useState<string | null>(null);
	const [loggingIn, setLoggingIn] = useState(false);
	const [fontLoaded] = useFonts({
		Koulen: require('../assets/Koulen-Regular.ttf'),
		InterBold: require('../assets/Inter_18pt-Bold.ttf'),
		InterExtraBold: require('../assets/Inter_18pt-ExtraBold.ttf'),
	});

	useEffect(() => {
		const client = supabase;
		if (!client) {
			setAuthLoading(false);
			return;
		}

		let active = true;

		client.auth
			.getSession()
			.then(({ data }) => {
				if (!active) return;
				setSession(data.session);
				setAuthLoading(false);
			})
			.catch(() => {
				if (active) setAuthLoading(false);
			});

		const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
			setSession(nextSession);
		});

		return () => {
			active = false;
			listener.subscription.unsubscribe();
		};
	}, []);

	useEffect(() => {
		if (session) setShowSignup(false);
	}, [session]);

	const handleLogin = async () => {
		if (loggingIn) return;
		setAuthError(null);
		if (!username.trim() || !password) {
			setAuthError('Enter your username and password.');
			return;
		}
		setLoggingIn(true);
		try {
			const result = await signInWithUsername(username, password);
			setSession(result.session);
			setPassword('');
		} catch (error) {
			setAuthError(error instanceof Error ? error.message : 'Unable to log in. Please try again.');
		} finally {
			setLoggingIn(false);
		}
	};

	const handleSignOut = () => {
		signOut().catch(() => undefined);
	};

	if (!fontLoaded) {
		return <View style={styles.container}><Text>Loading...</Text></View>;
	}

	if (authLoading) {
		return <View style={styles.container}><Text>Restoring session...</Text></View>;
	}

	if (showSignup) {
		return <Signup onBackToLogin={() => setShowSignup(false)} />;
	}

	if (selectedMission) {
		return (
			<Mission
				missionId={selectedMission}
				report={report}
				onChange={setReport}
				onBack={() => setSelectedMission(null)}
			/>
		);
	}

	if (showMap) {
		return (
			<MapScreen
				onBack={() => {
					setShowMap(false);
					setShowPregame(true);
				}}
				onSelectMission={setSelectedMission}
				report={report}
				teamNumber={matchTeam}
				onSubmitted={() => {
					setReport(EMPTY_REPORT);
					setMatchTeam(null);
					setShowMap(false);
					setShowPregame(true);
				}}
			/>
		);
	}

	if (showPregame) {
		return (
			<Pregame
				initialTeam={matchTeam}
				onBack={() => setShowPregame(false)}
				onContinue={(team: number) => {
					if (team !== matchTeam) setReport(EMPTY_REPORT);
					setMatchTeam(team);
					setShowPregame(false);
					setShowMap(true);
				}}
			/>
		);
	}

	if (showLeaderboard) {
		return (
			<Leaderboard
				onBack={() => setShowLeaderboard(false)}
				teams={teams}
				onAddTeam={(team) => {
					setTeams((currentTeams) => {
						const existingTeam = currentTeams.findIndex(
							(currentTeam) => currentTeam.teamNumber === team.teamNumber,
						);
						if (existingTeam === -1) return [...currentTeams, team];

						return currentTeams.map((currentTeam, index) =>
							index === existingTeam ? team : currentTeam,
						);
					});
				}}
			/>
		);
	}

	if (showInnovation) {
		return (
			<View style={styles.placeholderContainer}>
				<Pressable accessibilityRole="button" onPress={() => setShowInnovation(false)}>
					<Text style={styles.placeholderBack}>{"< Back"}</Text>
				</Pressable>
				<Text style={styles.placeholderTitle}>Innovation Judging</Text>
				<Text>This screen is not available yet.</Text>
			</View>
		);
	}

	if (session) {
		return (
			<Home
				onBack={handleSignOut}
				onOpenLeaderboard={() => setShowLeaderboard(true)}
				onOpenInnovation={() => setShowInnovation(true)}
				onOpenMatch={() => setShowPregame(true)}
				teams={teams}
			/>
		);
	}

	return (
		<TouchableWithoutFeedback onPress={Keyboard.dismiss}>
			<KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboard}>
				<ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
					<View style={styles.container}>
						<Image source={require('../assets/logo.png')} style={styles.logo} />
						<Text style={styles.title}>Login</Text>
						<Text style={styles.subtitle}>Welcome to the FLL Scouting App!</Text>
						<Text style={styles.label}>Username</Text>
						<TextInput
							style={styles.input}
							placeholder="Enter Username"
							placeholderTextColor="#BDBDBD"
							value={username}
							onChangeText={setUsername}
							autoCapitalize="none"
							autoCorrect={false}
							autoComplete="username"
							maxLength={32}
							editable={!loggingIn}
						/>
						<Text style={styles.label}>Password</Text>
						<TextInput
							style={styles.input}
							placeholder="Enter Password"
							placeholderTextColor="#BDBDBD"
							value={password}
							onChangeText={setPassword}
							secureTextEntry
							autoCapitalize="none"
							autoComplete="current-password"
							editable={!loggingIn}
							returnKeyType="go"
							onSubmitEditing={handleLogin}
						/>
						{(authError || supabaseConfigurationError) && (
							<Text accessibilityRole="alert" style={styles.errorText}>{authError || supabaseConfigurationError}</Text>
						)}
						<Pressable
							accessibilityRole="button"
							style={[styles.button, styles.primaryButton, (!username.trim() || !password || loggingIn) && styles.buttonDisabled]}
							onPress={handleLogin}
							disabled={!username.trim() || !password || loggingIn}
						>
							<Text style={styles.buttonText}>{loggingIn ? 'Logging In...' : 'Login'}</Text>
						</Pressable>
						<Pressable accessibilityRole="button" style={[styles.button, styles.primaryButton]} onPress={() => setShowSignup(true)} disabled={loggingIn}>
							<Text style={styles.buttonText}>Sign Up</Text>
						</Pressable>
						<Pressable accessibilityRole="button" style={[styles.button, styles.temporaryButton]} onPress={() => setShowPregame(true)} disabled={loggingIn}>
							<Text style={styles.buttonText}>Pregame (Temporary, No Login)</Text>
						</Pressable>
					</View>
				</ScrollView>
			</KeyboardAvoidingView>
		</TouchableWithoutFeedback>
	);
}

const styles = StyleSheet.create({
	keyboard: { flex: 1, backgroundColor: 'transparent' },
	container: { flex: 1, justifyContent: 'center', padding: 25 },
	content: { flexGrow: 1, justifyContent: 'center' },
	placeholderContainer: { flex: 1, justifyContent: 'center', padding: 25, backgroundColor: '#F5F9FA' },
	placeholderBack: { color: '#0071BC', fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
	placeholderTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
	logo: { width: 100, height: 100, marginBottom: -15 },
	title: { fontFamily: 'Koulen', fontSize: 45, alignSelf: 'flex-start', marginBottom: -10 },
	subtitle: { fontFamily: 'InterBold', fontSize: 15, color: 'rgba(127, 127, 127, 255)', marginBottom: 10 },
	label: { fontFamily: 'InterBold', fontSize: 16, textAlign: 'left', color: '#0071BC', marginTop: 10 },
	input: { height: 45, width: '100%', borderWidth: 2, borderColor: '#BDBDBD', borderRadius: 10, paddingHorizontal: 10, backgroundColor: '#fff' },
	errorText: { textAlign: 'center', padding: 15, fontSize: 16, color: '#ff0000' },
	button: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: '10%', borderRadius: 10, borderWidth: 10, marginTop: 10 },
	primaryButton: { backgroundColor: '#0075bc', borderColor: '#0075bc' },
	temporaryButton: { backgroundColor: '#606770', borderColor: '#606770' },
	buttonDisabled: { backgroundColor: '#00BCF0', borderColor: '#00BCF0' },
	buttonText: { fontSize: 16, color: 'white', fontFamily: 'InterBold', fontWeight: 'bold', marginRight: 5 },
});