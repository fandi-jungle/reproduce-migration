/**
 * RxDB Migration Reproduction
 *
 * Reproduces the migration issue from PointOfSales bill_design schema.
 *
 * Steps:
 * 1. "Create DB v0" - Creates database with schema v0, inserts 3 documents
 * 2. "Close DB" - Closes the database connection
 * 3. "Open DB v1 (Migrate)" - Reopens with schema v1, triggers migration 0→1
 * 4. "Remove DB" - Deletes database entirely (for reset)
 */
import 'react-native-get-random-values';

import React, {useState, useCallback} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  createWithV0,
  destroyDb,
  loadData,
  loadSqliteTables,
  openWithV1,
  removeDb,
} from './src/rxdb/database';

function App(): React.JSX.Element {
  const [logs, setLogs] = useState<string[]>([
    'Ready. Press a button to start.',
  ]);

  const addLogs = useCallback((newLogs: string[]) => {
    setLogs(prev => [...prev, '', '---', ...newLogs]);
  }, []);

  const handleCreateV0 = useCallback(async () => {
    addLogs(['▶ Creating DB with schema v0...']);
    const result = await createWithV0();
    addLogs(result);
  }, [addLogs]);

  const handleCloseDb = useCallback(async () => {
    addLogs(['▶ Closing DB...']);
    const result = await destroyDb();
    addLogs(result);
  }, [addLogs]);

  const handleOpenV1 = useCallback(async () => {
    addLogs(['▶ Opening DB with schema v1 (migration 0→1)...']);
    const result = await openWithV1();
    addLogs(result);
  }, [addLogs]);

  const handleLoadData = useCallback(async () => {
    addLogs(['▶ Loading data from RxDB...']);
    const result = await loadData();
    addLogs(result);
  }, [addLogs]);

  const handleRemoveDb = useCallback(async () => {
    addLogs(['▶ Removing DB...']);
    const result = await removeDb();
    addLogs(result);
  }, [addLogs]);

  const handleLoadSqlite = useCallback(async () => {
    addLogs(['▶ Loading SQLite tables...']);
    const result = await loadSqliteTables();
    addLogs(result);
  }, [addLogs]);

  const handleClearLogs = useCallback(() => {
    setLogs(['Logs cleared.']);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>RxDB Migration Test</Text>
      <Text style={styles.subtitle}>bill_design v0 → v1</Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.btn, styles.btnBlue]}
          onPress={handleCreateV0}>
          <Text style={styles.btnText}>1. Create DB v0</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnOrange]}
          onPress={handleCloseDb}>
          <Text style={styles.btnText}>2. Close DB</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.btn, styles.btnGreen]}
          onPress={handleOpenV1}>
          <Text style={styles.btnText}>3. Open v1 (Migrate)</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnRed]}
          onPress={handleRemoveDb}>
          <Text style={styles.btnText}>4. Remove DB</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.btn, styles.btnPurple]}
          onPress={handleLoadData}>
          <Text style={styles.btnText}>Load Data</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnTeal]}
          onPress={handleLoadSqlite}>
          <Text style={styles.btnText}>SQLite Tables</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.btn, styles.btnGray]}
          onPress={handleClearLogs}>
          <Text style={styles.btnText}>Clear Logs</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.logContainer}
        contentContainerStyle={{paddingBottom: 24}}>
        {logs.map((log, i) => (
          <Text
            key={i}
            style={[
              styles.logText,
              log.startsWith('✅') && styles.logSuccess,
              log.startsWith('❌') && styles.logError,
              log === '---' && styles.logDivider,
            ]}>
            {log}
          </Text>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 14,
    color: '#aaa',
    textAlign: 'center',
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnBlue: {backgroundColor: '#0066cc'},
  btnOrange: {backgroundColor: '#cc6600'},
  btnGreen: {backgroundColor: '#00994d'},
  btnRed: {backgroundColor: '#cc3333'},
  btnPurple: {backgroundColor: '#7b2d8e'},
  btnTeal: {backgroundColor: '#008080'},
  btnGray: {backgroundColor: '#555'},
  btnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  logContainer: {
    flex: 1,
    backgroundColor: '#0d0d1a',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 32,
    borderRadius: 8,
    padding: 12,
    paddingBottom: 40,
  },
  logText: {
    color: '#ccc',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  logSuccess: {color: '#4caf50'},
  logError: {color: '#f44336'},
  logDivider: {
    color: '#333',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
});

export default App;
