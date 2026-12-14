const createPlayer = (name, mark) => ({ name, mark });

const gameboard = (() => {
  const squares = Array(9).fill(null);

  const read = () => [...squares];
  const place = (index, mark) => {
    if (squares[index] !== null) return false; // also refuses an index that isn't on the board
    squares[index] = mark;
    return true;
  };
  const clear = () => squares.fill(null);

  return { read, place, clear };
})();

const game = (() => {
  const LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  let players = null;
  let first = 0;
  let turn = 0;
  let state = "waiting"; // waiting, playing, won or draw
  let winningSquares = [];

  const begin = () => {
    gameboard.clear();
    turn = first;
    winningSquares = [];
    state = "playing";
  };

  const start = (topsName, sticksName) => {
    players = [createPlayer(topsName, "tops"), createPlayer(sticksName, "sticks")];
    first = 0;
    begin();
  };

  // After a finished game, the other player goes first.
  const playAgain = () => {
    if (!players) return;
    if (state !== "playing") first = 1 - first;
    begin();
  };

  const stop = () => {
    gameboard.clear();
    winningSquares = [];
    state = "waiting";
  };

  // Returns "placed", "taken" or "not playing".
  const play = (index) => {
    if (state !== "playing") return "not playing";
    const { mark } = players[turn];
    if (!gameboard.place(index, mark)) return "taken";

    const squares = gameboard.read();
    winningSquares = [...new Set(LINES.filter((line) => line.every((i) => squares[i] === mark)).flat())];
    if (winningSquares.length > 0) state = "won";
    else if (squares.every(Boolean)) state = "draw";
    else turn = 1 - turn;
    return "placed";
  };

  // While playing, player is whose turn it is. After a win, player is the winner.
  const read = () => ({
    state,
    squares: gameboard.read(),
    player: state === "playing" || state === "won" ? players[turn] : null,
    winningSquares: [...winningSquares],
  });

  return { start, playAgain, stop, play, read };
})();

if (typeof module !== "undefined") module.exports = { game, gameboard };
