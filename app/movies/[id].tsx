import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { icons } from "@/constants/icons";
import { fetchMovieDetails } from "@/services/api";
import { initSession, saveMovie } from "@/services/appwrite"; // ✅ Import Appwrite
import useFetch from "@/services/useFetch";

interface MovieInfoProps {
  label: string;
  value?: string | number | null;
}

const MovieInfo = ({ label, value }: MovieInfoProps) => (
  <View className="flex-col items-start justify-center mt-5">
    <Text className="text-light-200 font-normal text-sm">{label}</Text>
    <Text className="text-light-100 font-bold text-sm mt-2">
      {value || "N/A"}
    </Text>
  </View>
);

const Details = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const { data: movie, loading } = useFetch(() =>
    fetchMovieDetails(id as string)
  );

  // ✅ Initialize Appwrite session once
  useEffect(() => {
    initSession();
  }, []);

  // ✅ Handle save movie
  const handleSaveMovie = async () => {
    if (!movie) return;
    try {
      await saveMovie(movie);

      Toast.show({
        type: "success",
        text1: "Movie Saved 🎬",
        text2: `${movie.title} added to your saved list.`,
        position: "bottom",
      });
    } catch (error) {
      console.error("Error saving movie:", error);
      Toast.show({
        type: "error",
        text1: "Failed to Save ❌",
        text2: "Something went wrong. Try again later.",
        position: "bottom",
      });
    }
  };

  if (loading)
    return (
      <SafeAreaView className="bg-primary flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#fff" />
      </SafeAreaView>
    );

  return (
    <View className="bg-primary flex-1">
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* 🎬 Poster image */}
        <View className="relative">
          <Image
            source={{
              uri: `https://image.tmdb.org/t/p/w500${movie?.poster_path}`,
            }}
            className="w-full h-[550px]"
            resizeMode="stretch"
          />

          {/* ▶ Play button */}
          <TouchableOpacity className="absolute bottom-5 right-5 rounded-full size-14 bg-white flex items-center justify-center shadow-lg">
            <Image
              source={icons.play}
              className="w-6 h-7 ml-1"
              resizeMode="stretch"
            />
          </TouchableOpacity>
        </View>

        {/* 📄 Movie info section */}
        <SafeAreaView edges={["bottom", "left", "right"]}>
          <View className="flex-col items-start justify-center mt-5 px-5">
            <Text className="text-white font-bold text-xl">{movie?.title}</Text>

            <View className="flex-row items-center gap-x-1 mt-2">
              <Text className="text-light-200 text-sm">
                {movie?.release_date?.split("-")[0]} •
              </Text>
              <Text className="text-light-200 text-sm">{movie?.runtime}m</Text>
            </View>

            <View className="flex-row items-center bg-dark-100 px-2 py-1 rounded-md gap-x-1 mt-2">
              <Image source={icons.star} className="size-4" />
              <Text className="text-white font-bold text-sm">
                {Math.round(movie?.vote_average ?? 0)}/10
              </Text>
              <Text className="text-light-200 text-sm">
                ({movie?.vote_count} votes)
              </Text>
            </View>

            <MovieInfo label="Overview" value={movie?.overview} />
            <MovieInfo
              label="Genres"
              value={movie?.genres?.map((g) => g.name).join(" • ") || "N/A"}
            />

            <View className="flex flex-row justify-between w-1/2">
              <MovieInfo
                label="Budget"
                value={`$${(movie?.budget ?? 0) / 1_000_000} million`}
              />
              <MovieInfo
                label="Revenue"
                value={`$${Math.round(
                  (movie?.revenue ?? 0) / 1_000_000
                )} million`}
              />
            </View>

            <MovieInfo
              label="Production Companies"
              value={
                movie?.production_companies?.map((c) => c.name).join(" • ") ||
                "N/A"
              }
            />
          </View>
        </SafeAreaView>
      </ScrollView>

      {/* ⬇ Bottom buttons (Save + Go Back) */}
      <SafeAreaView
        edges={["bottom"]}
        className="absolute bottom-0 left-0 right-0 px-5 pb-3 bg-transparent"
      >
        <View className="flex-row justify-between items-center gap-x-3">
          <TouchableOpacity
            className="flex-1 bg-accent rounded-lg py-3.5 flex flex-row items-center justify-center"
            onPress={router.back}
          >
            <Image
              source={icons.arrow}
              className="size-5 mr-1 mt-0.5 rotate-180"
              tintColor="#fff"
            />
            <Text className="text-white font-semibold text-base">Go Back</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-1 bg-dark-100 rounded-lg py-3.5 flex flex-row items-center justify-center"
            onPress={handleSaveMovie}
          >
            <Image
              source={icons.save}
              className="size-5 mr-2"
              tintColor="#fff"
            />
            <Text className="text-white font-semibold text-base">Save</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* ✅ Toast Container */}
      <Toast />
    </View>
  );
};

export default Details;
