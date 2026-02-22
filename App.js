import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Alert,
  ScrollView,
} from 'react-native';

export default function App() {
  const [workouts, setWorkouts] = useState([]);

  // Form state
  const [exercise, setExercise] = useState('');
  const [minutes, setMinutes] = useState('');
  const [calories, setCalories] = useState('');

  const WEEKLY_GOAL_MINUTES = 300; // You can change this

  const addWorkout = () => {
    if (!exercise.trim() || !minutes.trim() || !calories.trim()) {
      Alert.alert('Incomplete', 'Please fill in all fields.');
      return;
    }

    const minVal = parseInt(minutes, 10);
    const calVal = parseInt(calories, 10);

    if (isNaN(minVal) || isNaN(calVal) || minVal <= 0 || calVal < 0) {
      Alert.alert('Invalid', 'Minutes and calories must be valid numbers > 0.');
      return;
    }

    const newEntry = {
      id: Date.now().toString(),
      exercise: exercise.trim(),
      minutes: minVal,
      calories: calVal,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      timestamp: Date.now(), // for future weekly filtering
    };

    setWorkouts([newEntry, ...workouts]);
    setExercise('');
    setMinutes('');
    setCalories('');
    Alert.alert('Added', 'Workout logged successfully!');
  };

  const deleteWorkout = (id) => {
    Alert.alert(
      'Delete',
      'Remove this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setWorkouts(workouts.filter((w) => w.id !== id));
          },
        },
      ]
    );
  };

  // Totals
  const totalWorkouts = workouts.length;
  const totalMinutes = workouts.reduce((sum, w) => sum + w.minutes, 0);
  const totalCalories = workouts.reduce((sum, w) => sum + w.calories, 0);

  // Weekly progress (simple: last 7 days)
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyMinutes = workouts
    .filter((w) => w.timestamp >= oneWeekAgo)
    .reduce((sum, w) => sum + w.minutes, 0);

  const progressPercent = Math.min((weeklyMinutes / WEEKLY_GOAL_MINUTES) * 100, 100);
  const progressColor =
    progressPercent >= 80 ? '#28a745' : progressPercent >= 50 ? '#ffc107' : '#dc3545';

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Fitness Tracker</Text>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Log Form */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Log Workout</Text>

          <Text style={styles.label}>Exercise</Text>
          <TextInput
            style={styles.input}
            value={exercise}
            onChangeText={setExercise}
            placeholder="Running, Yoga, Gym..."
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Minutes</Text>
          <TextInput
            style={styles.input}
            value={minutes}
            onChangeText={setMinutes}
            keyboardType="numeric"
            placeholder="45"
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Calories</Text>
          <TextInput
            style={styles.input}
            value={calories}
            onChangeText={setCalories}
            keyboardType="numeric"
            placeholder="320"
            placeholderTextColor="#999"
          />

          <TouchableOpacity style={styles.addBtn} onPress={addWorkout}>
            <Text style={styles.btnText}>Log Workout</Text>
          </TouchableOpacity>
        </View>

        {/* Weekly Progress Bar */}
        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Weekly Progress</Text>
          <Text style={styles.progressText}>
            {weeklyMinutes} / {WEEKLY_GOAL_MINUTES} minutes
          </Text>

          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercent}%`, backgroundColor: progressColor },
              ]}
            />
          </View>

          <Text style={[styles.progressStatus, { color: progressColor }]}>
            {progressPercent >= 100
              ? 'Goal achieved! 🎉'
              : progressPercent >= 75
              ? 'Almost there!'
              : progressPercent >= 50
              ? 'Halfway!'
              : 'Keep going!'}
          </Text>
        </View>

        {/* Overall Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Overall Stats</Text>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{totalWorkouts}</Text>
              <Text style={styles.statLabel}>Workouts</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{totalMinutes}</Text>
              <Text style={styles.statLabel}>Minutes</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{totalCalories}</Text>
              <Text style={styles.statLabel}>Calories</Text>
            </View>
          </View>
        </View>

        {/* Workout List */}
        <Text style={styles.listHeader}>
          Logged Workouts {workouts.length > 0 ? `(${workouts.length})` : ''}
        </Text>

        <FlatList
          data={workouts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.entryCard}>
              <View style={styles.entryInfo}>
                <Text style={styles.entryTitle}>{item.exercise}</Text>
                <Text style={styles.entryDate}>{item.date}</Text>
                <Text style={styles.entryStats}>
                  {item.minutes} min • {item.calories} kcal
                </Text>
              </View>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => deleteWorkout(item.id)}
              >
                <Text style={styles.deleteBtnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyMessage}>
              No workouts logged yet. Start moving!
            </Text>
          }
          scrollEnabled={false}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1e3a5f',
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e3a5f',
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
    color: '#444',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d0d7e0',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafcff',
    marginBottom: 16,
  },
  addBtn: {
    backgroundColor: '#28a745',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  btnText: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
  },
  progressCard: {
    backgroundColor: '#fff3e0',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
  },
  progressText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#d35400',
    textAlign: 'center',
    marginBottom: 12,
  },
  progressBarContainer: {
    height: 20,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
  },
  progressStatus: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: '#e9f3ff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007bff',
  },
  statLabel: {
    fontSize: 14,
    color: '#555',
    marginTop: 4,
  },
  listHeader: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  entryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  entryInfo: {
    flex: 1,
  },
  entryTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#222',
  },
  entryDate: {
    fontSize: 13,
    color: '#777',
    marginTop: 2,
  },
  entryStats: {
    fontSize: 15,
    color: '#555',
    marginTop: 4,
  },
  deleteBtn: {
    backgroundColor: '#dc3545',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  deleteBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyMessage: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginTop: 40,
    fontStyle: 'italic',
  },
});