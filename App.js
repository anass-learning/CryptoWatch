import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  TextInput
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@my_favorites_ids';

export default function App() {

  // --- ÉTATS ---
  const [users, setUsers] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // 🔹 Défi 1 : Filtrage
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  // 🔹 Défi 3 : API POST
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');

  // --- CYCLE DE VIE ---
  useEffect(() => {
    loadData();
  }, []);

  // --- CHARGEMENT DONNÉES ---
  const loadData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        'https://jsonplaceholder.typicode.com/users'
      );
      setUsers(response.data);

      const storedFavs = await AsyncStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs));
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de charger les données");
    } finally {
      setIsLoading(false);
    }
  };

  // --- FAVORIS ---
  const toggleFavorite = async (userId) => {
    try {
      let newFavorites;
      if (favorites.includes(userId)) {
        newFavorites = favorites.filter(id => id !== userId);
      } else {
        newFavorites = [...favorites, userId];
      }

      setFavorites(newFavorites);
      await AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(newFavorites)
      );
    } catch (error) {
      console.error("Erreur favoris", error);
    }
  };

  // 🔹 Défi 2 : Sécurité
  const clearFavorites = async () => {
    try {
      await AsyncStorage.removeItem(FAVORITES_KEY);
      setFavorites([]);
      Alert.alert("Succès", "Favoris supprimés");
    } catch {
      Alert.alert("Erreur", "Suppression impossible");
    }
  };

  // 🔹 Défi 3 : API POST
  const addUser = async () => {
    if (!newName || !newEmail) {
      Alert.alert("Erreur", "Tous les champs sont obligatoires");
      return;
    }

    try {
      const response = await axios.post(
        'https://jsonplaceholder.typicode.com/users',
        {
          name: newName,
          email: newEmail
        }
      );

      setUsers([...users, response.data]);
      setNewName('');
      setNewEmail('');
    } catch {
      Alert.alert("Erreur", "Ajout impossible");
    }
  };

  // --- FILTRAGE ---
  const displayedUsers = showOnlyFavorites
    ? users.filter(user => favorites.includes(user.id))
    : users;

  // --- RENDER ITEM ---
  const renderItem = ({ item }) => {
    const isFav = favorites.includes(item.id);

    return (
      <View style={styles.card}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>

        <TouchableOpacity
          onPress={() => toggleFavorite(item.id)}
          style={[
            styles.favButton,
            isFav ? styles.favActive : styles.favInactive
          ]}
        >
          <Text style={styles.favText}>
            {isFav ? "★" : "☆"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  // --- RENDU PRINCIPAL ---
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Mon Répertoire API</Text>

      {/* 🔹 Défi 3 : Formulaire */}
      <View style={styles.form}>
        <TextInput
          placeholder="Nom"
          value={newName}
          onChangeText={setNewName}
          style={styles.input}
        />
        <TextInput
          placeholder="Email"
          value={newEmail}
          onChangeText={setNewEmail}
          style={styles.input}
        />
        <TouchableOpacity onPress={addUser} style={styles.addButton}>
          <Text style={styles.addText}>Ajouter utilisateur</Text>
        </TouchableOpacity>
      </View>

      {/* 🔹 Défi 1 : Filtrage */}
      <TouchableOpacity
        onPress={() => setShowOnlyFavorites(!showOnlyFavorites)}
      >
        <Text style={styles.filterText}>
          {showOnlyFavorites
            ? "Afficher tous"
            : "Afficher seulement les favoris"}
        </Text>
      </TouchableOpacity>

      {/* 🔹 Défi 2 : Sécurité */}
      <TouchableOpacity onPress={clearFavorites}>
        <Text style={styles.clearText}>Effacer tout</Text>
      </TouchableOpacity>

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" />
          <Text>Chargement...</Text>
        </View>
      ) : (
        <FlatList
          data={displayedUsers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          extraData={favorites}
        />
      )}
    </SafeAreaView>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: 40 },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },

  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: 16 },

  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  name: { fontSize: 16, fontWeight: 'bold' },
  email: { fontSize: 14, color: '#666' },

  favButton: { padding: 10, borderRadius: 20 },
  favActive: { backgroundColor: '#fff3cd' },
  favInactive: { backgroundColor: '#eee' },
  favText: { fontSize: 24, color: '#f1c40f' },

  form: { paddingHorizontal: 16, marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
    backgroundColor: '#fff',
  },

  addButton: {
    backgroundColor: '#2ecc71',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  addText: { color: '#fff', fontWeight: 'bold' },

  filterText: {
    textAlign: 'center',
    color: '#2980b9',
    marginBottom: 6,
    fontWeight: 'bold',
  },

  clearText: {
    textAlign: 'center',
    color: 'red',
    marginBottom: 10,
    fontWeight: 'bold',
  },
});
