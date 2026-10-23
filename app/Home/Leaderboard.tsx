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
import * as ScreenOrientation from 'expo-screen-orientation';
import { getSupabaseClient } from '../../lib/supabase';

type Category =
  | 'Overall Rank'
  | 'Robot Match'
  | 'Robot Design'
  | 'Innovation'
  | 'Core Values';

type PublicLeaderboardRow = {
  team_number: number | null;
  team_name: string | null;
  match_count: number | null;
  highest_match_score: number | null;
  average_match_score: number | null;
  leaderboard_rank: number | null;
};

type AdminLeaderboardRow = {
  team_number: number | null;
  team_name: string | null;
  match_count: number | null;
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
  overallRank: number | null;
  overallRankSum: number | null;

  matchCount: number | null;
  highestMatchScore: number | null;
  averageMatchScore: number | null;

  innovationScore: number | null;
  robotDesignScore: number | null;
  coreValuesScore: number | null;

  robotMatchRank: number | null;
  robotDesignRank: number | null;
  innovationRank: number | null;
  coreValuesRank: number | null;

  score: number | null;
  scoreLabel: string;
};

const ADMIN_CATEGORIES: Category[] = [
  'Overall Rank',
  'Robot Match',
  'Robot Design',
  'Innovation',
  'Core Values',
];

const toNumberOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const formatScore = (value: number | null | undefined): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—';
  }

  return Number.isInteger(value) ? String(value) : value.toFixed(2);
};

const formatRank = (value: number | null | undefined): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—';
  }

  return String(value);
};

export default function Leaderboard({
  onBack,
}: {
  onBack: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<Category>('Robot Match');
  const [filterOpen, setFilterOpen] = useState(false);
  const [expandedTeamNumber, setExpandedTeamNumber] =
    useState<number | null>(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [publicRows, setPublicRows] = useState<PublicLeaderboardRow[]>([]);
  const [adminRows, setAdminRows] = useState<AdminLeaderboardRow[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Keep the original landscape orientation behavior.
  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE,
    ).catch((error: unknown) => {
      console.error('Unable to set leaderboard orientation:', error);
    });

    return () => {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT_UP,
      ).catch((error: unknown) => {
        console.error('Unable to restore orientation:', error);
      });
    };
  }, []);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const client = getSupabaseClient();

      // Determine the signed-in user's role.
      const {
        data: sessionData,
        error: sessionError,
      } = await client.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const userId = sessionData.session?.user.id;
      let admin = false;

      if (userId) {
        const {
          data: profile,
          error: profileError,
        } = await client
          .from('profiles')
          .select('role')
          .eq('id', userId)
          .maybeSingle();

        if (profileError) {
          console.warn(
            'Could not determine user role:',
            profileError.message,
          );
        } else {
          admin = profile?.role === 'admin';
        }
      }

      setIsAdmin(admin);

      if (!admin) {
        setSelectedCategory('Robot Match');
      }

      // Always load the public leaderboard for viewer mode.
      // This view should expose match statistics, not judging data.
      const {
        data: publicData,
        error: publicError,
      } = await client
        .from('public_leaderboard')
        .select(`
          team_number,
          team_name,
          match_count,
          highest_match_score,
          average_match_score,
          leaderboard_rank
        `)
        .order('team_number', { ascending: true });

      console.log('ADMIN MODE:', admin);
      console.log('PUBLIC LEADERBOARD ERROR:', publicError);
      console.log(
        'PUBLIC LEADERBOARD DATA:',
        JSON.stringify(publicData, null, 2),
      );

      if (publicError) {
        throw publicError;
      }

      const validPublicRows = (
        (publicData ?? []) as PublicLeaderboardRow[]
      ).filter((row) => row.team_number !== null);

      setPublicRows(validPublicRows);

      if (admin) {
        // Use the actual 14-column admin view.
        const {
          data: adminData,
          error: adminError,
        } = await client
          .from('admin_leaderboard')
          .select(`
            team_number,
            team_name,
            match_count,
            highest_match_score,
            average_match_score,
            innovation_score,
            robot_design_score,
            core_values_score,
            robot_match_rank,
            robot_design_rank,
            innovation_rank,
            core_values_rank,
            overall_rank_sum,
            overall_rank
          `)
          .order('overall_rank', {
            ascending: true,
            nullsFirst: false,
          })
          .order('team_number', { ascending: true });

        console.log('ADMIN LEADERBOARD ERROR:', adminError);
        console.log(
          'ADMIN LEADERBOARD DATA:',
          JSON.stringify(adminData, null, 2),
        );

        if (adminError) {
          throw adminError;
        }

        const validAdminRows = (
          (adminData ?? []) as AdminLeaderboardRow[]
        )
          .filter((row) => row.team_number !== null)
          .map((row) => ({
            ...row,
            match_count: toNumberOrNull(row.match_count),
            highest_match_score: toNumberOrNull(row.highest_match_score),
            average_match_score: toNumberOrNull(row.average_match_score),
            innovation_score: toNumberOrNull(row.innovation_score),
            robot_design_score: toNumberOrNull(row.robot_design_score),
            core_values_score: toNumberOrNull(row.core_values_score),
            robot_match_rank: toNumberOrNull(row.robot_match_rank),
            robot_design_rank: toNumberOrNull(row.robot_design_rank),
            innovation_rank: toNumberOrNull(row.innovation_rank),
            core_values_rank: toNumberOrNull(row.core_values_rank),
            overall_rank_sum: toNumberOrNull(row.overall_rank_sum),
            overall_rank: toNumberOrNull(row.overall_rank),
          }));

        setAdminRows(validAdminRows);
      } else {
        setAdminRows([]);
      }
    } catch (error: unknown) {
      console.error('Error fetching leaderboard:', error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : typeof error === 'object' &&
              error !== null &&
              'message' in error
            ? String(error.message)
            : 'Unable to load the leaderboard.',
      );

      setPublicRows([]);
      setAdminRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLeaderboard();
  }, [fetchLeaderboard]);

  // Admin rows use the rank and score columns directly from Supabase.
  const adminDisplayTeams = useMemo((): DisplayTeam[] => {
    return adminRows
      .filter(
        (
          row,
        ): row is AdminLeaderboardRow & { team_number: number } =>
          row.team_number !== null,
      )
      .map((row) => {
        let rank: number | null = null;
        let score: number | null = null;
        let scoreLabel = 'Score';

        switch (selectedCategory) {
          case 'Overall Rank':
            rank = toNumberOrNull(row.overall_rank);
            score = toNumberOrNull(row.overall_rank_sum);
            scoreLabel = 'RANK SUM';
            break;

          case 'Robot Match':
            rank = toNumberOrNull(row.robot_match_rank);
            score = toNumberOrNull(row.highest_match_score);
            scoreLabel = 'HIGHEST MATCH';
            break;

          case 'Robot Design':
            rank = toNumberOrNull(row.robot_design_rank);
            score = toNumberOrNull(row.robot_design_score);
            scoreLabel = 'ROBOT DESIGN';
            break;

          case 'Innovation':
            rank = toNumberOrNull(row.innovation_rank);
            score = toNumberOrNull(row.innovation_score);
            scoreLabel = 'INNOVATION';
            break;

          case 'Core Values':
            rank = toNumberOrNull(row.core_values_rank);
            score = toNumberOrNull(row.core_values_score);
            scoreLabel = 'CORE VALUES';
            break;
        }

        return {
          teamNumber: row.team_number,
          name: row.team_name ?? '',

          rank,
          overallRank: toNumberOrNull(row.overall_rank),
          overallRankSum: toNumberOrNull(row.overall_rank_sum),

          matchCount: toNumberOrNull(row.match_count),
          highestMatchScore: toNumberOrNull(row.highest_match_score),
          averageMatchScore: toNumberOrNull(row.average_match_score),

          innovationScore: toNumberOrNull(row.innovation_score),
          robotDesignScore: toNumberOrNull(row.robot_design_score),
          coreValuesScore: toNumberOrNull(row.core_values_score),

          robotMatchRank: toNumberOrNull(row.robot_match_rank),
          robotDesignRank: toNumberOrNull(row.robot_design_rank),
          innovationRank: toNumberOrNull(row.innovation_rank),
          coreValuesRank: toNumberOrNull(row.core_values_rank),

          score,
          scoreLabel,
        };
      });
  }, [adminRows, selectedCategory]);

  // Viewer rows show only public robot-match data.
  const publicDisplayTeams = useMemo((): DisplayTeam[] => {
    return publicRows
      .filter(
        (
          row,
        ): row is PublicLeaderboardRow & { team_number: number } =>
          row.team_number !== null,
      )
      .map((row) => ({
        teamNumber: row.team_number,
        name: row.team_name ?? '',

        rank: toNumberOrNull(row.leaderboard_rank),
        overallRank: null,
        overallRankSum: null,

        matchCount: toNumberOrNull(row.match_count),
        highestMatchScore: toNumberOrNull(row.highest_match_score),
        averageMatchScore: toNumberOrNull(row.average_match_score),

        innovationScore: null,
        robotDesignScore: null,
        coreValuesScore: null,

        robotMatchRank: null,
        robotDesignRank: null,
        innovationRank: null,
        coreValuesRank: null,

        score: toNumberOrNull(row.highest_match_score),
        scoreLabel: 'HIGHEST MATCH',
      }));
  }, [publicRows]);

  const displayTeams = isAdmin
    ? adminDisplayTeams
    : publicDisplayTeams;

  const filteredTeams = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...displayTeams]
      .filter(
        (team) =>
          team.name.toLowerCase().includes(query) ||
          String(team.teamNumber).includes(query),
      )
      .sort((a, b) => {
        if (a.rank !== null && b.rank !== null && a.rank !== b.rank) {
          return a.rank - b.rank;
        }

        if (a.rank !== null && b.rank === null) return -1;
        if (a.rank === null && b.rank !== null) return 1;

        return a.teamNumber - b.teamNumber;
      });
  }, [displayTeams, searchQuery]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to home"
          onPress={onBack}
          style={styles.backButton}
        >
          <Ionicons
            name="chevron-back"
            size={23}
            color="#0071bc"
          />
        </Pressable>

        <Text style={styles.title}>Leaderboard</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Refresh leaderboard"
          onPress={() => void fetchLeaderboard()}
          style={styles.refreshButton}
        >
          <Ionicons
            name="refresh"
            size={18}
            color="#0071bc"
          />
        </Pressable>
      </View>

      <View style={styles.toolbar}>
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={17}
            color="#0071bc"
          />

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

        {isAdmin ? (
          <Pressable
            accessibilityRole="button"
            style={styles.filterButton}
            onPress={() => setFilterOpen((open) => !open)}
          >
            <Text
              numberOfLines={1}
              style={styles.filterText}
            >
              {selectedCategory}
            </Text>

            <Ionicons
              name={filterOpen ? 'chevron-up' : 'chevron-down'}
              size={12}
              color="#0071bc"
            />
          </Pressable>
        ) : null}
      </View>

      {isAdmin && filterOpen ? (
        <View style={styles.filterMenu}>
          {ADMIN_CATEGORIES.map((category) => (
            <Pressable
              key={category}
              style={styles.filterOption}
              onPress={() => {
                setSelectedCategory(category);
                setFilterOpen(false);
                setExpandedTeamNumber(null);
              }}
            >
              <Text style={styles.filterOptionText}>
                {category}
              </Text>

              {category === selectedCategory ? (
                <Ionicons
                  name="checkmark"
                  size={14}
                  color="#0071bc"
                />
              ) : null}
            </Pressable>
          ))}
        </View>
      ) : null}

      {loading ? (
        <View style={styles.statusContainer}>
          <ActivityIndicator
            size="small"
            color="#0071bc"
          />
          <Text style={styles.statusText}>
            Loading leaderboard...
          </Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>
            Could not load live leaderboard
          </Text>

          <Text style={styles.errorText}>
            {errorMessage}
          </Text>

          <Pressable
            accessibilityRole="button"
            style={styles.retryButton}
            onPress={() => void fetchLeaderboard()}
          >
            <Text style={styles.retryButtonText}>
              Try again
            </Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.teamList}
          keyboardShouldPersistTaps="handled"
        >
          {filteredTeams.map((team) => {
            const isExpanded =
              expandedTeamNumber === team.teamNumber;

            return (
              <View
                key={team.teamNumber}
                style={styles.teamCard}
              >
                <View style={styles.teamRow}>
                  <Pressable
                    accessibilityRole={isAdmin ? 'button' : undefined}
                    accessibilityLabel={
                      isAdmin
                        ? `Expand ${team.name}, team ${team.teamNumber}`
                        : undefined
                    }
                    accessibilityState={
                      isAdmin ? { expanded: isExpanded } : undefined
                    }
                    style={styles.rowMain}
                    onPress={
                      isAdmin
                        ? () =>
                            setExpandedTeamNumber(
                              isExpanded ? null : team.teamNumber,
                            )
                        : undefined
                    }
                  >
                    <Text style={styles.rank}>
                      {team.rank !== null ? `${team.rank}.` : '—'}
                    </Text>

                    <View style={styles.teamIdentity}>
                      <Text style={styles.teamNumber}>
                        {team.teamNumber}
                      </Text>

                      <Text
                        numberOfLines={1}
                        style={styles.teamName}
                      >
                        {team.name || 'TEAM NAME'}
                      </Text>
                    </View>

                    {isAdmin ? (
                      <View style={styles.rowScore}>
                        <Text style={styles.rowScoreLabel}>
                          {team.scoreLabel}
                        </Text>

                        <Text style={styles.rowScoreValue}>
                          {formatScore(team.score)}
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.publicMetrics}>
                        <View style={styles.rowScore}>
                          <Text style={styles.rowScoreLabel}>
                            HIGHEST
                          </Text>

                          <Text style={styles.rowScoreValue}>
                            {formatScore(team.highestMatchScore)}
                          </Text>
                        </View>

                        <View style={styles.rowScore}>
                          <Text style={styles.rowScoreLabel}>
                            AVERAGE
                          </Text>

                          <Text style={styles.rowScoreValue}>
                            {formatScore(team.averageMatchScore)}
                          </Text>
                        </View>
                      </View>
                    )}
                  </Pressable>

                  {isAdmin ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        isExpanded
                          ? 'Collapse details'
                          : 'Expand details'
                      }
                      onPress={() =>
                        setExpandedTeamNumber(
                          isExpanded ? null : team.teamNumber,
                        )
                      }
                      style={styles.chevronButton}
                    >
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color="#0071bc"
                      />
                    </Pressable>
                  ) : null}
                </View>

                {isAdmin && isExpanded ? (
                  <View style={styles.expandedPanel}>
                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        MATCHES
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatScore(team.matchCount)}
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        HIGHEST MATCH
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatScore(team.highestMatchScore)} pts
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        AVERAGE MATCH
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatScore(team.averageMatchScore)} pts
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        ROBOT MATCH RANK
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatRank(team.robotMatchRank)}
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        ROBOT DESIGN SCORE
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatScore(team.robotDesignScore)}
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        ROBOT DESIGN RANK
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatRank(team.robotDesignRank)}
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        INNOVATION SCORE
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatScore(team.innovationScore)}
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        INNOVATION RANK
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatRank(team.innovationRank)}
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        CORE VALUES SCORE
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatScore(team.coreValuesScore)}
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        CORE VALUES RANK
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatRank(team.coreValuesRank)}
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        OVERALL RANK SUM
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatScore(team.overallRankSum)}
                      </Text>
                    </View>

                    <View style={styles.detailCell}>
                      <Text style={styles.detailLabel}>
                        OVERALL RANK
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatRank(team.overallRank)}
                      </Text>
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}

          {filteredTeams.length === 0 ? (
            <Text style={styles.emptyMessage}>
              No teams or scores found.
            </Text>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F9F9',
    paddingTop: 12,
    paddingHorizontal: 16,
  },

  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  backButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
    marginTop: 25,
  },

  title: {
    color: '#14242C',
    fontSize: 24,
    fontWeight: '800',
    marginLeft: 8,
    flex: 1,
    paddingTop: 24,
  },

  refreshButton: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  toolbar: {
    minHeight: 48,
    borderBottomWidth: 1,
    borderBottomColor: '#B5D8E9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    marginBottom: 4,
    gap: 8,
  },

  searchContainer: {
    flex: 1,
    height: 30,
    borderWidth: 1,
    borderColor: '#0071bc',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    gap: 7,
  },

  searchInput: {
    flex: 1,
    padding: 0,
    fontSize: 14,
    color: '#20272B',
    height: 34,
  },

  filterButton: {
    width: '44%',
    height: 30,
    borderWidth: 1,
    borderColor: '#0071bc',
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },

  filterText: {
    flex: 1,
    fontSize: 13,
    color: '#0071bc',
    marginRight: 5,
  },

  filterMenu: {
    position: 'absolute',
    top: 112,
    right: 16,
    zIndex: 5,
    width: '44%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B5D8E9',
  },

  filterOption: {
    minHeight: 40,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E1EEF4',
  },

  filterOptionText: {
    color: '#0071bc',
    fontSize: 13,
  },

  teamList: {
    paddingBottom: 20,
  },

  teamCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#8EC2DF',
    backgroundColor: 'transparent',
  },

  teamRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 4,
    paddingRight: 2,
  },

  rowMain: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    gap: 8,
  },

  rank: {
    minWidth: 30,
    color: '#0086D6',
    fontSize: 18,
    fontWeight: '800',
  },

  teamIdentity: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  teamNumber: {
    color: '#080B0D',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.2,
  },

  teamName: {
    flex: 1,
    minWidth: 0,
    color: '#0086D6',
    fontSize: 13,
    fontWeight: '500',
  },

  publicMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  rowScore: {
    alignItems: 'flex-end',
    minWidth: 48,
    maxWidth: 110,
  },

  rowScoreLabel: {
    fontSize: 9,
    color: '#0071bc',
    fontWeight: '700',
    letterSpacing: 0.3,
    textAlign: 'right',
  },

  rowScoreValue: {
    fontSize: 14,
    color: '#14242C',
    fontWeight: '800',
    marginTop: 2,
  },

  chevronButton: {
    width: 30,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },

  expandedPanel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 4,
    paddingTop: 4,
    paddingBottom: 8,
    backgroundColor: 'transparent',
    borderTopWidth: 1,
    borderTopColor: '#B5D8E9',
  },

  detailCell: {
    width: '50%',
    minHeight: 48,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderColor: '#B5D8E9',
    justifyContent: 'center',
  },

  detailLabel: {
    fontSize: 10,
    color: '#0071bc',
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  detailValue: {
    fontSize: 13,
    color: '#14242C',
    fontWeight: '700',
    marginTop: 2,
  },

  emptyMessage: {
    color: '#687780',
    textAlign: 'center',
    marginTop: 28,
    fontSize: 15,
  },

  statusContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  statusText: {
    color: '#52636B',
    fontSize: 14,
  },

  errorContainer: {
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },

  errorTitle: {
    color: '#B42318',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },

  errorText: {
    color: '#52636B',
    fontSize: 13,
    textAlign: 'center',
  },

  retryButton: {
    marginTop: 8,
    backgroundColor: '#0071bc',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});