// chat.js
$(function () {
  const socket = io(); // connexion serveur

  const $formUser = $("#form");
  const $inputUser = $("#newTxtUser");
  const $chatBody = $("#chatB");
  const $msgForm = $(".chatWidget form").last();
  const $inputMsg = $("#txtChatMsg");

  let username = "Anonyme";

  // --- Définir un pseudo ---
  $formUser.submit(function (e) {
    e.preventDefault();
    if ($inputUser.val().trim() !== "") {
      username = $inputUser.val().trim();
      $inputUser.val("");
      addSystemMessage("👋 Bienvenue " + username + " !");
    }
  });

  // --- Envoi message ---
  $msgForm.submit(function (e) {
    e.preventDefault();
    const msg = $inputMsg.val().trim();
    if (msg !== "") {
      const data = {
        user: username,
        text: msg,
        time: new Date().toISOString(),
      };
      socket.emit("chat message", data); // envoi au serveur

      // afficher aussi localement
      addMessage(data, true);

      $inputMsg.val("");
    }
  });

  // --- Réception message ---
  socket.on("chat message", function (data) {
    addMessage(data, data.user === username);
  });

  // --- Affichage message normal ---
  function addMessage(data, isSelf) {
    const initial = data.user.charAt(0).toUpperCase();
    const avatarColor = stringToColor(data.user);

    const $wrapper = $("<div>")
      .addClass("msg-wrapper")
      .addClass(isSelf ? "self" : "other");

    const $avatar = $("<div>")
      .addClass("avatar")
      .css("background-color", avatarColor)
      .text(initial);

    // format heure:minute
    const time = data.time ? new Date(data.time) : new Date();
    const hh = String(time.getHours()).padStart(2, "0");
    const mm = String(time.getMinutes()).padStart(2, "0");

    const $msg = $("<div>")
      .addClass("msg")
      .addClass(isSelf ? "self" : "other").html(`
        <strong>${data.user}</strong><br>
        ${data.text}
        <div class="timestamp">${hh}:${mm}</div>
      `);

    if (isSelf) {
      $wrapper.append($msg).append($avatar);
    } else {
      $wrapper.append($avatar).append($msg);
    }

    $chatBody.append($wrapper);
    $chatBody.scrollTop($chatBody[0].scrollHeight);
  }

  // --- Affichage message système ---
  function addSystemMessage(text) {
    const $msg = $("<div>").addClass("msg system").text(text);
    $chatBody.append($msg);
    $chatBody.scrollTop($chatBody[0].scrollHeight);
  }

  // --- Génère une couleur unique à partir d'un pseudo ---
  function stringToColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    let color = "#";
    for (let i = 0; i < 3; i++) {
      const value = (hash >> (i * 8)) & 0xff;
      color += ("00" + value.toString(16)).substr(-2);
    }
    return color;
  }
});
