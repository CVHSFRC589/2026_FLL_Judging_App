import React, { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Image, ActivityIndicator } from "react-native";
import { inputStyles } from "../../styles/common";
//import BackButton from '../../../backButton';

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

const Leaderboard = ({ onBack }: { onBack: () => void }) => {
  const [showLeaderboard] = useState<boolean>(true);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedValue, setSelectedValue] = useState<string>("Ranking");
  const [sortField, setSortField] = useState<keyof Team | 'opr' | 'dpr' | 'rank'>("rank");
  //const [tbaRankings, setTbaRankings] = useState<TBARankings | null>(null);
  //const [tbaOPRs, setTbaOPRs] = useState<TBAOPRs | null>(null);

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

  
  
  const updateSorting = (label: string, value: keyof Team | 'opr' | 'dpr' | 'rank') => {
    setSelectedValue(label);
    setSortField(value);
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.backButton}
          onPress={onBack}
        >
          <Text style={styles.backButtonText}>&lt;</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Leaderboard</Text>
      </View>
      
      <View style={styles.navigationBar}>
        <View style={[inputStyles.inputContainer, { width: '48%', height: 35 }]}>
          <TextInput
            style={[inputStyles.inputInContainer, { fontSize: 11.5, marginTop: 5 }]}
            placeholder="Search Team"
            //onChangeText={handleSearch}
            maxLength={5}
            //value={searchQuery}
          />
          <Image
            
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingHorizontal: 15,
    paddingTop: 40,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  backButton: {
    width: 40,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  backButtonText: {
    color: '#0071bc',
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 38,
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