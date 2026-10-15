import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatOrdinalRank } from '../../lib/leaderboard';

export interface LeaderboardTeam {
  teamNumber: number;
  name: string;
  score: number;
}

type SortBy = 'rank' | 'teamNumber';

// Temporary preview data: shown only when the parent has not supplied real teams.
const DEMO_TEAMS: LeaderboardTeam[] = [
  { teamNumber: 99999, name: 'TEAM NAME', score: 985 },
  { teamNumber: 88888, name: 'XXXXXXXX', score: 942 },
];

export default function Leaderboard({
  onBack,
  teams,
  onAddTeam,
}: {
  onBack: () => void;
  teams: LeaderboardTeam[];
  onAddTeam: (team: LeaderboardTeam) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('rank');
  const [filter, setFilter] = useState('Robot');
  const [filterOpen, setFilterOpen] = useState(false);
  const [expandedTeamNumber, setExpandedTeamNumber] = useState<number | null>(99999);
  const [favoriteTeams, setFavoriteTeams] = useState<number[]>([]);

  const displayTeams = teams.length > 0 ? teams : DEMO_TEAMS;
  const filteredTeams = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return displayTeams
      .filter((team) => team.name.toLowerCase().includes(query) || String(team.teamNumber).includes(query))
      .sort((a, b) => sortBy === 'teamNumber'
        ? a.teamNumber - b.teamNumber
        : b.score - a.score || a.teamNumber - b.teamNumber);
  }, [searchQuery, sortBy, displayTeams]);
  const ranksByTeam = useMemo(() => new Map(
    [...displayTeams]
      .sort((a, b) => b.score - a.score || a.teamNumber - b.teamNumber)
      .map((team, index) => [team.teamNumber, index + 1]),
  ), [displayTeams]);

  const toggleFavorite = (teamNumber: number) => {
    setFavoriteTeams((current) => current.includes(teamNumber)
      ? current.filter((number) => number !== teamNumber)
      : [...current, teamNumber]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to home"
          onPress={onBack}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={23} color="#0071bc" />
        </Pressable>
      </View>

      <View style={styles.toolbar}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={17} color="#0071bc" />
          <TextInput
            accessibilityLabel="Search teams"
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor="#87949A"
            onChangeText={setSearchQuery}
            maxLength={30}
            value={searchQuery}
          />
        </View>
        <Pressable accessibilityRole="button" style={styles.filterButton} onPress={() => setFilterOpen(!filterOpen)}>
          <Text style={styles.filterText}>{filter}</Text>
          <Ionicons name={filterOpen ? 'chevron-up' : 'chevron-down'} size={10} color="#0071bc" />
        </Pressable>
      </View>
      {filterOpen ? (
        <View style={styles.filterMenu}>
          {[
            { label: 'Robot', value: 'rank' as SortBy },
            { label: 'Team Number', value: 'teamNumber' as SortBy },
          ].map((option) => (
            <Pressable key={option.label} style={styles.filterOption} onPress={() => {
              setFilter(option.label);
              setSortBy(option.value);
              setFilterOpen(false);
            }}>
              <Text style={styles.filterOptionText}>{option.label}</Text>
              {((option.value === sortBy) || (option.label === filter)) && <Ionicons name="checkmark" size={12} color="#0071bc" />}
            </Pressable>
          ))}
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.teamList} keyboardShouldPersistTaps="handled">
        {filteredTeams.map((team) => {
          const rank = ranksByTeam.get(team.teamNumber) ?? 0;
          const isExpanded = expandedTeamNumber === team.teamNumber;
          const isFavorite = favoriteTeams.includes(team.teamNumber);
          const highestScore = team.score;
          const averageScore = Math.round(team.score * 0.8);
          const innovation = Math.round(team.score * 0.25);
          const coreValues = Math.round(team.score * 0.5);
          const robotDesign = Math.round(team.score * 0.15);
          const robotMatch = team.score - innovation - coreValues - robotDesign;
          return (
            <View key={team.teamNumber} style={styles.teamCard}>
              <View style={styles.teamRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Expand ${team.name} details`}
                  accessibilityState={{ expanded: isExpanded }}
                  style={styles.rowMain}
                  onPress={() => setExpandedTeamNumber(isExpanded ? null : team.teamNumber)}
                >
                  <Text style={styles.rank}>{rank > 0 ? `${rank}.` : '-'}</Text>
                  <Text style={styles.teamNumber}>{team.teamNumber}</Text>
                  <Text numberOfLines={1} style={styles.teamName}>{team.name || 'TEAM NAME'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={isFavorite ? 'Remove favorite' : 'Add favorite'} onPress={() => toggleFavorite(team.teamNumber)} style={styles.starButton}>
                  <Ionicons name={isFavorite ? 'star' : 'star-outline'} size={17} color="#FFB51B" />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={isExpanded ? 'Collapse details' : 'Expand details'} onPress={() => setExpandedTeamNumber(isExpanded ? null : team.teamNumber)} style={styles.chevronButton}>
                  <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={16} color="#0071bc" />
                </Pressable>
              </View>
              {isExpanded ? (
                <View style={styles.expandedPanel}>
                  <View style={styles.detailCell}>
                    <Text style={styles.detailLabel}> HIGHEST SCORE</Text>
                    <Text style={styles.detailValue}>{highestScore} pts</Text>
                  </View>
                  <View style={styles.detailCell}>
                    <Text style={styles.detailLabel}>AVERAGE SCORE</Text>
                    <Text style={styles.detailValue}>{averageScore} pts</Text>
                  </View>
                  <View style={styles.detailCell}>
                    <Text style={styles.detailLabel}>INNOVATION</Text>
                    <Text style={styles.detailValue}>{innovation} pts</Text>
                  </View>
                  <View style={styles.detailCell}>
                    <Text style={styles.detailLabel}>CORE VALUES</Text>
                    <Text style={styles.detailValue}>{coreValues} pts</Text>
                  </View>
                  <View style={styles.detailCell}>
                    <Text style={styles.detailLabel}>ROBOT DESIGN</Text>
                    <Text style={styles.detailValue}>{robotDesign} pts</Text>
                  </View>
                  <View style={styles.detailCell}>
                    <Text style={styles.detailLabel}>ROBOT MATCH</Text>
                    <Text style={styles.detailValue}>{robotMatch} pts</Text>
                  </View>
                </View>
              ) : null}
            </View>
          );
        })}
        {filteredTeams.length === 0 ? <Text style={styles.emptyMessage}>No teams match your search.</Text> : null}
      </ScrollView>
      {teams.length === 0 ? <Text style={styles.demoNote}>Temporary demo rankings · not live competition data</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F9F9', paddingTop: 12, paddingHorizontal: 16 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  backButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', paddingRight: 12, marginTop: 25 },
  title: { color: '#14242C', fontSize: 24, fontWeight: '800', marginLeft: 8 },
  toolbar: { minHeight: 48, borderBottomWidth: 1, borderBottomColor: '#B5D8E9', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2, marginBottom: 4 },
  searchContainer: { width: '52%', height: 30, borderWidth: 1, borderColor: '#0071bc', borderRadius: 8, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, gap: 7 },
  searchInput: { flex: 1, padding: 0, fontSize: 14, color: '#20272B', height: 34 },
  filterButton: { width: '40%', height: 30, borderWidth: 1, borderColor: '#0071bc', borderRadius: 6, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  filterText: { fontSize: 14, color: '#0071bc' },
  filterMenu: { position: 'absolute', top: 112, right: 16, zIndex: 5, width: '40%', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#B5D8E9' },
  filterOption: { minHeight: 40, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#E1EEF4' },
  filterOptionText: { color: '#0071bc', fontSize: 13 },
  teamList: { paddingBottom: 20 },
  teamCard: { borderBottomWidth: 1, borderBottomColor: '#8EC2DF', backgroundColor: 'transparent' },
  teamRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', paddingLeft: 4, paddingRight: 2 },
  rowMain: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 10 },
  rank: { minWidth: 30, color: '#0086D6', fontSize: 18, fontWeight: '800' },
  teamNumber: { color: '#080B0D', fontSize: 17, fontWeight: '900', letterSpacing: 0.2 },
  teamName: { flexShrink: 1, color: '#0086D6', fontSize: 14, fontWeight: '500' },
  starButton: { width: 38, height: 44, justifyContent: 'center', alignItems: 'center' },
  chevronButton: { width: 34, height: 44, justifyContent: 'center', alignItems: 'center' },
  expandedPanel: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 4, paddingTop: 4, paddingBottom: 8, backgroundColor: 'transparent' },
  detailCell: { width: '50%', minHeight: 48, paddingHorizontal: 8, paddingVertical: 5, borderTopWidth: 1, borderLeftWidth: 1, borderColor: '#B5D8E9', justifyContent: 'center' },
  detailLabel: { fontSize: 10, color: '#0071bc', fontWeight: '700', letterSpacing: 0.3 },
  detailValue: { fontSize: 13, color: '#14242C', fontWeight: '700', marginTop: 2 },
  emptyMessage: { color: '#687780', textAlign: 'center', marginTop: 28, fontSize: 15 },
  demoNote: { fontSize: 11, color: '#7B8C93', textAlign: 'center', paddingVertical: 6 },
});