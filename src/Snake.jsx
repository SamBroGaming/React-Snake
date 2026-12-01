
import { useState, useEffect, useRef } from "react";
import "./Snake.css";

const SIZE = 10;

function randomFood(snake) {
    const empty = [];

    for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
            if (!snake.some(segment =>
                segment.x === x &&
                segment.y === y
            )) {
                empty.push({ x, y });
            }
        }
    }

    if (empty.length === 0) {
        return null;
    }

    return empty[Math.floor(Math.random() * empty.length)];
}

function Snake() {
    const [snake, setSnake] = useState([
        { x: 5, y: 5 }
    ]);

    const [food, setFood] = useState({
        x: 7, y: 7
    });

    const [score, setScore] = useState(0);
    const [running, setRunning] = useState(false);
    const [gameOver, setGameOver] = useState(false);

    const direction = useRef({ x: 1, y: 0 });
    const turned = useRef(false);

    function startGame() {
        setSnake([{ x: 5, y: 5 }]);
        setFood({ x: 7, y: 7 });
        direction.current = { x: 1, y: 0 };
        turned.current = false;
        setScore(0);
        setGameOver(false);
        setRunning(true);
    }

    // Keyboard controls
    useEffect(() => {
        function handleKey(event) {
            if (!running) return;

            const directions = {
                ArrowUp: { x: 0, y: -1 },
                ArrowDown: { x: 0, y: 1 },
                ArrowLeft: { x: -1, y: 0 },
                ArrowRight: { x: 1, y: 0 }
            };

            const next = directions[event.key];

            if (!next) return;

            event.preventDefault();

            if (turned.current) return;

            if (
                next.x === -direction.current.x &&
                next.y === -direction.current.y
            ) {
                return;
            }

            direction.current = next;
            turned.current = true;
        }

        window.addEventListener("keydown", handleKey);

        return () => {
            window.removeEventListener("keydown", handleKey);
        };

    }, [running]);

    // Game loop
    useEffect(() => {
        if (!running) return;

        const timer = setTimeout(() => {
            const head = {
                x: snake[0].x + direction.current.x,
                y: snake[0].y + direction.current.y
            };

            turned.current = false;

            const eating =
                food !== null &&
                head.x === food.x &&
                head.y === food.y;

            const body = eating
                ? snake
                : snake.slice(0, -1);

            // Collision detection
            if (
                head.x < 0 ||
                head.x >= SIZE ||
                head.y < 0 ||
                head.y >= SIZE ||
                body.some(segment =>
                    segment.x === head.x &&
                    segment.y === head.y
                )
            ) {
                setRunning(false);
                setGameOver(true);
                return;
            }

            const newSnake = [head, ...snake];

            // Eating food
            if (eating) {
                setScore(score + 1);

                const nextFood = randomFood(newSnake);

                setFood(nextFood);

                if (nextFood === null) {
                    setRunning(false);
                }
            } else {
                newSnake.pop();
            }

            setSnake(newSnake);

        }, 250);

        return () => clearTimeout(timer);

    }, [snake, food, running, score]);

    // Display the game
    return (
        <div className="snake-game">
            <h1>Snake Game</h1>
            <p>Score: {score}</p>

            <div className="snake-board">
                {Array.from({ length: SIZE * SIZE }, (_, i) => {
                    const x = i % SIZE;
                    const y = Math.floor(i / SIZE);

                    const isSnake = snake.some(
                        segment => segment.x === x &&
                                   segment.y === y
                    );

                    const isFood =
                        food !== null &&
                        food.x === x &&
                        food.y === y;

                    let className = "cell";

                    if (isSnake) {
                        className += " snake-cell";
                    } else if (isFood) {
                        className += " food-cell";
                    }

                    return (
                        <div key={i} className={className} />
                    );
                })}
            </div>

            <button onClick={startGame}>
                Start / Restart
            </button>

            {gameOver && <h2>Game Over!</h2>}

            {snake.length === SIZE * SIZE && <h2>You Win!</h2>}

            <p>Use the arrow keys to move.</p>
        </div>
    );
}

export default Snake;
