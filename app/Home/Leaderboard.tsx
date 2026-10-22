import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getSupabaseClient } from '../../lib/supabase';

export interface LeaderboardTeam {
  teamNumber: number;
  name: string;
  score: number;
}

type Category =
  | 'Overall Rank'
  | 'Robot Match'
  | 'Robot Design'
  | 'Innovation'
  | 'Core Values';

type PublicLeaderboardRow = {
  team_number: number;
  team_name: string | null;
  highest_match_score: number | null;
  average_match_score: number | null;
  leaderboard_rank: number | null;
};

type AdminLeaderboardRow = {
  team_number: number;
  team_name: string | null;
  highest_match_score: number | null;
  average_match_score: number | null;
  innovation_score: number | null;
  robot_design_score: number | null;
  core_values_score: number | null;
  robot_match_rank: number | null;
  robot_design_rank: number | null;
  innovation_rank: number | null;
  core_values_rank: number | null;
  overall_rank_sum: number | null;
  overall_rank: number | null;
};

type DisplayTeam = {
  teamNumber: number;
  name: string;
  rank: number | null;
  overallRank?: number | null;
  score: number | null;
  scoreLabel: string;
  highestMatchScore: number | null;
  averageMatchScore: number | null;
  innovationScore?: number | null;
  robotDesignScore?: number | null;
  coreValuesScore?: number | null;
  overallRankSum?: number | null;
  robotMatchRank?: number | null;
  robotDesignRank?: number | null;
  innovationRank?: number | null;
  coreValuesRank?: number | null;
};

const ADMIN_CATEGORIES: Category[] = [
  'Overall Rank',
  'Robot Match',
  'Robot Design',
  'Innovation',
  'Core Values',
];

export default function Leaderboard({
  onBack,
}: {
  onBack: () => void;
  teams?: LeaderboardTeam[];
  onAddTeam?: (team: LeaderboardTeam) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Robot Match');
  const [filterOpen, setFilterOpen] = useState(false);
  const [expandedTeamNumber, setExpandedTeamNumber] = useState<number | null>(null);
  const [favoriteTeams, setFavoriteTeams] = useState<number[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRows, setAdminRows] = useState<AdminLeaderboardRow[]>([]);
  const [publicRows, setPublicRows] = useState<PublicLeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const client = getSupabaseClient();
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;

      const userId = sessionData.session?.user.id;
      let admin = false;

      if (userId) {
        const { data: profile, error: profileError } = await client
          .from('profiles')
          .select('role')
          .eq('id', userId)
          .maybeSingle();

        // If role lookup fails, default to the public view; never expose admin data optimistically.
        if (!profileError && profile?.role === 'admin') admin = true;
      }

      setIsAdmin(admin);
      if (!admin) setSelectedCategory('Robot Match');

      if (admin) {
        const { data, error } = await client
          .from('admin_leaderboard')
          .select('*');
        if (error) throw error;
        setAdminRows((data ?? []) as AdminLeaderboardRow[]);
        setPublicRows([]);
      } else {
        const { data, error } = await client
          .from('public_leaderboard')
          .select('team_number, team_name, highest_match_score, average_match_score, leaderboard_rank');
        if (error) throw error;
        setPublicRows((data ?? []) as PublicLeaderboardRow[]);
        setAdminRows([]);
      }
    } catch (error: unknown) {
      console.error('Error fetching leaderboard:', error);
      setAdminRows([]);
      setPublicRows([]);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : typeof error === 'object' && error !== null && 'message' in error
            ? String(error.message)
            : 'Unable to load the leaderboard.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLeaderboard();
  }, [fetchLeaderboard]);

  const displayTeams: DisplayTeam[] = useMemo(() => {
    if (isAdmin) {
      return adminRows.map((row) => {
        let rank: number | null = null;
        let score: number | null = null;
        let scoreLabel = 'Score';

        switch (selectedCategory) {
          case 'Overall Rank':
            rank = row.overall_rank;
            score = row.overall_rank_sum;
            scoreLabel = 'RANK SUM';
            break;
          case 'Robot Match':
            rank = row.robot_match_rank;
            score = row.highest_match_score;
            scoreLabel = 'HIGHEST MATCH';
            break;
          case 'Robot Design':
            rank = row.robot_design_rank;
            score = row.robot_design_score;
            scoreLabel = 'ROBOT DESIGN';
            break;
          case 'Innovation':
            rank = row.innovation_rank;
            score = row.innovation_score;
            scoreLabel = 'INNOVATION';
            break;
          case 'Core Values':
            rank = row.core_values_rank;
            score = row.core_values_score;
            scoreLabel = 'CORE VALUES';
            break;
        }

        return {
          teamNumber: row.team_number,
          name: row.team_name ?? '',
          rank,
          overallRank: row.overall_rank,
          score,
          scoreLabel,
          highestMatchScore: row.highest_match_score,
          averageMatchScore: row.average_match_score,
          innovationScore: row.innovation_score,
          robotDesignScore: row.robot_design_score,
          coreValuesScore: row.core_values_score,
          overallRankSum: row.overall_rank_sum,
          robotMatchRank: row.robot_match_rank,
          robotDesignRank: row.robot_design_rank,
          innovationRank: row.innovation_rank,
          coreValuesRank: row.core_values_rank,
        };
      });
    }

    return publicRows.map((row) => ({
      teamNumber: row.team_number,
      name: row.team_name ?? '',
      rank: row.leaderboard_rank,
      score: row.highest_match_score,
      scoreLabel: 'HIGHEST MATCH',
      highestMatchScore: row.highest_match_score,
      averageMatchScore: row.average_match_score,
    }));
  }, [adminRows, isAdmin, publicRows, selectedCategory]);

  const filteredTeams = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...displayTeams]
      .filter((team) =>
        team.name.toLowerCase().includes(query) || String(team.teamNumber).includes(query),
      )
      .sort((a, b) => {
        if (a.rank !== null && b.rank === null) return -1;
        if (a.rank === null && b.rank !== null) return 1;
        if (a.rank !== null && b.rank !== null && a.rank !== b.rank) return a.rank - b.rank;
        if (a.score !== null && b.score === null) return -1;
        if (a.score === null && b.score !== null) return 1;
        if (a.score !== null && b.score !== null && a.score !== b.score) {
          return selectedCategory === 'Overall Rank' ? a.score - b.score : b.score - a.score;
        }
        return a.teamNumber - b.teamNumber;
      });
  }, [displayTeams, searchQuery, selectedCategory]);

  const toggleFavorite = (teamNumber: number) => {
    setFavoriteTeams((current) =>
      current.includes(teamNumber)
        ? current.filter((number) => number !== teamNumber)
        : [...current, teamNumber],
    );
  };

  const formatScore = (value: number | null | undefined) =>
    value === null || value === undefined ? '—' : Number(value).toFixed(Number.isInteger(Number(value)) ? 0 : 2);

  const categoryOptions = isAdmin ? ADMIN_CATEGORIES : (['Robot Match'] as Category[]);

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
        <Text style={styles.title}>Leaderboard</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Refresh leaderboard"
          onPress={() => void fetchLeaderboard()}
          style={styles.refreshButton}
        >
          <Ionicons name="refresh" size={18} color="#0071bc" />
        </Pressable>
      </View>

      <View style={styles.toolbar}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={17} color="#0071bc" />
          <TextInput
            accessibilityLabel="Search teams"
            style={styles.searchInput}
            placeholder="Search teams"
            placeholderTextColor="#87949A"
            onChangeText={setSearchQuery}
            maxLength={30}
            value={searchQuery}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          style={styles.filterButton}
          onPress={() => setFilterOpen((open) => !open)}
        >
          <Text numberOfLines={1} style={styles.filterText}>{selectedCategory}</Text>
          <Ionicons name={filterOpen ? 'chevron-up' : 'chevron-down'} size={12} color="#0071bc" />
        </Pressable>
      </View>

      {filterOpen ? (
        <View style={styles.filterMenu}>
          {categoryOptions.map((category) => (
            <Pressable
              key={category}
              style={styles.filterOption}
              onPress={() => {
                setSelectedCategory(category);
                setFilterOpen(false);
              }}
            >
              <Text style={styles.filterOptionText}>{category}</Text>
              {category === selectedCategory ? <Ionicons name="checkmark" size={14} color="#0071bc" /> : null}
            </Pressable>
          ))}
        </View>
      ) : null}

      {loading ? (
        <View style={styles.statusContainer}>
          <ActivityIndicator size="small" color="#0071bc" />
          <Text style={styles.statusText}>Loading leaderboard...</Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Could not load live leaderboard</Text>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <Pressable accessibilityRole="button" style={styles.retryButton} onPress={() => void fetchLeaderboard()}>
            <Text style={styles.retryButtonText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.teamList} keyboardShouldPersistTaps="handled">
          {filteredTeams.map((team) => {
            const isExpanded = expandedTeamNumber === team.teamNumber;
            const isFavorite = favoriteTeams.includes(team.teamNumber);
            return (
              <View key={team.teamNumber} style={styles.teamCard}>
                <View style={styles.teamRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Expand ${team.name}, team ${team.teamNumber}`}
                    accessibilityState={{ expanded: isExpanded }}
                    style={styles.rowMain}
                    onPress={() => setExpandedTeamNumber(isExpanded ? null : team.teamNumber)}
                  >
                    <Text style={styles.rank}>{team.rank !== null ? `${team.rank}.` : '—'}</Text>
                    <View style={styles.teamIdentity}>
                      <Text style={styles.teamNumber}>{team.teamNumber}</Text>
                      <Text numberOfLines={1} style={styles.teamName}>{team.name || 'TEAM NAME'}</Text>
                    </View>
                    {isAdmin ? (
                      <View style={styles.rowScore}>
                        <Text style={styles.rowScoreLabel}>OVERALL RANK</Text>
                        <Text style={styles.rowScoreValue}>{team.overallRank ?? '—'}</Text>
                      </View>
                    ) : (
                      <View style={styles.publicMetrics}>
                        <View style={styles.rowScore}>
                          <Text style={styles.rowScoreLabel}>HIGHEST</Text>
                          <Text style={styles.rowScoreValue}>{formatScore(team.highestMatchScore)}</Text>
                        </View>
                        <View style={styles.rowScore}>
                          <Text style={styles.rowScoreLabel}>AVERAGE</Text>
                          <Text style={styles.rowScoreValue}>{formatScore(team.averageMatchScore)}</Text>
                        </View>
                      </View>
                    )}
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={isFavorite ? 'Remove favorite' : 'Add favorite'}
                    onPress={() => toggleFavorite(team.teamNumber)}
                    style={styles.starButton}
                  >
                    <Ionicons name={isFavorite ? 'star' : 'star-outline'} size={17} color="#FFB51B" />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={isExpanded ? 'Collapse details' : 'Expand details'}
                    onPress={() => setExpandedTeamNumber(isExpanded ? null : team.teamNumber)}
                    style={styles.chevronButton}
                  >
                    <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={16} color="#0071bc" />
                  </Pressable>
                </View>

                {isExpanded ? (
                  <View style={styles.expandedPanel}>
                    {isAdmin ? (
                      <>
                        <View style={styles.detailCell}>
                          <Text style={styles.detailLabel}>INNOVATION</Text>
                          <Text style={styles.detailValue}>Rank {team.innovationRank ?? '—'}</Text>
                        </View>
                        <View style={styles.detailCell}>
                          <Text style={styles.detailLabel}>ROBOT DESIGN</Text>
                          <Text style={styles.detailValue}>Rank {team.robotDesignRank ?? '—'}</Text>
                        </View>
                        <View style={styles.detailCell}>
                          <Text style={styles.detailLabel}>CORE VALUES</Text>
                          <Text style={styles.detailValue}>Rank {team.coreValuesRank ?? '—'}</Text>
                        </View>
                        <View style={styles.detailCell}>
                          <Text style={styles.detailLabel}>ROBOT MATCH</Text>
                          <Text style={styles.detailValue}>Rank {team.robotMatchRank ?? '—'}</Text>
                        </View>
                      </>
                    ) : (
                      <>
                        <View style={styles.detailCell}>
                          <Text style={styles.detailLabel}>HIGHEST MATCH</Text>
                          <Text style={styles.detailValue}>{formatScore(team.highestMatchScore)}{team.highestMatchScore !== null ? ' pts' : ''}</Text>
                        </View>
                        <View style={[styles.detailCell, styles.averageDetailCell]}>
                          <Text style={styles.detailLabel}>AVERAGE MATCH</Text>
                          <Text style={styles.detailValue}>{formatScore(team.averageMatchScore)}{team.averageMatchScore !== null ? ' pts' : ''}</Text>
                        </View>
                      </>
                    )}
                  </View>
                ) : null}
              </View>
            );
          })}
          {filteredTeams.length === 0 ? <Text style={styles.emptyMessage}>No teams or scores found.</Text> : null}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F9F9', paddingTop: 12, paddingHorizontal: 16 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  backButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', paddingRight: 12, marginTop: 25 },
  title: { color: '#14242C', fontSize: 24, fontWeight: '800', marginLeft: 8, flex: 1 },
  refreshButton: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  toolbar: { minHeight: 48, borderBottomWidth: 1, borderBottomColor: '#B5D8E9', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2, marginBottom: 4, gap: 8 },
  searchContainer: { flex: 1, height: 34, borderWidth: 1, borderColor: '#0071bc', borderRadius: 8, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, gap: 7 },
  searchInput: { flex: 1, padding: 0, fontSize: 14, color: '#20272B', height: 34 },
  filterButton: { width: '46%', minHeight: 34, borderWidth: 1, borderColor: '#0071bc', borderRadius: 6, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, gap: 6 },
  filterText: { flex: 1, fontSize: 13, color: '#0071bc' },
  filterMenu: { position: 'absolute', top: 112, right: 16, zIndex: 5, width: '46%', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#B5D8E9', borderRadius: 6 },
  filterOption: { minHeight: 40, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#E1EEF4' },
  filterOptionText: { color: '#0071bc', fontSize: 13 },
  teamList: { paddingBottom: 20 },
  teamCard: { borderBottomWidth: 1, borderBottomColor: '#8EC2DF', backgroundColor: 'transparent' },
  teamRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', paddingLeft: 4, paddingRight: 2 },
  rowMain: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', minHeight: 52, gap: 8 },
  rank: { minWidth: 27, color: '#0086D6', fontSize: 18, fontWeight: '800' },
  teamIdentity: { flex: 1, minWidth: 0, gap: 2 },
  teamNumber: { color: '#080B0D', fontSize: 16, fontWeight: '900', letterSpacing: 0.2 },
  teamName: { flexShrink: 1, color: '#0086D6', fontSize: 12, fontWeight: '500' },
  publicMetrics: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowScore: { alignItems: 'flex-end', minWidth: 46, maxWidth: 76 },
  rowScoreLabel: { color: '#0071bc', fontSize: 8, fontWeight: '700', textAlign: 'right' },
  rowScoreValue: { color: '#14242C', fontSize: 15, fontWeight: '800', marginTop: 2 },
  starButton: { width: 32, height: 44, justifyContent: 'center', alignItems: 'center' },
  chevronButton: { width: 28, height: 44, justifyContent: 'center', alignItems: 'center' },
  expandedPanel: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 4, paddingTop: 4, paddingBottom: 8, borderTopWidth: 1, borderTopColor: '#B5D8E9' },
  detailCell: { width: '50%', minHeight: 48, paddingHorizontal: 8, paddingVertical: 5, justifyContent: 'center' },
  averageDetailCell: { borderLeftWidth: 1, borderLeftColor: '#B5D8E9' },
  detailLabel: { fontSize: 10, color: '#0071bc', fontWeight: '700', letterSpacing: 0.3 },
  detailValue: { fontSize: 13, color: '#14242C', fontWeight: '700', marginTop: 2 },
  emptyMessage: { color: '#687780', textAlign: 'center', marginTop: 28, fontSize: 15 },
  statusContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  statusText: { color: '#52636B', fontSize: 14 },
  errorContainer: { padding: 20, alignItems: 'center', gap: 8 },
  errorTitle: { color: '#B42318', fontSize: 16, fontWeight: '800', textAlign: 'center' },
  errorText: { color: '#52636B', fontSize: 13, textAlign: 'center' },
  retryButton: { marginTop: 8, backgroundColor: '#0071bc', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10 },
  retryButtonText: { color: '#fff', fontSize: 14, fontWeight: '800' },
});
