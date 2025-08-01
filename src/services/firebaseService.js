// FILE: src/services/firebaseService.js
// DESKRIPSI: Versi lengkap dan diperbaiki untuk mengatasi semua error ekspor.

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail
} from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  Timestamp,
  orderBy,
  deleteDoc
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
// Impor semua layanan dari file firebase.js yang terpusat
import { auth, db, storage } from "../firebase";

// --- FUNGSI AUTENTIKASI ---
export const register = async (formData) => {
  const { email, password, ...profileData } = formData;
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  delete profileData.password;
  delete profileData.confirmPassword;
  delete profileData.captchaInput;

  let role = 'user'; // Default
  if (formData.tujuanPendaftaran === 'Gabung Penulis') {
    role = 'penulis';
  } else if (formData.tujuanPendaftaran === 'Gabung Redaksi') {
    role = 'redaksi';
  }

  await setDoc(doc(db, "users", user.uid), {
    ...profileData,
    email: email,
    role: role
  });
  return user;
};
export const login = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};
export const logout = () => {
  return signOut(auth);
};
export const sendPasswordReset = (email) => {
  return sendPasswordResetEmail(auth, email);
};
export const getUserProfile = async (uid) => {
  const userDocRef = doc(db, "users", uid);
  const userDocSnap = await getDoc(userDocRef);
  if (userDocSnap.exists()) {
    return { uid, ...userDocSnap.data() };
  } else {
    throw new Error("Profil pengguna tidak ditemukan!");
  }
};
export const updateUserProfile = (userId, data) => {
  const userDocRef = doc(db, "users", userId);
  return updateDoc(userDocRef, data);
};
export const getAllUsers = async () => {
  const usersCol = collection(db, "users");
  const userSnapshot = await getDocs(usersCol);
  const userList = userSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
  return userList;
};

// --- FUNGSI NASKAH UMUM ---
export const submitManuscript = (manuscriptData, user) => {
  const manuscriptsCol = collection(db, "manuscripts");
  return addDoc(manuscriptsCol, {
    ...manuscriptData,
    userId: user.uid,
    authorName: user.nama, 
    status: "Sedang Direview",
    submissionDate: Timestamp.now()
  });
};
export const getManuscripts = async (user) => {
  const manuscriptsCol = collection(db, "manuscripts");
  const q = user.role === 'admin'
    ? query(manuscriptsCol)
    : query(manuscriptsCol, where("userId", "==", user.uid));
  const manuscriptSnapshot = await getDocs(q);
  return manuscriptSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    submissionDate: doc.data().submissionDate.toDate()
  }));
};
export const getManuscriptById = async (id) => {
    const manuscriptDocRef = doc(db, "manuscripts", id);
    const docSnap = await getDoc(manuscriptDocRef);
    if (docSnap.exists()) {
        const data = docSnap.data();
        return {
            id: docSnap.id,
            ...data,
            submissionDate: data.submissionDate.toDate()
        };
    } else {
        throw new Error("Naskah tidak ditemukan");
    }
};
export const updateManuscriptStatus = (id, status) => {
    const manuscriptDocRef = doc(db, "manuscripts", id);
    return updateDoc(manuscriptDocRef, {
        status: status
    });
};

// --- FUNGSI BERITA & GAMBAR ---
export const uploadNewsImage = async (imageFile) => {
  const fileName = `${Date.now()}_${imageFile.name}`;
  const storageRef = ref(storage, `news_images/${fileName}`);
  await uploadBytes(storageRef, imageFile);
  const downloadURL = await getDownloadURL(storageRef);
  return downloadURL;
};
export const addNews = (newsData) => {
  const newsCol = collection(db, "news");
  return addDoc(newsCol, {
    ...newsData,
    createdAt: Timestamp.now()
  });
};
export const getNews = async () => {
  const newsCol = collection(db, "news");
  const q = query(newsCol, orderBy("createdAt", "desc"));
  const newsSnapshot = await getDocs(q);
  return newsSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};
export const deleteNews = (newsId) => {
  const newsDocRef = doc(db, "news", newsId);
  return deleteDoc(newsDocRef);
};

// --- FUNGSI KATEGORI ---
export const getCategories = async () => {
  try {
    const categoriesCol = collection(db, "categories");
    const categoriesSnapshot = await getDocs(categoriesCol);
    return categoriesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
};

// --- FUNGSI MANAJEMEN PROYEK TERINTEGRASI ---
export const createIntegratedProject = (projectData) => {
  const projectsCol = collection(db, "projects");
  const editorIds = new Set();
  if (projectData.stages) {
    for (const stageName in projectData.stages) {
      if (projectData.stages[stageName].editorId) {
        editorIds.add(projectData.stages[stageName].editorId);
      }
    }
  }
  const participantUids = [projectData.authorId, ...Array.from(editorIds)];
  const dataToSave = {
    ...projectData,
    participantUids: participantUids,
    currentOverallStatus: 'Penulisan',
    createdAt: Timestamp.now()
  };
  return addDoc(projectsCol, dataToSave);
};
export const getAllProjects = async () => {
  const projectsCol = collection(db, "projects");
  const q = query(projectsCol, orderBy("createdAt", "desc"));
  const projectSnapshot = await getDocs(q);
  return projectSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};
export const getProjectsForAuthor = async (authorId) => {
  const projectsCol = collection(db, "projects");
  const q = query(projectsCol, where("authorId", "==", authorId));
  const projectSnapshot = await getDocs(q);
  return projectSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};
export const getProjectsForEditor = async (editorId) => {
  const projectsCol = collection(db, "projects");
  const allProjectsSnapshot = await getDocs(projectsCol);
  const tasks = [];
  allProjectsSnapshot.forEach(doc => {
    const project = { id: doc.id, ...doc.data() };
    if (project.stages) {
      for (const stageName in project.stages) {
        if (project.stages[stageName].editorId === editorId) {
          tasks.push({
            projectId: project.id,
            projectTitle: project.title,
            stageName: stageName,
            ...project.stages[stageName],
            fullStagesData: project.stages 
          });
        }
      }
    }
  });
  return tasks;
};
export const updateProject = (projectId, dataToUpdate) => {
  const projectDocRef = doc(db, "projects", projectId);
  return updateDoc(projectDocRef, dataToUpdate);
};
export const submitStageLink = (projectId, stageName, link) => {
  const projectDocRef = doc(db, "projects", projectId);
  return updateDoc(projectDocRef, {
    [`stages.${stageName}.submissionLink`]: link,
    [`stages.${stageName}.status`]: 'Selesai'
  });
};