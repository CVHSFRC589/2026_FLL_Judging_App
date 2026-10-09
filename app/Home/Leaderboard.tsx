import React, { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Image, ActivityIndicator } from "react-native";
import { inputStyles } from "@/styles/comm
import LeaderboardView from '../../../../components/RobotLeaderboard'; 
import AppCache from "@/data/cache";
import BackButton from '../../../backButton';

interface Team {
  team_number: number;
  nickname: string;
  city: string | null;
  state_prov: string | null;
  country: string | null;
  regional_code: string;
  has_pit_data: boolean;
  vision_system: string | null;
  drivetrain_type: string | null;
  fuel_capacity: string | null;
  ground_intake: boolean | null;
  outpost_intake: boolean | null;
  can_climb_l1: boolean | null;
  can_climb_l2: boolean | null;
  can_climb_l3: boolean | null;
  pit_no_climb: boolean | null;
  can_bump: boolean | null;
  can_trench: boolean | null;
  robot_photo_url: string | null;
  pit_comments: string | null;
  matches_scouted: number;
  avg_total_fuel_scored: number;
  avg_total_fuel_passed: number;
  avg_auto_fuel: number;
  avg_tele_fuel: number;
  climb_success_rate: number;
  auto_l1_accuracy: number | null;
  tele_l1_accuracy: number | null;
  tele_l2_accuracy: number | null;
  tele_l3_accuracy: number | null;
  avg_driver_rating: number;
  last_updated: string;
}

const Leaderboard = () => { 
  const [showLeaderboard] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [teams, setTeams] = useState<Team[]>([]);
  const [filtered, setFiltered] = useState<Team[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedValue, setSelectedValue] = useState<string>("R

  const [items] = useState<{ label: string; value: keyof Team | 'opr' | 'dpr' | 'rank' }[]>([
    { label: "Ranking", value: "rank" },
    { label: "Numerical Order", value: "team_number" },
    { label: "Average Tele Fuel", value: "avg_tele_fuel" },
    { label: "Average Auto Fuel", value: "avg_auto_fuel" },
    { label: "Average Fuel Scored", value: "avg_total_fuel_scored" },
    { label: "Average Fuel Passed", value: "avg_total_fuel_passed" },
    { label: "Climb Accuracy", value: "climb_success_rate" },
    { label: "Offensive Power Rating", value: "opr" },
    { label: "Defensive Power Rating", value: "dpr" },
  ]);

  return (
    <View style={styles.container}>
      <BackButton buttonName="Home Page" />
      <Text style={styles.title}>Leaderboard</Text>
      
      <View style={styles.navigationBar}>
        <View style={[inputStyles.inputContainer, { width: '48%', height: 35 }]}>
          <TextInput
            style={[inputStyles.inputInContainer, {fontSize: 11.5} , {marginTop: 5}]}
            placeholder="Search Team"
            onChangeText={handleSearch}
            maxLength={5}
            value={searchQuery}
          />
          <Image
            source={require('../../../../assets/images/search.png')}
            style={styles.icon}
          />
        </View>
        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.selectedText}>{selectedValue} {''}</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {items.map(({ label, value }) => (
              <TouchableOpacity
                style={styles.modalItem}
                key={value}
                onPress={() => updateSorting(label, value)}
              >
                <Text style={[
                  styles.modalItemText,
                  selectedValue === label && styles.modalItemTextActive
                ]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.modalCloseButton}
            >
              <Text style={styles.buttonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {loading ? (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#0071bc" />
          <Text style={{ marginTop: 10 }}>Loading teams from The Blue Alliance...</Text>
          <Text style={{ marginTop: 5, fontSize: 12, color: '#666' }}>Event: {regionalCode}</Text>
        </View>
      ) : errorMessage ? (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text style={{ color: '#ff0000', textAlign: 'center', marginBottom: 10 }}>
            {errorMessage}
          </Text>
          <Text style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
            Event code: {regionalCode}
          </Text>
          <Text style={{ fontSize: 12, color: '#666', textAlign: 'center', marginTop: 10 }}>
            Make sure the event exists in The Blue Alliance and the event key is correct.
          </Text>
        </View>
      ) : (
        <LeaderboardView 
          sortedStats={filtered} 
          showLeaderboard={showLeaderboard}
          isLoading={loading}
          tbaRankings={tbaRankings}
          tbaOPRs={tbaOPRs}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingHorizontal: 25,
    paddingTop: 25,
    paddingBottom: 0,
  },
  buttonText: {
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: 0.25,
    color: 'white',
    fontFamily: 'InterBold',
  },
  dropdownButton: {
    backgroundColor: "#0071bc",
    borderRadius: 10,
    width: '48%',
    height: 35,
    justifyContent: 'center',
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    backgroundColor: "#fff",
    width: "70%",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  title: {
    fontFamily: 'Koulen',
    fontSize: 45,
    alignSelf: 'flex-start',
    marginTop: "-5%",
    marginBottom: "-7%",
  },
  modalItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  modalItemText: {
    fontSize: 18,
    textAlign: "center",
    fontFamily: 'Inter',
    paddingVertical: 5,
  },
  modalItemTextActive: {
    color: '#0071bc',
    fontWeight: 'bold',
  },
  modalCloseButton: {
    marginTop: 20,
    backgroundColor: "#0071bc",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  selectedText: {
    fontSize: 12,
    color: 'white',
    fontFamily: 'InterBold',
  },
  navigationBar: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: '-10%',
    marginRight: '-10%',
    paddingHorizontal: '10%',
    paddingVertical: 10,
    borderColor: '#0071bc',
    borderTopWidth: 3,
    borderBottomWidth: 3,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    flexDirection: 'row',
    marginTop: 20,
  },
  icon: {
    width: 25,
    height: 25,
    marginLeft: 8,
  },
  imagebox: {
    borderRadius: 10,
    borderWidth: 0,
    borderColor: 'transparent',
    height: 35,
    width: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Leaderboard;
