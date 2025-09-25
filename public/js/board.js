// board.js
$(function () {
  const socket = io();
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  // --- Gestion taille responsive ---
  function resizeCanvas() {
    const saved = ctx.getImageData(0, 0, canvas.width, canvas.height);
    canvas.width = window.innerWidth - 50;
    canvas.height = window.innerHeight - 200;
    ctx.putImageData(saved, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  let drawing = false;
  let color = "#000000";
  let brushSize = 5;
  let currentTool = "pen"; // pen | eraser

  // --- Sélection pastilles couleurs ---
  $(".dot").on("click", function () {
    color = $(this).css("background-color");
    currentTool = "pen";
    setActiveTool($("#pen"));
  });

  // --- Color picker ---
  $("#colorPicker").on("input", function () {
    color = $(this).val();
    currentTool = "pen";
    setActiveTool($("#pen"));
  });

  // --- Taille pinceau ---
  $("#brushSize").on("change", function () {
    brushSize = parseInt($(this).val(), 10);
  });

  // --- Outils ---
  $("#pen").on("click", function () {
    currentTool = "pen";
    setActiveTool($(this));
  });

  $("#eraser").on("click", function () {
    currentTool = "eraser";
    setActiveTool($(this));
  });

  $("#clearBoard").on("click", function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    socket.emit("clear");
  });

  function setActiveTool($btn) {
    $(".tool-btn").removeClass("active");
    $btn.addClass("active");
  }

  // --- Fonction dessin ---
  function drawLine(x, y, col, size, emit) {
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.strokeStyle = col;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);

    if (emit) {
      socket.emit("draw", { x, y, color: col, size });
    }
  }

  // --- Souris ---
  canvas.addEventListener("mousedown", (e) => {
    drawing = true;
    drawLine(
      e.clientX - canvas.offsetLeft,
      e.clientY - canvas.offsetTop,
      currentTool === "eraser" ? "#ffffff" : color,
      brushSize,
      true
    );
  });

  canvas.addEventListener("mouseup", () => {
    drawing = false;
    ctx.beginPath();
  });

  canvas.addEventListener("mousemove", (e) => {
    if (!drawing) return;
    drawLine(
      e.clientX - canvas.offsetLeft,
      e.clientY - canvas.offsetTop,
      currentTool === "eraser" ? "#ffffff" : color,
      brushSize,
      true
    );
  });

  // --- Tactile ---
  canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    drawing = true;
    const touch = e.touches[0];
    drawLine(
      touch.clientX - canvas.offsetLeft,
      touch.clientY - canvas.offsetTop,
      currentTool === "eraser" ? "#ffffff" : color,
      brushSize,
      true
    );
  });

  canvas.addEventListener("touchend", (e) => {
    e.preventDefault();
    drawing = false;
    ctx.beginPath();
  });

  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (!drawing) return;
    const touch = e.touches[0];
    drawLine(
      touch.clientX - canvas.offsetLeft,
      touch.clientY - canvas.offsetTop,
      currentTool === "eraser" ? "#ffffff" : color,
      brushSize,
      true
    );
  });

  // --- Réception dessin ---
  socket.on("draw", (data) => {
    drawLine(data.x, data.y, data.color, data.size || 5, false);
  });

  // --- Réception clear ---
  socket.on("clear", function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });
});
