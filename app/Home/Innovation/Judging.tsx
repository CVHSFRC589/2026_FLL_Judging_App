import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import {
	ActivityIndicator,
	Alert,
	Image,
	Keyboard,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native';
import { useFonts } from 'expo-font';
import { getSupabaseClient } from '../../../lib/supabase';

const BLUE = '#0071BC';
const INK = '#000';

type Level = {
	score: number;
	label: string;
};

type Criterion = {
	key: string;
	title: string;
	levels: Level[];
};

type TeamRow = {
	team_name: string | null;
	team_number: number;
};

type Group = {
	title: string;
	description: string;
	criteria: Criterion[];
};

const innovationGroups: Group[] = [
	{
		title: 'IDENTIFY',
		description: 'Team had a clearly defined problem that was well researched.',
		criteria: [
			{
				key: 'problem_definition',
				title: 'Team had a clearly defined problem',
				levels: [
					{ score: 1, label: 'Unclear definition of the problem' },
					{ score: 2, label: 'Partially clear definition of the problem' },
					{ score: 3, label: 'Clear definition of the problem' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'research',
				title: 'Research',
				levels: [
					{ score: 1, label: 'Minimal evidence of research' },
					{ score: 2, label: 'Partial evidence of research from one or more sources' },
					{ score: 3, label: 'Clear, detailed research from a variety of sources' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
	{
		title: 'DESIGN',
		description: 'Team worked together while creating a project plan and developing their ideas.',
		criteria: [
			{
				key: 'project_plan',
				title: 'Effective project plan',
				levels: [
					{ score: 1, label: 'Minimal evidence of an effective project plan' },
					{ score: 2, label: 'Partial evidence of an effective project plan' },
					{ score: 3, label: 'Clear evidence of an effective project plan' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'team_involvement',
				title: 'Development process involved all team members',
				levels: [
					{ score: 1, label: 'Minimal evidence that development process involved all team members' },
					{ score: 2, label: 'Partial evidence that development process involved all team members' },
					{ score: 3, label: 'Clear evidence that development process involved all team members' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
	{
		title: 'CREATE',
		description: 'Team developed an original idea or built on an existing one with a prototype model/drawing to represent their solution.',
		criteria: [
			{
				key: 'innovation_explanation',
				title: 'Innovation in solution',
				levels: [
					{ score: 1, label: 'Minimal explanation of innovation in solution' },
					{ score: 2, label: 'Simple explanation of innovation in solution' },
					{ score: 3, label: 'Detailed explanation of innovation in solution' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'solution_model',
				title: 'Model/drawing represents the solution',
				levels: [
					{ score: 1, label: 'Unclear model/drawing that represents the solution' },
					{ score: 2, label: 'Simple model/drawing that represents the solution' },
					{ score: 3, label: 'Detailed model/drawing that represents the solution' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
	{
		title: 'ITERATE',
		description: 'Team shared their ideas with others, collected feedback, and included improvements to their solution.',
		criteria: [
			{
				key: 'sharing_solution',
				title: 'Sharing solution with others',
				levels: [
					{ score: 1, label: 'Minimal sharing of their solution with others' },
					{ score: 2, label: 'Solution shared with at least one person/group' },
					{ score: 3, label: 'Solution shared with multiple people/groups' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'feedback_improvements',
				title: 'Improvements based on feedback',
				levels: [
					{ score: 1, label: 'Minimal evidence of improvements based on feedback' },
					{ score: 2, label: 'Partial evidence of improvements based on feedback' },
					{ score: 3, label: 'Clear evidence of improvements based on feedback' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
	{
		title: 'COMMUNICATE',
		description: 'Team shared an effective presentation of their solution, its impact on others, and celebrated their team’s progress.',
		criteria: [
			{
				key: 'solution_impact',
				title: 'Solution and potential impact',
				levels: [
					{ score: 1, label: 'Unclear explanation of the solution and its potential impact on others' },
					{ score: 2, label: 'Partially clear explanation of solution and its potential impact on others' },
					{ score: 3, label: 'Clear explanation of solution and its potential impact on others' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'pride_enthusiasm',
				title: 'Pride or enthusiasm for their work',
				levels: [
					{ score: 1, label: 'Presentation shows minimal pride or enthusiasm for their work' },
					{ score: 2, label: 'Presentation shows partial pride or enthusiasm for their work' },
					{ score: 3, label: 'Presentation clearly shows pride or enthusiasm for their work' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
];

const robotGroups: Group[] = [
	{
		title: 'IDENTIFY',
		description: 'Team determined which missions to attempt, explored building and coding resources, and sought guidance as needed.',
		criteria: [
			{
				key: 'mission_strategy',
				title: 'Mission strategy',
				levels: [
					{ score: 1, label: 'Minimal evidence of mission strategy' },
					{ score: 2, label: 'Partial evidence of mission strategy' },
					{ score: 3, label: 'Clear evidence of mission strategy' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'building_coding_resources',
				title: 'Building or coding resources',
				levels: [
					{ score: 1, label: 'Minimal use of building or coding resources' },
					{ score: 2, label: 'Some use of building or coding resources' },
					{ score: 3, label: 'Clear use of building or coding resources to support their mission strategy' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
	{
		title: 'DESIGN',
		description: 'Team members worked collaboratively on their designs and developed the building and coding skills needed.',
		criteria: [
			{
				key: 'team_design_contributions',
				title: 'All team members contributed ideas',
				levels: [
					{ score: 1, label: 'Minimal evidence that all team members contributed ideas' },
					{ score: 2, label: 'Partial evidence that all team members contributed ideas' },
					{ score: 3, label: 'Clear evidence that all team members contributed ideas' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'team_building_coding_skills',
				title: 'Building and coding skills in all team members',
				levels: [
					{ score: 1, label: 'Minimal evidence of building and coding skills in all team members' },
					{ score: 2, label: 'Partial evidence of building and coding skills in all team members' },
					{ score: 3, label: 'Clear evidence of building and coding skills in all team members' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
	{
		title: 'CREATE',
		description: 'Team developed original designs or improved on existing ones according to their mission strategy.',
		criteria: [
			{
				key: 'attachments_purpose',
				title: 'Attachments and their purpose',
				levels: [
					{ score: 1, label: 'Unclear explanation of attachments and their purpose' },
					{ score: 2, label: 'Simple explanation of attachments and their purpose' },
					{ score: 3, label: 'Clear explanation of innovative attachments and their purpose' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'code_sensor_use',
				title: 'Code and/or sensor use',
				levels: [
					{ score: 1, label: 'Unclear explanation of code and/or sensor use' },
					{ score: 2, label: 'Simple explanation of code and/or sensor use' },
					{ score: 3, label: 'Clear explanation of innovative code and/or sensor use' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
	{
		title: 'ITERATE',
		description: 'Team repeatedly tested their robot and code to identify areas for improvement and incorporated the findings into their solutions.',
		criteria: [
			{
				key: 'robot_code_testing',
				title: 'Testing robot and code',
				levels: [
					{ score: 1, label: 'Minimal evidence of testing their robot and code' },
					{ score: 2, label: 'Partial evidence of testing their robot and code' },
					{ score: 3, label: 'Clear evidence of repeated testing of their robot and code' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'testing_improvements',
				title: 'Improvements based on testing',
				levels: [
					{ score: 1, label: 'Minimal evidence of improvements based on testing' },
					{ score: 2, label: 'Partial evidence of improvements based on testing' },
					{ score: 3, label: 'Clear evidence of improvements based on testing' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
	{
		title: 'COMMUNICATE',
		description: 'Team effectively explained what they learned from the robot design process and celebrated their progress.',
		criteria: [
			{
				key: 'process_lessons_learned',
				title: 'Process and lessons learned',
				levels: [
					{ score: 1, label: 'Unclear explanation of process and lessons learned' },
					{ score: 2, label: 'Simple explanation of process and lessons learned' },
					{ score: 3, label: 'Detailed explanation of process and lessons learned' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
			{
				key: 'robot_pride_enthusiasm',
				title: 'Pride or enthusiasm for their work',
				levels: [
					{ score: 1, label: 'Team shows minimal pride or enthusiasm for their work' },
					{ score: 2, label: 'Team shows partial pride or enthusiasm for their work' },
					{ score: 3, label: 'Team clearly shows pride or enthusiasm for their work' },
					{ score: 4, label: 'Team has exceeded' },
				],
			},
		],
	},
];

function CriterionCard({
	criterion,
	value,
	onChange,
}: {
	criterion: Criterion;
	value?: number;
	onChange: (score: number) => void;
}) {
	return (
		<View style={styles.criterion}>
			<Text style={styles.criterionTitle}>{criterion.title}</Text>
			{criterion.levels.map((level) => (
				<View key={level.score} style={styles.levelRow}>
					<Pressable
						accessibilityRole="radio"
						accessibilityLabel={`Score ${level.score}: ${level.label}`}
						accessibilityState={{ selected: value === level.score }}
						onPress={() => onChange(level.score)}
						style={[styles.box, value === level.score && styles.boxChecked]}
					>
						<Text
							style={[
								styles.scoreNumber,
								value === level.score && styles.scoreNumberSelected,
							]}
						>
							{level.score}
						</Text>
					</Pressable>
					<Text style={styles.levelText}>
						{level.label}
					</Text>
				</View>
			))}
		</View>
	);
}

type JudgingProps = {
	onBack: () => void;
};

export default function Judging({ onBack }: JudgingProps) {
	const [fontsLoaded] = useFonts({
		Koulen: require('../../../assets/Koulen-Regular.ttf'),
		InterBold: require('../../../assets/Inter_18pt-Bold.ttf'),
	});
	const [teams, setTeams] = useState<TeamRow[]>([]);
	const [teamNumber, setTeamNumber] = useState<number | null>(null);
	const [search, setSearch] = useState('');
	const [dropdownVisible, setDropdownVisible] = useState(false);
	const [loadingTeams, setLoadingTeams] = useState(true);
	const [teamError, setTeamError] = useState<string | null>(null);
	const [innovation, setInnovation] = useState<Record<string, number>>({});
	const [robot, setRobot] = useState<Record<string, number>>({});
	const [submitting, setSubmitting] = useState(false);

	useEffect(() => {
		const controller = new AbortController();

		const loadTeams = async () => {
			setLoadingTeams(true);
			setTeamError(null);

			try {
				const [storedTeam, result] = await Promise.all([
					AsyncStorage.getItem('teamNumber'),
					getSupabaseClient()
						.from('teams')
						.select('team_name, team_number')
						.order('team_name')
						.abortSignal(controller.signal),
				]);

				if (result.error) {
					throw result.error;
				}

				if (controller.signal.aborted) {
					return;
				}

				const loadedTeams = result.data ?? [];
				setTeams(loadedTeams);

				if (storedTeam !== null) {
					const parsedTeam = Number(JSON.parse(storedTeam));
					const matchingTeam = loadedTeams.find((team) => team.team_number === parsedTeam);

					if (matchingTeam) {
						setTeamNumber(matchingTeam.team_number);
						setSearch(String(matchingTeam.team_number));
					}
				}
			} catch (loadError: unknown) {
				if (controller.signal.aborted) {
					return;
				}

				console.error('Failed to load teams from Supabase:', loadError);
				setTeams([]);
				setTeamError(
					loadError instanceof Error ? loadError.message : 'Unable to load teams.',
				);
			} finally {
				if (!controller.signal.aborted) {
					setLoadingTeams(false);
				}
			}
		};

		void loadTeams();

		return () => {
			controller.abort();
		};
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

	const submit = async () => {
		if (submitting) {
			return;
		}

		if (teamNumber === null) {
			Alert.alert('Missing information', 'Select a team number.');
			return;
		}

		const missingInnovation = innovationGroups.flatMap((group) => group.criteria)
			.filter((criterion) => !innovation[criterion.key]);
		const missingRobot = robotGroups.flatMap((group) => group.criteria)
			.filter((criterion) => !robot[criterion.key]);

		if (missingInnovation.length > 0 || missingRobot.length > 0) {
			Alert.alert(
				'Incomplete scores',
				'Choose a score from 1 to 4 for every criterion in both sections.',
			);
			return;
		}

		setSubmitting(true);

		try {
			const client = getSupabaseClient();
			const { data: sessionData, error: sessionError } = await client.auth.getSession();

			if (sessionError) {
				throw sessionError;
			}

			const scorerId = sessionData.session?.user.id;

			if (!scorerId) {
				Alert.alert('Not signed in', 'Sign in before submitting scores.');
				return;
			}

			const common = {
				team_number: teamNumber,
				scorer_id: scorerId,
			};

			const { error: innovationError } = await client
				.from('innovation')
				.insert({ ...common, ...innovation } as never);

			if (innovationError) {
				throw innovationError;
			}

			const { error: robotError } = await client
				.from('robot')
				.insert({ ...common, ...robot } as never);

			if (robotError) {
				throw robotError;
			}

			Alert.alert('Submitted', 'Judging scores were submitted.');
			setInnovation({});
			setRobot({});
		} catch (error: unknown) {
			console.error('Failed to submit judging scores:', error);

			const message =
				error instanceof Error
					? error.message
					: typeof error === 'object' && error !== null && 'message' in error
						? String(error.message)
						: 'An unknown error occurred while submitting scores.';
			const details =
				typeof error === 'object' && error !== null && 'details' in error
					? String(error.details ?? '')
					: '';
			const hint =
				typeof error === 'object' && error !== null && 'hint' in error
					? String(error.hint ?? '')
					: '';
			const diagnostic = [message, details, hint].filter(Boolean).join('\n');

			Alert.alert('Submit failed', diagnostic);
		} finally {
			setSubmitting(false);
		}
	};

	const renderGroups = (
		groups: Group[],
		values: Record<string, number>,
		setValues: React.Dispatch<React.SetStateAction<Record<string, number>>>,
	) => groups.map((group) => (
		<View key={group.title} style={styles.group}>
			<Text style={styles.subtitle}>{group.title}</Text>
			<Text style={styles.groupDescription}>{group.description}</Text>
			{group.criteria.map((criterion) => (
				<CriterionCard
					key={criterion.key}
					criterion={criterion}
					value={values[criterion.key]}
					onChange={(score) => {
						setValues((previous) => ({
							...previous,
							[criterion.key]: score,
						}));
					}}
				/>
			))}
		</View>
	));

	if (!fontsLoaded) {
		return (
			<View style={styles.container}>
				<Text>Loading...</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<ScrollView
				style={styles.screenScroll}
				contentContainerStyle={styles.content}
				keyboardShouldPersistTaps="handled"
				keyboardDismissMode="on-drag"
				nestedScrollEnabled
				showsVerticalScrollIndicator
			>
					<Pressable
						accessibilityRole="button"
						accessibilityLabel="Go back"
						onPress={onBack}
						style={styles.backButton}
					>
						<Image source={require('../../../assets/back_arrow.png')} style={styles.backImage} resizeMode="contain" />
					</Pressable>

                    <Text style={styles.fieldLabel}>Team</Text>
					<TextInput
						accessibilityLabel="Search teams"
						style={styles.input}
						placeholder={loadingTeams ? 'Loading teams...' : 'Search teams'}
						placeholderTextColor="#9AA3AD"
						value={search}
						onChangeText={(value) => {
							setSearch(value);
							setTeamNumber(null);
							setDropdownVisible(true);
						}}
						maxLength={10}
						editable={!submitting}
						onFocus={() => setDropdownVisible(true)}
					/>
					{loadingTeams && <ActivityIndicator style={styles.loading} color={BLUE} />}
					{teamError && <Text accessibilityRole="alert" style={styles.error}>{teamError}</Text>}
					{dropdownVisible && (
						<>
							{!loadingTeams && !teamError && filteredTeams.length === 0 && (
								<Text style={styles.notice}>No teams match that search.</Text>
							)}
							<ScrollView
								style={styles.dropdown}
								keyboardShouldPersistTaps="handled"
								keyboardDismissMode="none"
							>
								{filteredTeams.map((team) => (
									<Pressable
										key={team.team_number}
										accessibilityRole="button"
										accessibilityLabel={team.team_name ? `${team.team_name}, team ${team.team_number}` : `Team ${team.team_number}`}
										accessibilityState={{ selected: team.team_number === teamNumber }}
										style={[styles.option, team.team_number === teamNumber && styles.selectedOption]}
										onPress={async () => {
										setTeamNumber(team.team_number);
										setSearch(String(team.team_number));
										setDropdownVisible(false);
										await AsyncStorage.setItem('teamNumber', JSON.stringify(team.team_number));
										Keyboard.dismiss();
										}}
										disabled={submitting}
									>
										{team.team_name ? <Text style={styles.optionName}>{team.team_name}</Text> : null}
										<Text style={styles.optionText}>Team {team.team_number}</Text>
									</Pressable>
								))}
							</ScrollView>
						</>
					)}

					<Text style={styles.title}>INNOVATION PROJECT</Text>

					{renderGroups(innovationGroups, innovation, setInnovation)}

					<Text style={styles.title}>ROBOT DESIGN</Text>

					{renderGroups(robotGroups, robot, setRobot)}

					<Pressable
						accessibilityRole="button"
						onPress={submit}
						disabled={submitting}
						style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
					>
						<Text style={styles.submitText}>
							{submitting ? 'Submitting...' : 'Submit Scores'}
						</Text>
					</Pressable>
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#F4F8F7',
	},
	screenScroll: {
		flex: 1,
	},
	content: {
		flexGrow: 1,
		paddingHorizontal: '7%',
		paddingTop: 48,
		paddingBottom: 40,
	},
	backButton: {
		alignSelf: 'flex-start',
        marginBottom: 12,
	},
	backImage: {
		width: 30,
		height: 30,
	},
	title: {
		fontFamily: 'Koulen',
		fontSize: 45,
		letterSpacing: 0.5,
		color: INK,
	},
	subtitle: {
		fontFamily: 'InterBold',
		fontSize: 28,
		letterSpacing: 0.5,
		color: BLUE,
	},
	group: {
		marginBottom: 24,
	},
	groupDescription: {
		fontFamily: 'InterBold',
		fontSize: 18,
		lineHeight: 24,
		color: INK,
		marginBottom: 12,
	},
	criterion: {
		backgroundColor: BLUE,
		borderRadius: 10,
		paddingHorizontal: 22,
		paddingVertical: 20,
		marginBottom: 18,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 3 },
		shadowOpacity: 0.2,
		shadowRadius: 3,
		elevation: 3,
	},
	criterionTitle: {
		fontFamily: 'InterBold',
		fontSize: 22,
		lineHeight: 29,
		color: '#fff',
		marginBottom: 18,
	},
	levelRow: {
		flexDirection: 'row',
		alignItems: 'center',
		minHeight: 88,
	},
	box: {
		width: 56,
		height: 56,
		borderRadius: 6,
		backgroundColor: '#fff',
		alignItems: 'center',
		justifyContent: 'center',
		marginRight: 14,
	},
	boxChecked: {
		backgroundColor: '#00BCF0',
		borderWidth: 3,
		borderColor: '#fff',
	},
	scoreNumber: {
		fontFamily: 'InterBold',
		fontSize: 36,
		color: BLUE,
	},
	scoreNumberSelected: {
		color: '#fff',
	},
	levelText: {
		flex: 1,
		fontFamily: 'InterBold',
		fontSize: 20,
		lineHeight: 27,
		color: '#fff',
	},
	fieldLabel: {
		fontFamily: 'InterBold',
		fontSize: 28,
		color: INK,
		marginVertical: 8,
	},
	input: {
		borderWidth: 3,
		borderColor: BLUE,
		borderRadius: 10,
		paddingHorizontal: 14,
		paddingVertical: 10,
		fontFamily: 'InterBold',
		fontSize: 20,
        marginBottom: 8,
		color: INK,
		backgroundColor: '#fff',
	},
	commentInput: {
		marginLeft: 70,
		marginTop: 8,
		borderWidth: 2,
		borderColor: '#fff',
		borderRadius: 6,
		padding: 10,
		fontFamily: 'InterBold',
		fontSize: 16,
		color: '#fff',
		minHeight: 56,
	},
	loading: {
		marginBottom: 12,
	},
	error: {
		fontFamily: 'InterBold',
		fontSize: 14,
		color: '#ff0000',
		marginBottom: 12,
	},
	notice: {
		fontFamily: 'InterBold',
		fontSize: 14,
		color: INK,
		marginBottom: 8,
	},
	dropdown: {
		maxHeight: 220,
		borderWidth: 2,
		borderColor: BLUE,
		borderRadius: 10,
		backgroundColor: '#fff',
		marginBottom: 24,
	},
	option: {
		paddingHorizontal: 14,
		paddingVertical: 10,
	},
	selectedOption: {
		backgroundColor: '#DCEAF4',
	},
	optionName: {
		fontFamily: 'InterBold',
		fontSize: 16,
		color: INK,
	},
	optionText: {
		fontFamily: 'InterBold',
		fontSize: 16,
		color: BLUE,
	},
	submitButton: {
		alignSelf: 'flex-start',
		backgroundColor: BLUE,
		borderRadius: 10,
		paddingVertical: 12,
		paddingHorizontal: 22,
		marginTop: 10,
		marginBottom: 24,
	},
	submitButtonDisabled: {
		opacity: 0.6,
	},
	submitText: {
		fontFamily: 'InterBold',
		fontSize: 20,
		color: '#fff',
	},
});
