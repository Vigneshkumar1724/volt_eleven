import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeTab() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Dream11 Clone</Text>
        <TouchableOpacity style={styles.walletButton}>
          <Text style={styles.walletText}>💰 ₹1000</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Upcoming Matches</Text>

        <TouchableOpacity style={styles.matchCard}>
          <LinearGradient colors={['#1a1a24', '#2a2a35']} style={styles.cardGradient}>
            <Text style={styles.seriesName}>TATA IPL 2026</Text>
            <View style={styles.teamsRow}>
              <View style={styles.team}><Text style={styles.teamName}>CSK</Text></View>
              <View style={styles.vsContainer}><Text style={styles.vsText}>3h 45m</Text></View>
              <View style={styles.team}><Text style={styles.teamName}>MI</Text></View>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.footerText}>Prize Pool: ₹10 Crores</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2' },
  header: { backgroundColor: '#C8102E', flexDirection: 'row', justifyContent: 'space-between', padding: 16, paddingTop: 50, alignItems: 'center' },
  logo: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  walletButton: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  walletText: { color: '#fff', fontWeight: 'bold' },
  scrollContent: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, color: '#333' },
  matchCard: { borderRadius: 12, overflow: 'hidden', elevation: 5, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  cardGradient: { padding: 16 },
  seriesName: { color: '#aaa', fontSize: 12, marginBottom: 16, fontWeight: '600' },
  teamsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  team: { alignItems: 'center' },
  teamName: { color: '#fff', fontSize: 26, fontWeight: '900' },
  vsContainer: { backgroundColor: 'rgba(255, 255, 255, 0.9)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  vsText: { color: '#C8102E', fontWeight: '800', fontSize: 12 },
  cardFooter: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 12 },
  footerText: { color: '#4ade80', fontWeight: '700' }
});
