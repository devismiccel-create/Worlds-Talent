import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getDatabase, ref, get, set, update, onValue, runTransaction, onDisconnect, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const $ = (id) => document.getElementById(id);
let user = null, activeCode = null, stopRoomListener = null;

function toast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}
function code6() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6); crypto.getRandomValues(bytes);
  return Array.from(bytes, b => chars[b % chars.length]).join("");
}
function safeName() {
  const name = $("playerName").value.trim().replace(/[<>]/g, "").slice(0,18);
  return name || "Pemain";
}
function renderRoom(room) {
  if (!room) { toast("Room sudah tidak tersedia."); leaveLocal(); return; }
  $("lobby").classList.remove("hidden");
  $("lobbyCode").textContent = activeCode;
  const players = Object.values(room.players || {});
  $("playerCount").textContent = `${players.length}/10`;
  $("lobbyStatus").textContent = room.status === "waiting" ? "Menunggu pemain bergabung..." : "Pertandingan sedang berlangsung.";
  $("playersList").innerHTML = "";
  players.forEach(p => {
    const li = document.createElement("li"); li.textContent = `${p.name || "Pemain"}${p.uid === room.hostUid ? " · HOST" : ""}`;
    $("playersList").appendChild(li);
  });
}
async function enterRoom(code, isHost) {
  if (!user) throw new Error("Autentikasi belum siap. Muat ulang halaman.");
  const roomRef = ref(db, `rooms/${code}`);
  const playerRef = ref(db, `rooms/${code}/players/${user.uid}`);
  if (isHost) {
    const initial = { hostUid:user.uid, status:"waiting", createdAt:Date.now(), players:{} };
    initial.players[user.uid] = { name:safeName(), uid:user.uid, joinedAt:Date.now() };
    const result = await runTransaction(roomRef, current => current === null ? initial : undefined);
    if (!result.committed) throw new Error("Kode room bentrok. Coba buat room lagi.");
  } else {
    const snap = await get(roomRef);
    if (!snap.exists()) throw new Error("Room tidak ditemukan. Periksa kode.");
    const room = snap.val();
    if (room.status !== "waiting") throw new Error("Room sudah dimulai.");
    const players = room.players || {};
    if (Object.keys(players).length >= 10) throw new Error("Room sudah penuh (maksimal 10 pemain).");
    await set(playerRef, { name:safeName(), uid:user.uid, joinedAt:Date.now() });
  }
  activeCode = code;
  await onDisconnect(playerRef).remove();
  if (stopRoomListener) stopRoomListener();
  stopRoomListener = onValue(roomRef, snap => renderRoom(snap.val()));
  $("lobby").scrollIntoView({behavior:"smooth", block:"start"});
}
function leaveLocal() {
  if (stopRoomListener) stopRoomListener();
  stopRoomListener = null; activeCode = null;
  $("lobby").classList.add("hidden");
}
async function leaveRoom() {
  if (!activeCode || !user) return;
  const code = activeCode;
  await set(ref(db, `rooms/${code}/players/${user.uid}`), null);
  leaveLocal(); toast("Kamu keluar dari room.");
}

$("createBtn").addEventListener("click", async () => {
  try { const code = code6(); await enterRoom(code, true); toast("Room berhasil dibuat!"); }
  catch (e) { toast(e.message || "Gagal membuat room."); }
});
$("showJoinBtn").addEventListener("click", () => { $("roomCode").focus(); $("joinArea").scrollIntoView({behavior:"smooth",block:"center"}); });
$("joinBtn").addEventListener("click", async () => {
  const code = $("roomCode").value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) return toast("Masukkan kode room 6 karakter.");
  try { await enterRoom(code, false); toast("Berhasil bergabung!"); }
  catch (e) { toast(e.message || "Gagal bergabung."); }
});
$("roomCode").addEventListener("input", e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6));
$("copyCode").addEventListener("click", async () => {
  if (!activeCode) return;
  try { await navigator.clipboard.writeText(activeCode); toast("Kode room disalin."); }
  catch { toast("Kode room: " + activeCode); }
});
$("leaveBtn").addEventListener("click", () => leaveRoom().catch(e => toast(e.message)));

onAuthStateChanged(auth, async current => {
  user = current;
  if (!current) {
    try { await signInAnonymously(auth); }
    catch (e) { toast("Login gagal: " + e.message); }
  }
});
