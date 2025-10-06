import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Account, Client, Databases, Query } from "react-native-appwrite";
import { SafeAreaView } from "react-native-safe-area-context";

import { icons } from "@/constants/icons";

const PROJECT_ID = "68d90568003a3cd50f15";
const DATABASE_ID = "68de5b5f0030ac6397b9";
const COLLECTION_ID = "68e3975a002b57635222"; // ✅ Your Saved Movies collection

// ⚙️ Appwrite setup
const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject(PROJECT_ID);

const account = new Account(client);
const database = new Databases(client);

const Saved = () => {
  const [movies, setMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchSavedMovies = async () => {
      try {
        // Ensure session
        try {
          await account.get();
        } catch {
          await account.createAnonymousSession();
        }

        // ✅ Fetch all saved movies (no user filter yet)
        const res = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
          Query.orderDesc("$createdAt"),
        ]);

        setMovies(res.documents);
      } catch (error) {
        console.error("Error fetching saved movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedMovies();
  }, []);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-primary justify-center items-center">
        <ActivityIndicator size="large" color="#fff" />
      </SafeAreaView>
    );
  }

  if (movies.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-primary justify-center items-center">
        <Text className="text-light-100 text-lg font-semibold">
          No saved movies yet 🎬
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-primary">
      {/* Header */}
      <View className="px-5 py-4 flex-row justify-between items-center">
        <Text className="text-white text-xl font-bold">Saved Movies</Text>
        <TouchableOpacity onPress={router.back}>
          <Image
            source={icons.arrow}
            className="w-6 h-6 rotate-180"
            tintColor="#fff"
          />
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={movies}
        keyExtractor={(item) => item.$id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/details?id=${item.movies_id}`)}
            className="bg-dark-100 rounded-xl mb-4 overflow-hidden"
          >
            <Image
              source={{ uri: item.poster_url }} // ✅ FIXED HERE
              className="w-full h-64"
              resizeMode="cover"
            />
            <View className="p-3">
              <Text className="text-white text-lg font-semibold">
                {item.title}
              </Text>
              <Text className="text-light-200 text-sm mt-1">
                ⭐ {item.rating} • {item.release_date}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

export default Saved;
