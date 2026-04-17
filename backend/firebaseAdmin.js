const admin = require("firebase-admin");
const path = require("path");

if (!admin.apps.length) {
  try {
    const serviceAccount = require(
      path.join(__dirname, "serviceAccountKey.json"),
    );
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log("✅ Firebase Admin initialized");
  } catch (err) {
    console.warn(
      "⚠️  serviceAccountKey.json not found.\n" +
        "   Download it from Firebase Console → Project Settings → Service Accounts\n" +
        "   and place it at  backend/serviceAccountKey.json",
    );
  }
}

const db = admin.firestore();
module.exports = { admin, db };
