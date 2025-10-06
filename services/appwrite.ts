import { Account, Client, Databases, ID, Query } from "react-native-appwrite";

// 🔧 Appwrite Configuration
const PROJECT_ID = "68d90568003a3cd50f15";
const DATABASE_ID = "68de5b5f0030ac6397b9";
const COLLECTION_ID = "68e3975a002b57635222"; // ⚠️ Use your "Saved Movies" collection ID

// ⚙️ Initialize Appwrite Client
const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject(PROJECT_ID);

const account = new Account(client);
const database = new Databases(client);

// 🧩 Start Anonymous Session
export const initSession = async () => {
  try {
    await account.get();
  } catch {
    await account.createAnonymousSession();
  }
};

// 🎬 Save a Movie
export const saveMovie = async (movie: Movie) => {
  try {
    // ✅ Create full valid poster URL
    const fullPosterUrl = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;

    // ✅ Create the document
    const res = await database.createDocument(
      DATABASE_ID,
      COLLECTION_ID,
      ID.unique(),
      {
        movies_id: parseInt(movie.id), // integer format
        title: movie.title,
        poster_url: fullPosterUrl, // must be valid URL
        release_date: movie.release_date,
        rating: movie.vote_average,
      }
    );

    console.log("✅ Movie saved successfully!", res);
    return res;
  } catch (error) {
    console.error("❌ Error saving movie:", error.message || error);
  }
};

// 🏆 Get Trending Movies (you already have this working)
export const getTrendingMovies = async () => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.limit(5),
      Query.orderDesc("count"),
    ]);
    return result.documents;
  } catch (error) {
    console.error("Error fetching trending movies:", error.message || error);
  }
};
