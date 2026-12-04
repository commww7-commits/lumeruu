
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBJyi4vz2otfveppjzRmWaSYAN1Fayf4E4",
  authDomain: "shopku-ad6e3.firebaseapp.com",
  projectId: "shopku-ad6e3",
  storageBucket: "shopku-ad6e3.firebasestorage.app",
  messagingSenderId: "1094908762865",
  appId: "1:1094908762865:web:46e5a7d5050ee93910a750"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const UID_PEMILIK = "NKQDYUV5aMRjgN8QtJelUAcco3x1";
const produkRef = collection(db, "products");

// LOGIN PEMILIK
window.loginSHOPKU = async (email, password) => {
  const hasil = await signInWithEmailAndPassword(auth, email, password);

  if (hasil.user.uid !== UID_PEMILIK) {
    await signOut(auth);
    throw new Error("Bukan akun pemilik SHOPKU");
  }
};

// LUPA PASSWORD
window.lupaPassword = async () => {
  const email = document.getElementById("emailPemilik").value.trim();

  if (!email) {
    alert("Masukkan email pemilik terlebih dahulu!");
    document.getElementById("emailPemilik").focus();
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    alert("Link reset password berhasil dikirim! Silakan cek Gmail kamu, termasuk folder Spam.");
  } catch (error) {
    console.error("Reset password error:", error);

    if (error.code === "auth/user-not-found") {
      alert("Email tidak terdaftar di Firebase.");
    } else if (error.code === "auth/invalid-email") {
      alert("Format email tidak valid.");
    } else {
      alert("Gagal mengirim link: " + error.message);
    }
  }
};

// LOGOUT
window.logoutSHOPKU = () => signOut(auth);

// SIMPAN PRODUK
window.simpanProdukSHOPKU = async (item) => {
  if (auth.currentUser?.uid !== UID_PEMILIK) {
    throw new Error("Login pemilik diperlukan");
  }

  await addDoc(produkRef, {
    nama: item.nama,
    harga: Number(item.harga),
    foto: item.foto,
    kategori: item.kategori
  });
};

// HAPUS PRODUK
window.hapusProdukSHOPKU = async (id) => {
  if (auth.currentUser?.uid !== UID_PEMILIK) {
    throw new Error("Akses ditolak");
  }

  await deleteDoc(doc(db, "products", id));
};

// TAMPILKAN PRODUK
onSnapshot(produkRef, (hasil) => {
  window.produkSHOPKU = hasil.docs.map((d) => {
    const data = d.data();

    return {
      id: d.id,
      nama: data.nama || data.name || "Produk",
      harga: Number(data.harga || data.price || 0),
      foto: data.foto || data.photo || data.image || "",
      kategori: data.kategori || data.category || "Makanan"
    };
  });

  console.log("Produk dari Firebase:", window.produkSHOPKU);

  if (typeof window.terimaProdukSHOPKU === "function") {
    window.terimaProdukSHOPKU(window.produkSHOPKU);
  } else if (typeof window.tampilProduk === "function") {
    window.tampilProduk();
  }
}, (error) => {
  console.error("Gagal membaca produk:", error);
});

// STATUS LOGIN
onAuthStateChanged(auth, (user) => {
  window.pemilikLoginSHOPKU = !!user && user.uid === UID_PEMILIK;
  console.log("Status pemilik:", window.pemilikLoginSHOPKU);

  if (typeof window.tampilProduk === "function") {
    window.tampilProduk();
  }
});

console.log("Firebase SHOPKU siap!");
