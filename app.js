// ============================================================
// Damaroo Room — shared app logic
// Used by home.html, core-structure.html and room.html
// ============================================================

const USERS = ["Anujit", "Sathvik"];

function getCurrentUser(){
  return localStorage.getItem("damaroo_user");
}

function setCurrentUser(name){
  localStorage.setItem("damaroo_user", name);
}

// Redirects to the picker page if no one is signed in yet.
// Call this at the top of every page except index.html
function requireUser(){
  const u = getCurrentUser();
  if (!u || !USERS.includes(u)){
    window.location.href = "index.html";
    return null;
  }
  return u;
}

// Fills in the "Signed in as X · Switch" widget in the topbar
function renderWhoWidget(){
  const el = document.getElementById("who-widget");
  if (!el) return;
  const user = getCurrentUser();
  el.innerHTML = `
    <span>Signed in as <span class="name-tag">${user}</span></span>
    <a class="switch" href="index.html">Switch</a>
  `;
}

// ---------- Chat ----------
// Each "room" is its own Firestore collection: rooms/{roomId}/messages

function chatCollection(roomId){
  return db.collection("rooms").doc(roomId).collection("messages");
}

function sendMessage(roomId, user, text){
  if (!text.trim()) return;
  chatCollection(roomId).add({
    user,
    text: text.trim(),
    ts: firebase.firestore.FieldValue.serverTimestamp()
  });
}

function listenMessages(roomId, containerEl){
  chatCollection(roomId).orderBy("ts", "asc").onSnapshot(snap => {
    if (snap.empty){
      containerEl.innerHTML = `<div class="chat-empty">No messages yet — say something.</div>`;
      return;
    }
    containerEl.innerHTML = "";
    snap.forEach(doc => {
      const m = doc.data();
      const cls = m.user === "Anujit" ? "anujit" : "sathvik";
      const div = document.createElement("div");
      div.className = `msg ${cls}`;
      div.innerHTML = `<span class="msg-name">${m.user}</span>${escapeHtml(m.text)}`;
      containerEl.appendChild(div);
    });
    containerEl.scrollTop = containerEl.scrollHeight;
  });
}

function escapeHtml(str){
  const d = document.createElement("div");
  d.innerText = str;
  return d.innerHTML;
}

// ---------- Scribble pad ----------
// Stored as a single PNG snapshot per room at rooms/{roomId}/meta/drawing

function setupPad(canvas, roomId, currentUser){
  const ctx = canvas.getContext("2d");
  let drawing = false;
  let last = null;
  let saveTimer = null;
  let lastAppliedFromRemote = null;

  function fitCanvas(){
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const prev = canvas.toDataURL();
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    ctx.scale(ratio, ratio);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = currentUser === "Anujit" ? "#c9a86b" : "#a7b6c2";
    ctx.lineWidth = 2.5;
    if (prev && prev.length > 100){
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
      img.src = prev;
    }
  }
  fitCanvas();
  window.addEventListener("resize", fitCanvas);

  function pos(e){
    const rect = canvas.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x: p.clientX - rect.left, y: p.clientY - rect.top };
  }

  function start(e){
    drawing = true;
    last = pos(e);
    e.preventDefault();
  }
  function move(e){
    if (!drawing) return;
    const p = pos(e);
    ctx.strokeStyle = currentUser === "Anujit" ? "#c9a86b" : "#a7b6c2";
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
    e.preventDefault();
  }
  function end(){
    if (!drawing) return;
    drawing = false;
    queueSave();
  }

  canvas.addEventListener("mousedown", start);
  canvas.addEventListener("mousemove", move);
  window.addEventListener("mouseup", end);
  canvas.addEventListener("touchstart", start, { passive:false });
  canvas.addEventListener("touchmove", move, { passive:false });
  canvas.addEventListener("touchend", end);

  function queueSave(){
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const data = canvas.toDataURL("image/png");
      lastAppliedFromRemote = data;
      db.collection("rooms").doc(roomId).collection("meta").doc("drawing").set({
        dataURL: data,
        updatedBy: currentUser,
        ts: firebase.firestore.FieldValue.serverTimestamp()
      });
    }, 400);
  }

  function clearPad(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    queueSave();
  }

  // live sync from the other person
  db.collection("rooms").doc(roomId).collection("meta").doc("drawing")
    .onSnapshot(doc => {
      if (!doc.exists) return;
      const data = doc.data();
      if (data.dataURL === lastAppliedFromRemote) return; // it's our own save echoing back
      lastAppliedFromRemote = data.dataURL;
      const img = new Image();
      img.onload = () => {
        const rect = canvas.getBoundingClientRect();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = data.dataURL;
    });

  return { clearPad };
}
