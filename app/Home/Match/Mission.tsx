import React, { useEffect } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFonts } from 'expo-font';
import * as ScreenOrientation from 'expo-screen-orientation';
import { MAX_SEEDS_M14, MatchReport, envBonusAllowed, normalizeReport } from '../../../lib/matchReport';

const Mission_1 = require('../../../assets/Mission_1.png');
const Mission_2 = require('../../../assets/Mission_2.png');
const Mission_3 = require('../../../assets/Mission_3.png');
const Mission_4 = require('../../../assets/Mission_4.png');
const Mission_5 = require('../../../assets/Mission_5.png');
const Mission_6 = require('../../../assets/Mission_6.png');
const Mission_7 = require('../../../assets/Mission_7.png');
const Mission_8 = require('../../../assets/Mission_8.png');
const Mission_9 = require('../../../assets/Mission_9.png');
const Mission_10 = require('../../../assets/Mission_10.png');
const Mission_11 = require('../../../assets/Mission_11.png');
const Mission_12 = require('../../../assets/Mission_12.png');
const Mission_13 = require('../../../assets/Mission_13.png');
const Mission_14 = require('../../../assets/Mission_14.png');
const Mission_15 = require('../../../assets/Mission_15.png');
const BLUE = '#0071BC';
const INK = '#000';
const MISSION_IMAGES: Record<number, number> = {
    1: Mission_1,   2: Mission_2,   3: Mission_3,
    4: Mission_4,   5: Mission_5,   6: Mission_6,
    7: Mission_7,   8: Mission_8,   9: Mission_9,
    10: Mission_10, 11: Mission_11, 12: Mission_12,
    13: Mission_13, 14: Mission_14, 15: Mission_15,
};

type NumKey = { [K in keyof MatchReport]: MatchReport[K] extends number ? K : never }[keyof MatchReport];
type BoolKey = { [K in keyof MatchReport]: MatchReport[K] extends boolean ? K : never }[keyof MatchReport];

type Control =
    | { kind: 'ladder'; field: NumKey; steps: string[]; capBy?: NumKey }
    | { kind: 'choice'; field: NumKey; options: string[]; optionEnabled?: (r: MatchReport, i: number) => boolean }
    | { kind: 'flag'; field: BoolKey; label: string; enabled?: (r: MatchReport) => boolean };

const numbered = (count: number, text: (n: number) => string) =>
    Array.from({ length: count }, (_, i) => text(i + 1));

const MISSIONS: Record<number, { title: string; controls: Control[] }> = {
    1: {
        title: 'Drone Survey',
        controls: [{
            kind: 'ladder', field: 'mission_01',
            steps: [
                'Drone is no longer touching the mat',
                'Bonus: and the LiDAR map is completely flipped over, with the scan marker at least partly in the survey area',
            ],
        }],
    },
    2: {
        title: 'Exploding Seeds',
        controls: [{
            kind: 'ladder', field: 'mission_02',
            steps: numbered(3, (n) => `Seed ${n} is no longer touching the stalk`),
        }],
    },
    3: {
        title: 'Flip the Rock',
        controls: [{
            kind: 'ladder', field: 'mission_03',
            steps: [
                'The research flag is down',
                'Bonus: and the rock has been returned to its original starting position',
            ],
        }],
    },
    4: {
        title: 'Lucky Leaves',
        controls: [
            {
                kind: 'ladder', field: 'mission_04_leaves',
                steps: [
                    'One leaf is completely removed, no longer touching the nest',
                    'Bonus: and the second leaf is completely removed, no longer touching the nest, with the katydid in its original starting position',
                ],
            },
            {
                kind: 'flag', field: 'mission_04_katydid_removed',
                label: 'The katydid was completely removed from the nest at any time',
                enabled: (r) => r.mission_04_leaves === 2,
            },
        ],
    },
    5: {
        title: 'Reaching Roots',
        controls: [
            {
                kind: 'choice', field: 'mission_05',
                options: ['The plant root is partially extended', 'The plant root is completely extended'],
            },
            {
                kind: 'flag', field: 'mission_05_connection',
                label: "Second connection bonus: and the opposing team's mycelium and your plant root are both fully extended",
                enabled: (r) => r.mission_05 === 2,
            },
        ],
    },
    6: {
        title: 'Leafcutter Frenzy',
        controls: [{
            kind: 'ladder', field: 'mission_06',
            steps: numbered(4, (n) => `Leaf fragment ${n} is contained within the nest, and the ant is touching the nest`),
        }],
    },
    7: {
        title: 'Humongous Fungus',
        controls: [{
            kind: 'ladder', field: 'mission_07',
            steps: [
                'The mycelium is completely extended',
                "Bonus: and your mycelium and the opposing team's plant root are both fully extended",
            ],
        }],
    },
    8: {
        title: 'Tangled',
        controls: [{ kind: 'flag', field: 'mission_08', label: 'The vine is touching the mat' }],
    },
    9: {
        title: 'Research Platform',
        controls: [
            { kind: 'flag', field: 'mission_09_platform_raised', label: 'The research platform is raised' },
            { kind: 'flag', field: 'mission_09_camera_deployed', label: 'The camera trap is deployed' },
            { kind: 'flag', field: 'mission_09_seed_removed', label: 'The seed is no longer touching the tree' },
        ],
    },
    10: {
        title: 'Fragile Microhabitats',
        controls: [
            { kind: 'flag', field: 'mission_10_spider_intact', label: 'The spider habitat is in its original starting position' },
            { kind: 'flag', field: 'mission_10_snail_intact', label: 'The snail habitat is in its original starting position' },
        ],
    },
    11: {
        title: 'Window to the Past',
        controls: [{ kind: 'flag', field: 'mission_11', label: 'The root cover is down, touching the mat' }],
    },
    12: {
        title: 'Forest Elder',
        controls: [
            { kind: 'flag', field: 'mission_12_cane_raised', label: 'The cane is completely raised, touching the tree' },
            { kind: 'flag', field: 'mission_12_support_tie', label: 'The support tie is around the post' },
        ],
    },
    13: {
        title: 'Keystone Species',
        controls: [{
            kind: 'flag', field: 'mission_13',
            label: "Your team's keystone species is on the restoration platform, and the young trees are raised",
        }],
    },
    14: {
        title: 'Seeds of Renewal',
        controls: [
            {
                kind: 'ladder', field: 'mission_14_contained',
                steps: numbered(MAX_SEEDS_M14, (n) => `Seed ${n} is contained within the replantation station`),
            },
            {
                kind: 'ladder', field: 'mission_14_touching_mat', capBy: 'mission_14_contained',
                steps: numbered(MAX_SEEDS_M14, (n) => `Bonus: and seed ${n} is touching the mat`),
            },
        ],
    },
    15: {
        title: 'Biocentric Architecture',
        controls: [
            { kind: 'flag', field: 'mission_15_nesting_canopy', label: 'The nesting canopy is raised' },
            { kind: 'flag', field: 'mission_15_garden_skylight', label: 'The garden skylight is completely in' },
            { kind: 'flag', field: 'mission_15_compost_hatch', label: 'The compost hatch is completely opened, touching the mat' },
            {
                kind: 'choice', field: 'mission_15_env_bonus',
                options: [
                    'Environmental Bonus, Mine dock: the nesting canopy is done',
                    'Environmental Bonus, City dock: the garden skylight is done',
                    'Environmental Bonus, Farm dock: the compost hatch is done',
                ],
                optionEnabled: (r, i) => envBonusAllowed(r, i + 1),
            },
        ],
    },
};

const parseMissionIds = (id: string): number[] => {
    const [a, b] = id.split('~').map(Number);
    const ids = !b ? [a] : Array.from({ length: b - a + 1 }, (_, i) => a + i);
    return ids.filter((n) => MISSIONS[n]);
};

interface CheckRowProps {
    label: string;
    checked: boolean;
    disabled?: boolean;
    onPress: () => void;
}

const CheckRow: React.FC<CheckRowProps> = ({ label, checked, disabled, onPress }) => (
    <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked, disabled: !!disabled }}
        onPress={onPress}
        disabled={disabled}
        style={[styles.row, disabled && styles.rowDisabled]}
    >
        <View style={[styles.box, checked && styles.boxChecked]}>
            {checked && <View style={styles.check} />}
        </View>
        <Text style={styles.rowText}>{label}</Text>
    </Pressable>
);

interface MissionProps {
    missionId: string;
    report: MatchReport;
    onChange: (next: MatchReport) => void;
    onBack: () => void;
}

const Mission: React.FC<MissionProps> = ({ missionId, report, onChange, onBack }) => {
    const [fontsLoaded] = useFonts({
        Koulen: require('../../../assets/Koulen-Regular.ttf'),
        InterBold: require('../../../assets/Inter_18pt-Bold.ttf'),
    });

    useEffect(() => {
        ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        return () => {
            ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
        };
    }, []);

    const set = (patch: Partial<MatchReport>) => onChange(normalizeReport({ ...report, ...patch }));

    const renderControl = (c: Control, key: string) => {
        switch (c.kind) {
            case 'ladder': {
                const value = report[c.field];
                const cap = c.capBy ? report[c.capBy] : Infinity;
                return (
                    <React.Fragment key={key}>
                        {c.steps.map((label, i) => (
                            <CheckRow
                                key={`${key}-${i}`}
                                label={label}
                                checked={value > i}
                                disabled={i >= cap}
                                onPress={() => set({ [c.field]: value > i ? i : i + 1 } as Partial<MatchReport>)}
                            />
                        ))}
                    </React.Fragment>
                );
            }
            case 'choice': {
                const value = report[c.field];
                return (
                    <React.Fragment key={key}>
                        {c.options.map((label, i) => (
                            <CheckRow
                                key={`${key}-${i}`}
                                label={label}
                                checked={value === i + 1}
                                disabled={c.optionEnabled ? !c.optionEnabled(report, i) : false}
                                onPress={() => set({ [c.field]: value === i + 1 ? 0 : i + 1 } as Partial<MatchReport>)}
                            />
                        ))}
                    </React.Fragment>
                );
            }
            case 'flag':
                return (
                    <CheckRow
                        key={key}
                        label={c.label}
                        checked={report[c.field]}
                        disabled={c.enabled ? !c.enabled(report) : false}
                        onPress={() => set({ [c.field]: !report[c.field] } as Partial<MatchReport>)}
                    />
                );
        }
    };

    if (!fontsLoaded) {
        return <View style={styles.container}><Text>Loading...</Text></View>;
    }

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backText}>{'<'}</Text>
                </Pressable>

{parseMissionIds(missionId).map((n, index) => (
    <View key={n}>
        <View style={styles.headerRow}>
            {/* Left container: titles */}
            <View style={styles.title}>
                {index === 0 && <Text style={styles.title}>MATCH JUDGING</Text>}
                <Text style={styles.subtitle}>Mission {n}: {MISSIONS[n].title}</Text>
            </View>

            {/* Right container: image */}
            <View style={styles.missionImage}>
                <Image
                    source={MISSION_IMAGES[n]}
                    style={styles.missionImage}
                    resizeMode="cover"
                />
            </View>
        </View>

        <View style={styles.divider} />
        {MISSIONS[n].controls.map((c, i) => renderControl(c, `${n}-${i}`))}
    </View>
))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        paddingHorizontal: '7%',
        paddingVertical: '2%',
    },
    backButton: {
        alignSelf: 'flex-start',
        marginRight: '5%',
        marginBottom: '-2%',
    },
    backText: {
        color: '#000',
        fontSize: 40,
        fontWeight: 'bold',
    },
    title: {
        fontFamily: 'Koulen',
        fontSize: 52,
        letterSpacing: 1.5,
        color: INK,
    },
    subtitle: {
        fontFamily: 'InterBold',
        fontSize: 28,
        color: BLUE,
    },
    divider: {
        height: 3,
        backgroundColor: '#000',
        marginTop: 10,
        marginBottom: 20,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 24,
        marginBottom: 15,
    },
    rowDisabled: {
        opacity: 0.35,
    },
    box: {
        width: 45,
        height: 45,
        borderRadius: 10,
        borderWidth: 6,
        borderColor: BLUE,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 22,
    },
    boxChecked: {
        backgroundColor: BLUE,
    },
    check: {
        width: 12,
        height: 22,
        borderRightWidth: 5,
        borderBottomWidth: 5,
        borderColor: '#fff',
        transform: [{ rotate: '45deg' }],
        marginTop: -4,
    },
    rowText: {
        flex: 1,
        fontFamily: 'InterBold',
        fontSize: 25,
        lineHeight: 26,
        color: INK,
    },
    headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
},
missionImage: {
    width: 175,
    height: 150,
    borderRadius: 15,
},
});

export default Mission;