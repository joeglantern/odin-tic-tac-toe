// Draws the game. It only reads the game and passes on which square was chosen.
(() => {
  const PLACES = [
    "Top left", "Top middle", "Top right",
    "Middle left", "Centre", "Middle right",
    "Bottom left", "Bottom middle", "Bottom right",
  ];
  const PIECES = { tops: "bottle top", sticks: "sticks" };

  const find = (id) => document.getElementById(id);
  const names = find("names");
  const status = find("status");
  const statusPiece = status.querySelector("svg");
  const statusText = status.querySelector("span");

  const makePiece = (mark) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", `#${mark}`);
    svg.append(use);
    return svg;
  };

  // The nine buttons are made once and then updated, so the keyboard never loses its place.
  const squares = PLACES.map((place, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "square";
    button.addEventListener("click", () => choose(index));
    find("board").append(button);
    return button;
  });

  const draw = () => {
    const { state, squares: marks, player, winningSquares } = game.read();

    squares.forEach((button, index) => {
      const mark = marks[index];
      const shown = button.dataset.mark ?? null;
      if (mark !== shown) {
        button.replaceChildren(...(mark ? [makePiece(mark)] : []));
        if (mark) button.dataset.mark = mark;
        else delete button.dataset.mark;
        button.classList.toggle("drop", mark !== null);
      }
      button.setAttribute("aria-label", `${PLACES[index]}, ${mark ? PIECES[mark] : "empty"}`);
      button.setAttribute("aria-disabled", String(state !== "playing" || mark !== null));
      button.classList.toggle("won", winningSquares.includes(index));
      button.classList.toggle("faded", winningSquares.length > 0 && !winningSquares.includes(index));
    });

    names.hidden = state !== "waiting";
    find("playing").hidden = state === "waiting";
    find("hint").textContent = "";
    find("first").textContent = "";
    if (state === "waiting") return;

    const over = state !== "playing";
    status.classList.toggle("draw", state === "draw");
    statusPiece.toggleAttribute("hidden", !player);
    if (player) statusPiece.firstElementChild.setAttribute("href", `#${player.mark}`);
    statusText.textContent =
      state === "draw" ? "Nobody got three in a row" : state === "won" ? `${player.name} wins` : `${player.name}${/s$/i.test(player.name) ? "’" : "’s"} turn`;
    find("again").textContent = over ? "Play again" : "Start again";
    find("again").classList.toggle("main-button", over);
  };

  function choose(index) {
    const result = game.play(index);
    if (result === "placed") draw();
    else if (result === "taken") find("hint").textContent = "That square is taken.";
    else if (game.read().state === "waiting") {
      find("first").textContent = "Press Start to begin.";
      names.querySelector("button").focus();
    }
  }

  names.addEventListener("submit", (event) => {
    event.preventDefault();
    const read = (id, fallback) => find(id).value.trim().replace(/\s+/g, " ") || fallback;
    game.start(read("tops-name", "Bottle tops"), read("sticks-name", "Sticks"));
    draw();
    squares[0].focus({ preventScroll: true });
  });

  find("again").addEventListener("click", () => {
    game.playAgain();
    draw();
  });

  find("change").addEventListener("click", () => {
    game.stop();
    draw();
    find("tops-name").focus();
  });

  draw();
})();
