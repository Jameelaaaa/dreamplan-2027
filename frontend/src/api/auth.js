// import API from "./axios";

// // =========================
// // LOCAL STORAGE KEYS
// // =========================

// const USER_ID_KEY = "dreamplan-user-id";
// const TOKEN_KEY = "dreamplan-token";
// const NAME_KEY = "dreamplan-name";
// const PROFILE_PHOTO_PREFIX = "dreamplan-profile-photo-";

// // =========================
// // PROFILE CACHE
// // =========================

// let cachedProfile = null;
// let profileRequest = null;

// // =========================
// // GET CURRENT USER ID
// // =========================

// export const getCurrentUserId = () => {
//   return localStorage.getItem(USER_ID_KEY);
// };

// // =========================
// // GET USER-WISE PROFILE PHOTO KEY
// // =========================

// const getProfilePhotoKey = () => {
//   const userId = getCurrentUserId();

//   if (!userId) return null;

//   return `${PROFILE_PHOTO_PREFIX}${userId}`;
// };

// // =========================
// // GET CACHED PROFILE
// // =========================

// export const getCachedUserProfile = () => {
//   return cachedProfile;
// };

// // =========================
// // GET CACHED PROFILE PHOTO
// // =========================

// export const getCachedProfilePhoto = () => {
//   const key = getProfilePhotoKey();

//   if (!key) return null;

//   return localStorage.getItem(key);
// };

// // =========================
// // SAVE PROFILE PHOTO
// // =========================

// export const setCachedProfilePhoto = (photo) => {
//   const key = getProfilePhotoKey();

//   if (!key) return;

//   if (photo) {
//     localStorage.setItem(key, photo);
//   } else {
//     localStorage.removeItem(key);
//   }
// };

// // =========================
// // UPDATE SHARED PROFILE CACHE
// // =========================

// export const setCachedUserProfile = (profile) => {
//   if (!profile) return;

//   cachedProfile = {
//     ...(cachedProfile || {}),
//     ...profile,
//   };

//   const photo = cachedProfile.profile_image_url || null;

//   setCachedProfilePhoto(photo);
// };

// // =========================
// // CLEAR PROFILE CACHE
// // =========================

// export const clearProfileCache = () => {
//   cachedProfile = null;
//   profileRequest = null;
// };

// // =========================
// // PRELOAD PROFILE PHOTO
// // =========================

// const preloadProfilePhoto = (photoUrl) => {
//   return new Promise((resolve) => {
//     if (!photoUrl) {
//       resolve();
//       return;
//     }

//     const image = new Image();

//     image.onload = () => resolve();
//     image.onerror = () => resolve();

//     image.src = photoUrl;

//     if (image.complete) {
//       resolve();
//     }
//   });
// };

// // =========================
// // SIGNUP
// // =========================

// export const signupUser = async (userData) => {
//   const response = await API.post("/auth/signup", userData);

//   return response.data;
// };

// // =========================
// // LOGIN
// // =========================

// export const loginUser = async (userData) => {
//   const response = await API.post("/auth/login", userData);

//   const user = response.data;

//   if (!user.id) {
//     throw new Error("User ID is missing from login response.");
//   }

//   // Save authenticated user details
//   localStorage.setItem(TOKEN_KEY, user.access_token);
//   localStorage.setItem(USER_ID_KEY, String(user.id));

//   // Clear previous profile data
//   clearProfileCache();

//   // Save current user's profile
//   cachedProfile = {
//     id: user.id,
//     name: user.name,
//     email: user.email,
//     profile_image_url: user.profile_image_url || null,
//   };

//   localStorage.setItem(NAME_KEY, user.name || "Dreamer");

//   setCachedProfilePhoto(user.profile_image_url);

//   // Load profile image before navigation
//   await preloadProfilePhoto(user.profile_image_url);

//   return user;
// };

// // =========================
// // GET USER PROFILE
// // =========================

// export const getUserProfile = async (forceRefresh = false) => {
//   if (!forceRefresh && cachedProfile) {
//     return cachedProfile;
//   }

//   if (!forceRefresh && profileRequest) {
//     return profileRequest;
//   }

//   const request = API.get("/auth/me")
//     .then((response) => {
//       cachedProfile = response.data;

//       // Save user ID from authenticated backend response
//       if (response.data.id) {
//         localStorage.setItem(USER_ID_KEY, String(response.data.id));
//       }

//       const photo = response.data.profile_image_url || null;

//       setCachedProfilePhoto(photo);

//       return cachedProfile;
//     })
//     .finally(() => {
//       if (profileRequest === request) {
//         profileRequest = null;
//       }
//     });

//   profileRequest = request;

//   return request;
// };

// // =========================
// // LOGOUT
// // =========================

// export const logoutUser = () => {
//   const userId = getCurrentUserId();

//   // Remove authentication details
//   localStorage.removeItem(TOKEN_KEY);
//   localStorage.removeItem(NAME_KEY);
//   localStorage.removeItem(USER_ID_KEY);

//   // Clear only current user's profile photo
//   if (userId) {
//     localStorage.removeItem(`${PROFILE_PHOTO_PREFIX}${userId}`);
//   }

//   // Clear in-memory profile
//   clearProfileCache();
// };

import API from "./axios";
import { clearCachedData } from "../hooks/useCachedFetch";

// =========================
// LOCAL STORAGE KEYS
// =========================

const USER_ID_KEY = "dreamplan-user-id";
const TOKEN_KEY = "dreamplan-token";
const NAME_KEY = "dreamplan-name";
const PROFILE_PHOTO_PREFIX = "dreamplan-profile-photo-";

// =========================
// PROFILE CACHE
// =========================

let cachedProfile = null;
let profileRequest = null;

// =========================
// GET CURRENT USER ID
// =========================

export const getCurrentUserId = () => {
  return localStorage.getItem(USER_ID_KEY);
};

// =========================
// GET USER-WISE PROFILE PHOTO KEY
// =========================

const getProfilePhotoKey = () => {
  const userId = getCurrentUserId();

  if (!userId) return null;

  return `${PROFILE_PHOTO_PREFIX}${userId}`;
};

// =========================
// GET CACHED PROFILE
// =========================

export const getCachedUserProfile = () => {
  return cachedProfile;
};

// =========================
// GET CACHED PROFILE PHOTO
// =========================

export const getCachedProfilePhoto = () => {
  const key = getProfilePhotoKey();

  if (!key) return null;

  return localStorage.getItem(key);
};

// =========================
// SAVE PROFILE PHOTO
// =========================

export const setCachedProfilePhoto = (photo) => {
  const key = getProfilePhotoKey();

  if (!key) return;

  if (photo) {
    localStorage.setItem(key, photo);
  } else {
    localStorage.removeItem(key);
  }
};

// =========================
// UPDATE SHARED PROFILE CACHE
// =========================

export const setCachedUserProfile = (profile) => {
  if (!profile) return;

  cachedProfile = {
    ...(cachedProfile || {}),
    ...profile,
  };

  const photo = cachedProfile.profile_image_url || null;

  setCachedProfilePhoto(photo);
};

// =========================
// CLEAR PROFILE CACHE
// =========================

export const clearProfileCache = () => {
  cachedProfile = null;
  profileRequest = null;
};

// =========================
// PRELOAD PROFILE PHOTO
// =========================

const preloadProfilePhoto = (photoUrl) => {
  return new Promise((resolve) => {
    if (!photoUrl) {
      resolve();
      return;
    }

    const image = new Image();

    image.onload = () => resolve();
    image.onerror = () => resolve();

    image.src = photoUrl;

    if (image.complete) {
      resolve();
    }
  });
};

// =========================
// SIGNUP
// =========================

export const signupUser = async (userData) => {
  const response = await API.post("/auth/signup", userData);

  return response.data;
};

// =========================
// LOGIN
// =========================

export const loginUser = async (userData) => {
  const response = await API.post("/auth/login", userData);

  const user = response.data;

  if (!user.id) {
    throw new Error("User ID is missing from login response.");
  }

  // Save authenticated user details
  localStorage.setItem(TOKEN_KEY, user.access_token);
  localStorage.setItem(USER_ID_KEY, String(user.id));

  // Clear previous user's cached data
  clearCachedData();
  clearProfileCache();

  // Save current user's profile
  cachedProfile = {
    id: user.id,
    name: user.name,
    email: user.email,
    profile_image_url: user.profile_image_url || null,
  };

  localStorage.setItem(NAME_KEY, user.name || "Dreamer");

  setCachedProfilePhoto(user.profile_image_url);

  // Load profile image before navigation
  await preloadProfilePhoto(user.profile_image_url);

  return user;
};

// =========================
// GET USER PROFILE
// =========================

export const getUserProfile = async (forceRefresh = false) => {
  if (!forceRefresh && cachedProfile) {
    return cachedProfile;
  }

  if (!forceRefresh && profileRequest) {
    return profileRequest;
  }

  const request = API.get("/auth/me")
    .then((response) => {
      cachedProfile = response.data;

      // Save user ID from authenticated backend response
      if (response.data.id) {
        localStorage.setItem(USER_ID_KEY, String(response.data.id));
      }

      const photo = response.data.profile_image_url || null;

      setCachedProfilePhoto(photo);

      return cachedProfile;
    })
    .finally(() => {
      if (profileRequest === request) {
        profileRequest = null;
      }
    });

  profileRequest = request;

  return request;
};

// =========================
// LOGOUT
// =========================

export const logoutUser = () => {
  const userId = getCurrentUserId();

  // Remove authentication details
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(NAME_KEY);
  localStorage.removeItem(USER_ID_KEY);

  // Clear only current user's profile photo
  if (userId) {
    localStorage.removeItem(`${PROFILE_PHOTO_PREFIX}${userId}`);
  }

  // Clear in-memory profile and page data
  clearProfileCache();
  clearCachedData();
};

// =========================
// FORGOT PASSWORD - SEND OTP
// =========================

export const forgotPassword = async (email) => {
  const response = await API.post("/auth/forgot-password", {
    email,
  });

  return response.data;
};

// =========================
// VERIFY OTP
// =========================

export const verifyOTP = async (email, otp) => {
  const response = await API.post("/auth/verify-otp", {
    email,
    otp,
  });

  return response.data;
};

// =========================
// RESET PASSWORD
// =========================

export const resetPassword = async (email, otp, newPassword) => {
  const response = await API.post("/auth/reset-password", {
    email,
    otp,
    new_password: newPassword,
  });

  return response.data;
};
