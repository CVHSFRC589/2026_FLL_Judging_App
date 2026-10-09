import React from "react";

import { View, Text, StyleSheet, Pressable, Image } from "react-native";

import { StatusBar } from "expo-status-bar";

import { Ionicons } from "@expo/vector-icons";



const BLUE = "#0075bc";

const GOLD = "#F2D36B";

const SILVER = "#D9D9D9";

const BRONZE = "#B5763F";



// Placeholder data: swap in real team names from your rankings later.

const podium = [

  { place: 2, name: "???", color: SILVER, ring: "#9A9A9A", height: 160 },

  { place: 1, name: "???", color: GOLD, ring: "#D9A93E", height: 240 },

  { place: 3, name: "???", color: BRONZE, ring: "#8A4F26", height: 120 },

];



export default function Home({
  onBack,
  onOpenLeaderboard,
  onOpenInnovation,
  onOpenMatch,
}: {
  onBack: () => void;
  onOpenLeaderboard: () => void;
  onOpenInnovation: () => void;
  onOpenMatch: () => void;
}) {

  return (

    <View style={styles.container}>

      {/* Title */}

      <View style={styles.titleRow}>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>{"<"}</Text>
        </Pressable>

        <Text style={styles.title}>HOME</Text>

        <Ionicons name="home" size={34} color="#000" style={styles.titleIcon} />

      </View>

      <View style={styles.line} />



      {/* Innovation Judging */}

      <Pressable

        style={({ pressed }) => [styles.button, pressed && styles.pressed]}

        onPress={onOpenInnovation}

      >

        <View style={styles.iconSlot}>

          <Image

            

            style={styles.buttonIcon}

            resizeMode="contain"

          />

        </View>

        <Text style={styles.buttonText}>INNOVATION JUDGING</Text>

      </Pressable>



      {/* Match Scoring */}

      <Pressable

        style={({ pressed }) => [styles.button, pressed && styles.pressed]}

        onPress={onOpenMatch}

      >

        <View style={styles.iconSlot}>

          <Image

            

            style={styles.buttonIcon}

            resizeMode="contain"

          />

        </View>

        <Text style={styles.buttonText}>MATCH SCORING</Text>

      </Pressable>



      {/* Leaderboard header */}

      <Pressable

        style={styles.leaderboardHeader}

        onPress={onOpenLeaderboard}

      >

        <Text style={styles.leaderboardTitle}>Leaderboard</Text>

        <Ionicons name="chevron-forward" size={26} color="#555" />

      </Pressable>



      {/* Podium */}

      <View style={styles.podiumCard}>

        {podium.map((p) => (

          <View key={p.place} style={styles.podiumColumn}>

            <View style={styles.avatar}>

              <Image

                
                style={styles.avatarImage}

                resizeMode="contain"

              />

            </View>

            <View

              style={[

                styles.bar,

                { height: p.height, backgroundColor: p.color },

              ]}

            >

              <View style={[styles.rankCircle, { borderColor: p.ring }]}>

                <Text style={[styles.rankText, { color: p.ring }]}>

                  {p.place}

                </Text>

              </View>

              <Text

                style={[

                  styles.teamName,

                  p.place === 3

                    ? styles.teamNameLight

                    : { color: "#fff", textShadowColor: p.ring },

                ]}

              >

                {p.name}

              </Text>

            </View>

          </View>

        ))}

      </View>



      <StatusBar style="auto" />

    </View>

  );

}



const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: "#F5F9FA",

    padding: 25,

  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  backButton: {
    marginRight: 8,
    paddingHorizontal: 4,
  },
  backButtonText: {
    color: "#0075bc",
    fontSize: 28,
    fontWeight: "700",
  },

  title: {

    fontSize: 40,

    fontFamily: "Koulen",

    color: "#000",

  },

  titleIcon: {

    marginLeft: 8,

    marginBottom: 4,

  },

  line: {

    width: "100%",

    height: 2,

    backgroundColor: "#000",

    marginBottom: 20,

    borderRadius: 5,

  },



  // Buttons

  button: {

    width: "100%",

    height: 90,

    backgroundColor: "#0075bc",

    borderRadius: 10,

    flexDirection: "row",

    alignItems: "center",

    paddingHorizontal: 15,

    marginBottom: 15,

    shadowColor: "#000",

    shadowOffset: { width: 0, height: 3 },

    shadowOpacity: 0.25,

    shadowRadius: 4,

    elevation: 5,

  },

  pressed: {

    opacity: 0.85,

  },

  iconSlot: {

    width: 70,

    alignItems: "center",

    justifyContent: "center",

  },

  buttonIcon: {

    width: 56,

    height: 56,

  },

  buttonText: {

    flex: 1,

    textAlign: "center",

    fontFamily: "InterBold",

    color: "#fff",

    fontSize: 20,

  },



  // Leaderboard

  leaderboardHeader: {

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    marginTop: 10,

    marginBottom: 10,

    paddingHorizontal: 5,

    fontSize: 10,

  },

  leaderboardTitle: {

    fontSize: 28,

    fontWeight: "700",

    color: "#0075bc",

  },

  podiumCard: {

    flexDirection: "row",

    alignItems: "flex-end",

    justifyContent: "space-evenly",

    backgroundColor: "#0075bc",

    borderRadius: 14,

    paddingTop: 20,

    overflow: "hidden",

  },

  podiumColumn: {

    width: "28%",

    alignItems: "center",

  },

  avatar: {

    width: 64,

    height: 64,

    borderRadius: 32,

    backgroundColor: "#fff",

    alignItems: "center",

    justifyContent: "center",

    marginBottom: 8,

  },

  avatarImage: {

    width: 46,

    height: 46,

  },

  bar: {

    width: "100%",

    borderTopLeftRadius: 8,

    borderTopRightRadius: 8,

    alignItems: "center",

    paddingTop: 14,

  },

  rankCircle: {

    width: 50,

    height: 50,

    borderRadius: 25,

    borderWidth: 3,

    backgroundColor: "#fff",

    alignItems: "center",

    justifyContent: "center",

    marginBottom: 8,

  },

  rankText: {

    fontSize: 22,

    fontWeight: "700",

  },

  teamName: {
    fontSize: 24,
    fontFamily: "Koulen",

    textShadowOffset: { width: 0, height: 0 },

    textShadowRadius: 3,

  },

  teamNameLight: {

    color: "#fff",

  },

});