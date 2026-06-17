/**
 * ====================================================================
 * 🛡️ KT_KingTitan System - FIXED POST, CHAT & EXP SYSTEM WITH CUSTOM FRAME
 * Spreadsheet ID: 1GTewTvALYaX5rfpqPebZBaDXqTmWk2-wYFHWa3rYVFs
 * ====================================================================
 */

const SS_ID = "1GTewTvALYaX5rfpqPebZBaDXqTmWk2-wYFHWa3rYVFs";

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('KT_KingTitan System')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// 📌 ฟังก์ชันช่วยดึงชีตและสร้างอัตโนมัติหากไม่มี (เพิ่มฟิลด์ CustomFrame คอลัมน์ที่ 14)
function getSafeSheet(name) {
  const ss = SpreadsheetApp.openById(SS_ID);
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (name === "Members") {
      sheet.appendRow(["UID", "Nickname", "InGameName", "Password", "Age", "Role", "Status", "Level", "EXP", "Bio", "Avatar", "Facebook", "Instagram", "CustomFrame"]);
      sheet.appendRow(["33580840", "โจ้", "KT¹_Egoist™", "jokttv123", "25", "Leader", "Approved", "10", "100000", "หัวแคลน", "", "", "", "frame-lv10"]);
    } else if (name === "Posts") {
      sheet.appendRow(["PostID", "AuthorUID", "AuthorName", "Content", "Photo", "Type", "Likes", "Timestamp"]);
    } else if (name === "ChatMessages") {
      sheet.appendRow(["MsgID", "SenderUID", "SenderName", "Role", "Text", "Timestamp", "Type", "RecipientUID"]);
    }
  }
  return sheet;
}

// 1️⃣ ระบบเข้าสู่ระบบ (Login)
function loginMember(uid, password) {
  const cleanUid = uid.toString().trim();
  const rows = getSafeSheet("Members").getDataRange().getValues();
  
  if (cleanUid === "jo" && password === "jokttv123") {
    const leader = rows.find(r => r[0].toString().trim() === "33580840");
    if (leader) return { success: true, user: parseUser(leader) };
  }

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0].toString().trim() === cleanUid && rows[i][3].toString() === password) {
      if (rows[i][6] === "Banned") return { success: false, message: "บัญชีนี้ถูกแบนจากแคลน!" };
      return { success: true, user: parseUser(rows[i]) };
    }
  }
  return { success: false, message: "UID หรือรหัสผ่านไม่ถูกต้อง" };
}

// 2️⃣ ระบบสมัครสมาชิก (Register)
function registerMember(data) {
  const sheet = getSafeSheet("Members");
  const rows = sheet.getDataRange().getValues();
  const uid = data.uid.toString().trim();
  if (rows.some(r => r[0].toString().trim() === uid)) return { success: false, message: "UID นี้ลงทะเบียนไปแล้ว" };
  
  // เพิ่มข้อมูลเริ่มต้นพร้อมเลือกกรอบรูป Lv.1 อัตโนมัติ
  sheet.appendRow([uid, data.nickname, data.ign, data.password, data.age, "Member", "Pending", "1", "0", "สวัสดีครับ ยินดีที่ได้เข้าแคลน!", "", "", "", "frame-lv1"]);
  return { success: true, message: "ลงทะเบียนแล้ว รอการอนุมัติ" };
}

// 3️⃣ ระบบโพสต์ (Social Feed)
function addPost(uid, content, photo, type) {
  try {
    const userRows = getSafeSheet("Members").getDataRange().getValues();
    const cleanUid = uid.toString().trim();
    const user = userRows.find(r => r[0].toString().trim() === cleanUid);
    
    if (!user) return { success: false, message: "ไม่พบข้อมูลผู้ใช้ในระบบ!" };
    if (type === "Announcement" && user[5] !== "Leader") return { success: false, message: "สิทธิ์ไม่เพียงพอในการประกาศ!" };

    const sheet = getSafeSheet("Posts");
    sheet.appendRow([
      "P" + Date.now(), 
      cleanUid, 
      user[2], // InGameName
      content, 
      photo || "", 
      type, 
      "[]", 
      new Date().toLocaleString("th-TH")
    ]);
    return { success: true };
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

function getPosts() {
  try {
    const rows = getSafeSheet("Posts").getDataRange().getValues();
    if (rows.length <= 1) return [];
    return rows.slice(1).reverse().map(r => ({
      postId: r[0], 
      authorUid: r[1].toString(), 
      authorName: r[2], 
      content: r[3], 
      photo: r[4], 
      type: r[5], 
      likes: JSON.parse(r[6] || "[]"), 
      timestamp: r[7]
    }));
  } catch (e) { return []; }
}

// 4️⃣ ระบบแชท (Chat)
function sendChatMessage(uid, text, type, target) {
  try {
    const userRows = getSafeSheet("Members").getDataRange().getValues();
    const cleanUid = uid.toString().trim();
    const user = userRows.find(r => r[0].toString().trim() === cleanUid);
    
    if (!user) return { success: false, message: "ไม่พบข้อมูลผู้ส่ง!" };

    const sheet = getSafeSheet("ChatMessages");
    sheet.appendRow([
      "M" + Date.now(), 
      cleanUid, 
      user[1], // Nickname
      user[5], // Role
      text, 
      new Date().toLocaleTimeString("th-TH"), 
      type, 
      target ? target.toString().trim() : ""
    ]);
    return { success: true };
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

function getChatMessages(uid) {
  try {
    const rows = getSafeSheet("ChatMessages").getDataRange().getValues();
    const cleanUid = uid.toString().trim();
    return rows.slice(1).filter(r => {
      const isGroup = r[6] === "Group";
      const isPrivate = r[6] === "Private" && (r[7].toString().trim() === cleanUid || r[1].toString().trim() === cleanUid);
      return isGroup || isPrivate;
    }).map(r => ({
      senderName: r[2], 
      senderUid: r[1].toString(), 
      role: r[3], 
      text: r[4], 
      timestamp: r[5], 
      type: r[6]
    }));
  } catch (e) { return []; }
}

// 5️⃣ ระบบอัปเดตคะแนน EXP และ คำนวณเลเวลเกม (แก้ไขบัคให้แม่นยำ)
function saveGameScore(uid, exp) {
  try {
    const sheet = getSafeSheet("Members");
    const rows = sheet.getDataRange().getValues();
    const cleanUid = uid.toString().trim();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0].toString().trim() === cleanUid) {
        let curExp = (parseInt(rows[i][8]) || 0) + parseInt(exp);
        if (curExp > 100000) curExp = 100000; // ล็อกเพดาน EXP ไว้ที่ 100,000 ตามเงื่อนไข
        
        let lvl = Math.min(10, Math.floor(curExp / 10000) + 1);
        
        sheet.getRange(i + 1, 8).setValue(lvl); // อัปเดต Level คอลัมน์ที่ 8 (H)
        sheet.getRange(i + 1, 9).setValue(curExp); // อัปเดต EXP คอลัมน์ที่ 9 (I)
        
        return { success: true, level: lvl, exp: curExp };
      }
    }
    return { success: false, message: "ไม่พบข้อมูลผู้ใช้ในระบบ Sheets!" };
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

// 6️⃣ ระบบแต่งกรอบรูปโปรไฟล์สไตล์ Discord (เลือกเปลี่ยนกรอบ)
function updateCustomFrame(uid, frameID) {
  try {
    const sheet = getSafeSheet("Members");
    const rows = sheet.getDataRange().getValues();
    const cleanUid = uid.toString().trim();
    
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0].toString().trim() === cleanUid) {
        sheet.getRange(i + 1, 14).setValue(frameID); // อัปเดตกรอบโปรไฟล์ คอลัมน์ที่ 14 (N)
        return { success: true, customFrame: frameID };
      }
    }
    return { success: false, message: "ไม่พบบัญชีผู้ใช้" };
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

// 7️⃣ ดึงข้อมูลสมาชิกและจัดการโปรไฟล์ทั่วไป
function getMembers() {
  return getSafeSheet("Members").getDataRange().getValues().slice(1).map(parseUser);
}

function updateProfile(uid, d) {
  const sheet = getSafeSheet("Members");
  const rows = sheet.getDataRange().getValues();
  const cleanUid = uid.toString().trim();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0].toString().trim() === cleanUid) {
      sheet.getRange(i + 1, 10).setValue(d.bio);
      if (d.avatar) sheet.getRange(i + 1, 11).setValue(d.avatar);
      sheet.getRange(i + 1, 12).setValue(d.facebook);
      sheet.getRange(i + 1, 13).setValue(d.instagram);
      return { success: true };
    }
  }
  return { success: false };
}

function updateMemberStatus(opUid, targetUid, action, extra = {}) {
  const sheet = getSafeSheet("Members");
  const rows = sheet.getDataRange().getValues();
  const op = rows.find(r => r[0].toString().trim() === opUid.toString().trim());
  if (!op || (op[5] !== "Leader" && op[5] !== "Advisor")) return { success: false };
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0].toString().trim() === targetUid.toString().trim()) {
      if (action === "approve") sheet.getRange(i + 1, 7).setValue("Approved");
      else if (action === "kick") sheet.deleteRow(i + 1);
      else if (action === "ban") sheet.getRange(i + 1, 7).setValue("Banned");
      else if (action === "promote") sheet.getRange(i + 1, 6).setValue("Advisor");
      else if (action === "demote") sheet.getRange(i + 1, 6).setValue("Member");
      else if (action === "set_level") {
        sheet.getRange(i + 1, 8).setValue(extra.level);
        sheet.getRange(i + 1, 9).setValue(extra.exp);
      }
      return { success: true };
    }
  }
}

function parseUser(r) {
  return {
    uid: r[0].toString(), nickname: r[1], ign: r[2], role: r[5], status: r[6],
    level: parseInt(r[7]) || 1, exp: parseInt(r[8]) || 0, bio: r[9], avatar: r[10],
    facebook: r[11], instagram: r[12], customFrame: r[13] || "frame-lv1"
  };
}
