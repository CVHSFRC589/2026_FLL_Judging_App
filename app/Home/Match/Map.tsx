import React, { useEffect } from 'react';
import { Image, Pressable, StatusBar, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';

const MAP_SOURCE = require('../../../assets/2026_fll_map.png');

const REF_W = 1640;
const REF_H = 926;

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

interface MapProps {
    onBack: () => void;
    onSelectMission: (missionId: string) => void;
}

const MapScreen: React.FC<MapProps> = ({ onBack, onSelectMission }) => {
    const { width, height } = useWindowDimensions();

    useEffect(() => {
        ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        return () => {
            ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
        };
    }, []);

    const asset = Image.resolveAssetSource(MAP_SOURCE);
    const aspect = asset.width / asset.height;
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

            <Pressable accessibilityRole="button" style={styles.backButton} onPress={onBack}>
                <Text style={styles.backText}>{'<'}</Text>
            </Pressable>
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
    boxPressed: {
        backgroundColor: '#DCE8F7',
    },
    boxText: {
        color: BLUE,
        fontWeight: '800',
        textAlign: 'center',
    },
    backButton: {
        position: 'absolute',
        bottom: 10,
        left: 10,
        paddingHorizontal: 10,
        borderRadius: 8,
    },
    backText: {
        color: '#000',
        fontSize: 40,
        fontWeight: 'bold',
    },
});

export default MapScreen;