import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { getSupabaseClient } from '../../../lib/supabase';
import { MatchReport } from '../../../lib/matchReport';

const MAP_SOURCE = require('../../../assets/2026_fll_map.png');

const REF_W = 1640;
const REF_H = 926;
const MAX_TOKENS = 6;

interface MissionBox {
	key: string;
	id: string;
	label: string;
	x: number;
	y: number;
	w: number;
	h: number;
}

const BOXES: MissionBox[] = [
	{ key: '1', id: '1', label: '1', x: 672, y: 788, w: 130, h: 130 },
	{ key: '2', id: '2', label: '2', x: 463, y: 432, w: 130, h: 130 },
	{ key: '3', id: '3', label: '3', x: 12, y: 332, w: 130, h: 130 },
	{ key: '4', id: '4', label: '4', x: 35, y: 52, w: 130, h: 130 },
	{ key: '5', id: '5', label: '5', x: 210, y: 10, w: 130, h: 130 },
	{ key: '6', id: '6', label: '6', x: 1168, y: 15, w: 130, h: 130 },
	{ key: '7', id: '7', label: '7', x: 1297, y: 15, w: 130, h: 130 },
	{ key: '8', id: '8', label: '8', x: 340, y: 10, w: 130, h: 130 },
	{ key: '9', id: '9', label: '9', x: 470, y: 10, w: 130, h: 130 },
	{ key: '10a', id: '10', label: '10', x: 598, y: 52, w: 130, h: 130 },
	{ key: '10b', id: '10', label: '10', x: 830, y: 240, w: 130, h: 130 },
	{ key: '11', id: '11', label: '11', x: 1086, y: 390, w: 130, h: 130 },
	{ key: '12', id: '12', label: '12', x: 1507, y: 262, w: 130, h: 130 },
	{ key: '13-15a', id: '13~15', label: '13~15', x: 1472, y: 40, w: 130, h: 130 },
	{ key: '13-15b', id: '13~15', label: '13~15', x: 730, y: 368, w: 130, h: 130 },
	{ key: '13-15c', id: '13~15', label: '13~15', x: 983, y: 788, w: 130, h: 130 },
];

const BLUE = '#0071BC';

const errorMessage = (e: unknown): string => {
	if (e && typeof e === 'object' && 'message' in e && typeof (e as { message: unknown }).message === 'string') {
		return (e as { message: string }).message;
	}
	return 'Unable to submit the report. Please try again.';
};

interface StepperProps {
	label: string;
	value: number;
	min: number;
	max: number;
	disabled?: boolean;
	onChange: (next: number) => void;
}

const Stepper: React.FC<StepperProps> = ({ label, value, min, max, disabled, onChange }) => (
	<View style={styles.stepperRow}>
		<Text style={styles.stepperLabel}>{label}</Text>
		<View style={styles.stepperControls}>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={`Decrease ${label}`}
				style={[styles.stepperButton, (disabled || value <= min) && styles.stepperButtonDisabled]}
				disabled={disabled || value <= min}
				onPress={() => onChange(value - 1)}
			>
				<Text style={styles.stepperButtonText}>-</Text>
			</Pressable>
			<Text style={styles.stepperValue}>{value}</Text>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={`Increase ${label}`}
				style={[styles.stepperButton, (disabled || value >= max) && styles.stepperButtonDisabled]}
				disabled={disabled || value >= max}
				onPress={() => onChange(value + 1)}
			>
				<Text style={styles.stepperButtonText}>+</Text>
			</Pressable>
		</View>
	</View>
);

interface MapProps {
	onBack: () => void;
	onSelectMission: (missionId: string) => void;
	report: MatchReport;
	teamNumber: number | null;
	onSubmitted: () => void;
}

const MapScreen: React.FC<MapProps> = ({ onBack, onSelectMission, report, teamNumber, onSubmitted }) => {
	const { width, height } = useWindowDimensions();
	const [stage, setStage] = useState<'closed' | 'confirm' | 'success'>('closed');
	const [tokens, setTokens] = useState(MAX_TOKENS);
	const [submitting, setSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [signedIn, setSignedIn] = useState(false);
	const [username, setUsername] = useState<string | null>(null);
	const [submittedTeam, setSubmittedTeam] = useState<number | null>(null);

	useEffect(() => {
		ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
		return () => {
			ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
		};
	}, []);

	useEffect(() => {
		let cancelled = false;

		const loadScorer = async (userId: string | null) => {
			if (cancelled) return;
			setSignedIn(userId !== null);
			if (!userId) {
				setUsername(null);
				return;
			}
			try {
				const { data: profile } = await getSupabaseClient()
					.from('profiles')
					.select('username')
					.eq('id', userId)
					.maybeSingle();
				if (!cancelled) setUsername(profile?.username ?? null);
			} catch {
				if (!cancelled) setUsername(null);
			}
		};

		let unsubscribe: (() => void) | null = null;

		const start = async () => {
			try {
				const client = getSupabaseClient();
				const { data } = await client.auth.getSession();
				await loadScorer(data.session?.user.id ?? null);
				const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
					void loadScorer(session?.user.id ?? null);
				});
				unsubscribe = () => listener.subscription.unsubscribe();
			} catch {
				if (!cancelled) setSignedIn(false);
			}
		};

		void start();
		return () => {
			cancelled = true;
			if (unsubscribe) unsubscribe();
		};
	}, []);

	const openConfirm = () => {
		setSubmitError(null);
		setStage('confirm');
	};

	const handleSubmit = async () => {
		if (submitting) return;
		if (teamNumber === null) {
			setSubmitError('Select a team before submitting.');
			return;
		}

		setSubmitting(true);
		setSubmitError(null);
		try {
			const client = getSupabaseClient();
			const { data: sessionData } = await client.auth.getSession();
			const user = sessionData.session?.user;
			if (!user) {
				setSubmitError('You must be logged in to submit a report.');
				return;
			}

			const { error } = await client.from('match_reports').insert({
				...report,
				team_number: teamNumber,
				precision_tokens_remaining: tokens,
				scorer_id: user.id,
			});
			if (error) throw error;
			setSubmittedTeam(teamNumber);
			setStage('success');
		} catch (e) {
			setSubmitError(errorMessage(e));
		} finally {
			setSubmitting(false);
		}
	};

	const handleDone = () => {
		setStage('closed');
		setTokens(MAX_TOKENS);
		onSubmitted();
	};

	const aspect = REF_W / REF_H;
	let mapW = width;
	let mapH = width / aspect;
	if (mapH > height) {
		mapH = height;
		mapW = height * aspect;
	}
	const scale = mapW / REF_W;

	return (
		<View style={styles.container}>
			<StatusBar hidden />
			<View style={{ width: mapW, height: mapH }}>
				<Image source={MAP_SOURCE} style={{ width: mapW, height: mapH }} resizeMode="stretch" />

				{BOXES.map((box) => {
					const small = box.label.length > 2;
					return (
						<Pressable
							key={box.key}
							accessibilityRole="button"
							accessibilityLabel={`Mission ${box.label}`}
							onPress={() => onSelectMission(box.id)}
							style={({ pressed }) => [
								styles.box,
								{
									left: (box.x / REF_W) * mapW,
									top: (box.y / REF_H) * mapH,
									width: (box.w / REF_W) * mapW,
									height: (box.h / REF_H) * mapH,
									borderWidth: Math.max(2, 10 * scale),
									borderRadius: 3 * scale,
								},
								pressed && styles.boxPressed,
							]}
						>
							<Text
								style={[
									styles.boxText,
									{ fontSize: (small ? 30 : 64) * scale },
								]}
								numberOfLines={1}
								adjustsFontSizeToFit
							>
								{box.label}
							</Text>
						</Pressable>
					);
				})}
			</View>

			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Go back"
				hitSlop={12}
				style={styles.backButton}
				onPress={onBack}
			>
				<Image source={require('../../../assets/back_arrow.png')} style={styles.backImage} resizeMode="contain" />
			</Pressable>

			<Pressable
				accessibilityRole="button"
				style={[styles.submitButton, teamNumber === null && styles.submitButtonDisabled]}
				disabled={teamNumber === null}
				onPress={openConfirm}
			>
				<Text style={styles.submitText}>Submit Report</Text>
			</Pressable>

			<Modal
				visible={stage !== 'closed'}
				transparent
				animationType="fade"
				supportedOrientations={['landscape', 'landscape-left', 'landscape-right']}
				onRequestClose={() => {
					if (stage === 'confirm' && !submitting) setStage('closed');
				}}
			>
				<View style={styles.overlay}>
					<View style={styles.card}>
						<ScrollView contentContainerStyle={styles.cardContent} keyboardShouldPersistTaps="handled">
							{stage === 'confirm' ? (
								<>
									<Text style={styles.cardTitle}>Submit Report?</Text>
									<Text style={styles.cardText}>
										Double check your checklists before submitting.
									</Text>
									<Text style={styles.cardDetail}>Team {teamNumber}</Text>
									<Text style={styles.cardDetail}>
										{signedIn ? `Scoring as ${username ?? 'your account'}` : 'Not logged in'}
									</Text>

									<Stepper label="Precision tokens left" value={tokens} min={0} max={MAX_TOKENS} disabled={submitting} onChange={setTokens} />

									{submitError && (
										<Text accessibilityRole="alert" style={styles.errorText}>{submitError}</Text>
									)}

									<View style={styles.buttonRow}>
										<Pressable
											accessibilityRole="button"
											style={[styles.modalButton, styles.cancelButton, submitting && styles.modalButtonDisabled]}
											disabled={submitting}
											onPress={() => setStage('closed')}
										>
											<Text style={styles.modalButtonText}>Cancel</Text>
										</Pressable>
										<Pressable
											accessibilityRole="button"
											style={[styles.modalButton, submitting && styles.modalButtonDisabled]}
											disabled={submitting}
											onPress={handleSubmit}
										>
											{submitting ? (
												<ActivityIndicator color="#fff" />
											) : (
												<Text style={styles.modalButtonText}>Submit</Text>
											)}
										</Pressable>
									</View>
								</>
							) : (
								<>
									<Text style={styles.cardTitle}>Report Submitted</Text>
									<Text style={styles.cardText}>The report for team {submittedTeam} was saved.</Text>
									<View style={styles.buttonRow}>
										<Pressable accessibilityRole="button" style={styles.modalButton} onPress={handleDone}>
											<Text style={styles.modalButtonText}>Done</Text>
										</Pressable>
									</View>
								</>
							)}
						</ScrollView>
					</View>
				</View>
			</Modal>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
		alignItems: 'center',
		justifyContent: 'center',
	},
	box: {
		position: 'absolute',
		backgroundColor: '#fff',
		borderColor: BLUE,
		alignItems: 'center',
		justifyContent: 'center',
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
	boxPressed: {
		backgroundColor: '#DCE8F7',
	},
	boxText: {
		color: BLUE,
		fontWeight: '800',
		textAlign: 'center',
	},
	backText: {
		color: '#000',
		fontSize: 40,
		fontWeight: 'bold',
	},
	submitButton: {
		position: 'absolute',
		bottom: 30,
		right: 30,
		backgroundColor: '#00BCF0',
		borderRadius: 10,
		padding: 18,
	},
	submitButtonDisabled: {
		backgroundColor: '#00BCF0',
	},
	submitText: {
		fontFamily: 'InterBold',
		fontSize: 20,
		color: '#fff',
		fontWeight: 'bold',
	},
	overlay: {
		flex: 1,
		backgroundColor: 'rgba(0, 0, 0, 0.5)',
		alignItems: 'center',
		justifyContent: 'center',
	},
	card: {
		width: '70%',
		maxWidth: 520,
		maxHeight: '92%',
		backgroundColor: '#fff',
		borderRadius: 14,
	},
	cardContent: {
		padding: 22,
	},
	cardTitle: {
		fontFamily: 'Koulen',
		fontSize: 32,
		color: '#000',
	},
	cardText: {
		fontFamily: 'InterBold',
		fontSize: 15,
		color: 'rgba(127, 127, 127, 255)',
		marginTop: 2,
		marginBottom: 10,
	},
	cardDetail: {
		fontFamily: 'InterBold',
		fontSize: 16,
		color: BLUE,
	},
	stepperRow: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginTop: 12,
	},
	stepperLabel: {
		fontFamily: 'InterBold',
		fontSize: 16,
		color: '#000',
	},
	stepperControls: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	stepperButton: {
		width: 40,
		height: 40,
		borderRadius: 10,
		backgroundColor: BLUE,
		alignItems: 'center',
		justifyContent: 'center',
	},
	stepperButtonDisabled: {
		backgroundColor: '#BDBDBD',
	},
	stepperButtonText: {
		fontFamily: 'InterBold',
		fontSize: 22,
		color: '#fff',
	},
	stepperValue: {
		fontFamily: 'InterBold',
		fontSize: 20,
		color: '#000',
		minWidth: 44,
		textAlign: 'center',
	},
	errorText: {
		fontFamily: 'InterBold',
		fontSize: 14,
		color: '#ff0000',
		marginTop: 12,
	},
	buttonRow: {
		flexDirection: 'row',
		justifyContent: 'flex-end',
		marginTop: 18,
	},
	modalButton: {
		minWidth: 110,
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: 10,
		backgroundColor: BLUE,
		paddingVertical: 10,
		paddingHorizontal: 18,
		marginLeft: 10,
	},
	cancelButton: {
		backgroundColor: '#606770',
	},
	modalButtonDisabled: {
		opacity: 0.5,
	},
	modalButtonText: {
		fontFamily: 'InterBold',
		fontSize: 16,
		color: '#fff',
		fontWeight: 'bold',
	},
});

export default MapScreen;