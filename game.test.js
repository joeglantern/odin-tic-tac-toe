const test = require("node:test");
const assert = require("node:assert");
const { game, gameboard } = require("./game.js");

const playAll = (...moves) => moves.map((move) => game.play(move));

test.beforeEach(() => game.start("Amina", "Brian"));

test("players take turns, tops first", () => {
  assert.equal(game.read().player.name, "Amina");
  game.play(4);
  assert.equal(game.read().player.name, "Brian");
  assert.equal(game.read().squares[4], "tops");
});

test("a taken square is refused and the turn stays", () => {
  assert.deepEqual(playAll(0, 0), ["placed", "taken"]);
  assert.equal(game.read().player.name, "Brian");
  assert.equal(game.read().squares[0], "tops");
});

test("a square that isn't on the board is refused", () => {
  for (const index of [9, -1, 1.5, "x", undefined]) assert.equal(game.play(index), "taken", String(index));
  assert.equal(gameboard.read().length, 9);
});

test("all eight lines win, for either player", () => {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const isLine = (squares) => lines.some((line) => line.every((i) => squares.includes(i)));
  for (const line of lines) {
    const others = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !line.includes(i));
    game.start("Amina", "Brian");
    playAll(line[0], others[0], line[1], others[1], line[2]);
    assert.equal(game.read().state, "won");
    assert.equal(game.read().player.name, "Amina");
    assert.deepEqual(game.read().winningSquares, line);

    const three = [others.slice(0, 3), [others[0], others[1], others[3]], [others[0], others[2], others[3]]].find((s) => !isLine(s));
    game.start("Amina", "Brian");
    playAll(three[0], line[0], three[1], line[1], three[2], line[2]);
    assert.equal(game.read().player.name, "Brian");
  }
});

test("a full board with no line is a draw", () => {
  playAll(0, 1, 2, 4, 3, 5, 7, 6, 8);
  assert.equal(game.read().state, "draw");
  assert.equal(game.read().player, null);
});

test("a win on the last square is a win, with both lines shown", () => {
  playAll(0, 1, 2, 3, 6, 5, 8, 7, 4);
  assert.equal(game.read().state, "won");
  assert.deepEqual(game.read().winningSquares.sort(), [0, 2, 4, 6, 8]);
});

test("nothing can be played after the end", () => {
  playAll(0, 3, 1, 4, 2);
  assert.equal(game.play(8), "not playing");
  assert.equal(game.read().squares[8], null);
});

test("the other player starts the next game, but not after a restart halfway", () => {
  game.play(0);
  game.playAgain();
  assert.equal(game.read().player.name, "Amina");
  playAll(0, 3, 1, 4, 2);
  game.playAgain();
  assert.equal(game.read().player.name, "Brian");
  assert.ok(game.read().squares.every((square) => square === null));
});

test("what read returns can't change the game", () => {
  game.read().squares[0] = "sticks";
  gameboard.read()[0] = "sticks";
  assert.equal(gameboard.read()[0], null);
});
