// Fait apparaître l’écran d’accueil
$(".fp").fadeIn(2000).css("display", "flex");

// Quand on clique sur Try It!
$(".fp-btn").click(function () {
  // Fait glisser l’accueil vers le haut
  $(".fp").animate({ top: "-100vh" }, 1000);

  // Affiche le canvas et le chat
  $("#canvas").fadeIn(1500).css("display", "block");
  $(".chatWidget").fadeIn(1500).css("display", "flex");
});
