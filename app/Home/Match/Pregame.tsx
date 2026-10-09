import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Keyboard, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View } from 'react-native';
import { getSupabaseClient } from '../../../lib/supabase';

interface PregameProps {
    onBack: () => void;
}

export default function Pregame({ onBack }: PregameProps) {
    const [teams, setTeams] = useState<{ team_name: string; team_number: number }[]>([]);
    const [teamNumber, setTeamNumber] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [loadingTeams, setLoadingTeams] = useState(true);
    const [teamError, setTeamError] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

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
                team.team_name.toLowerCase().includes(query.toLowerCase())
            )
            : teams;
    }, [search, teams]);

    const handleSubmit = async () => {
        if (teamNumber === null) {
            setError('Select a team number.');
            setSaved(false);
            return;
        }

        setSaving(true);
        setError(null);
        setSaved(false);
        try {
            await AsyncStorage.setItem('teamNumber', JSON.stringify(teamNumber));
            setSaved(true);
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
        <TouchableWithoutFeedback onPress={dismissSearch}>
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
                    setSaved(false);
                    setDropdownVisible(true);
                }}
                maxLength={10}
                editable={!saving}
                onFocus={() => setDropdownVisible(true)}
                onBlur={() => setDropdownVisible(false)}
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
                                accessibilityLabel={`${team.team_name}, team ${team.team_number}`}
                                accessibilityState={{ selected: team.team_number === teamNumber }}
                                style={[styles.option, team.team_number === teamNumber && styles.selectedOption]}
                                onPress={() => {
                                    setTeamNumber(team.team_number);
                                    setSearch(String(team.team_number));
                                    setError(null);
                                    setSaved(false);
                                    setDropdownVisible(false);
                                }}
                                disabled={saving}
                            >
                                <Text style={styles.optionName}>{team.team_name}</Text>
                                <Text style={styles.optionText}>Team {team.team_number}</Text>
                            </Pressable>
                        ))}
                    </ScrollView>
                </>
            )}
            {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            {saved && <Text style={styles.success}>Team number saved.</Text>}
            <Pressable
                accessibilityRole="button"
                style={[styles.button, (teamNumber === null || saving) && styles.buttonDisabled]}
                onPress={handleSubmit}
                disabled={teamNumber === null || saving}
            >
                <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Continue'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={[styles.button, styles.secondaryButton, saving && styles.disabled]} onPress={onBack} disabled={saving}>
                <Text style={styles.buttonText}>Back</Text>
            </Pressable>
            </View>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 16 : 60, paddingBottom: 36 },
    header: { gap: 12, marginBottom: 12 },
    title: { fontSize: 32, fontWeight: 'bold', color: '#0071BC' },
    subtitle: { fontSize: 15, color: '#606770', marginBottom: 16 },
    label: { fontSize: 16, fontWeight: 'bold', color: '#0071BC', marginBottom: 8 },
    input: { height: 48, borderWidth: 1, borderColor: '#BDBDBD', borderRadius: 8, paddingHorizontal: 12, backgroundColor: '#fff', fontSize: 16, color: '#1F2933' },
    loading: { marginVertical: 16 },
    dropdown: { maxHeight: 280, marginTop: 8, borderWidth: 1, borderColor: '#E6EAF0', borderRadius: 8, backgroundColor: '#fff' },
    option: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#E6EAF0' },
    selectedOption: { backgroundColor: '#F0F8FD' },
    optionText: { fontSize: 16, color: '#1F2933' },
    optionName: { fontSize: 16, fontWeight: 'bold', color: '#1F2933', marginBottom: 4 },
    notice: { fontSize: 14, color: '#606770', marginBottom: 8 },
    button: { marginTop: 12, backgroundColor: '#0071BC', borderRadius: 10, padding: 12, alignItems: 'center' },
    buttonDisabled: { backgroundColor: '#9CCBE5' },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    secondaryButton: { backgroundColor: '#606770' },
    disabled: { opacity: 0.5 },
    row: { flexDirection: 'row', paddingVertical: 16, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#E6EAF0' },
    alternateRow: { backgroundColor: '#F0F8FD' },
    rank: { width: 55, fontSize: 16 },
    team: { flex: 1, fontSize: 16 },
    score: { width: 95, textAlign: 'right', fontSize: 16, fontWeight: 'bold' },
    empty: { paddingVertical: 32 },
    error: { color: '#C62828', fontSize: 15, marginBottom: 16 },
    success: { color: '#287A3E', fontSize: 15, marginTop: 8 },
});
