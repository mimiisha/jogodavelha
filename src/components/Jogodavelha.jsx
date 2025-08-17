import { useState } from "react"

function JogoDaVelha() {
    const [board, setBoard] = useState(Array(9).fill(null))
    const [isXNext, setIsXNext] = useState(true)
    const [gameMode, setGameMode] = useState(null)
    const [difficulty, setDifficulty] = useState(null)
    const [showResult, setShowResult] = useState(false)

    const calculateWinner = (squares) => {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ]
        for (let line of lines) {
            const [a, b, c] = line
            if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
                return squares[a]
            }
        }
        return null
    }

    // Dificuldade Fácil: Movimento aleatório
    const makeAIMoveRandom = (board) => {
        const emptySquares = board
            .map((square, index) => (square === null ? index : null))
            .filter((val) => val !== null)
        if (emptySquares.length > 0) {
            const randomIndex = Math.floor(Math.random() * emptySquares.length)
            return emptySquares[randomIndex]
        }
        return null
    }

    // Dificuldade Média: Bloqueia jogadas ou vence
    const makeAIMoveMedium = (board) => {
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                const newBoard = [...board]
                newBoard[i] = "O"
                if (calculateWinner(newBoard)) return i
            }
        }
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                const newBoard = [...board]
                newBoard[i] = "X"
                if (calculateWinner(newBoard)) return i
            }
        }
        return makeAIMoveRandom(board)
    }

    // Dificuldade Difícil: Minimax (imbatível)
    const makeAIMoveHard = (board) => {
        const minimax = (currentBoard, isMaximizing) => {
            const winner = calculateWinner(currentBoard)
            if (winner === "O") return { score: 1 }
            if (winner === "X") return { score: -1 }
            if (!currentBoard.includes(null)) return { score: 0 }

            const moves = []
            for (let i = 0; i < 9; i++) {
                if (currentBoard[i] === null) {
                    const move = { index: i }
                    const newBoard = [...currentBoard]
                    newBoard[i] = isMaximizing ? "O" : "X"
                    const result = minimax(newBoard, !isMaximizing)
                    move.score = result.score
                    moves.push(move)
                }
            }

            let bestMove
            if (isMaximizing) {
                let bestScore = -Infinity
                for (let move of moves) {
                    if (move.score > bestScore) {
                        bestScore = move.score
                        bestMove = move
                    }
                }
            } else {
                let bestScore = Infinity
                for (let move of moves) {
                    if (move.score < bestScore) {
                        bestScore = move.score
                        bestMove = move
                    }
                }
            }
            return bestMove
        }
        return minimax(board, true).index
    }

    const handleClick = (index) => {
        if (board[index] || calculateWinner(board)) return

        const newBoard = [...board]
        newBoard[index] = isXNext ? "X" : "O"
        setBoard(newBoard)
        setIsXNext(!isXNext)

        if (calculateWinner(newBoard) || newBoard.every(square => square !== null)) {
            setShowResult(true)
            return
        }

        if (gameMode === "cpu" && !calculateWinner(newBoard)) {
            setTimeout(() => {
                let aiMove
                if (difficulty === "easy") aiMove = makeAIMoveRandom(newBoard)
                else if (difficulty === "medium") aiMove = makeAIMoveMedium(newBoard)
                else if (difficulty === "hard") aiMove = makeAIMoveHard(newBoard)

                if (aiMove !== null) {
                    const updatedBoard = [...newBoard]
                    updatedBoard[aiMove] = "O"
                    setBoard(updatedBoard)
                    setIsXNext(true)

                    if (calculateWinner(updatedBoard) || updatedBoard.every(square => square !== null)) {
                        setShowResult(true)
                    }
                }
            }, 500)
        }
    }

    if (showResult) {
        const winner = calculateWinner(board)
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
                <h1 className="text-4xl font-bold mb-8">
                    {winner ? `${winner} venceu!` : "Deu velha!"}
                </h1>
                <div className="flex flex-col items-center md:flex-row gap-4">
                    <button
                        onClick={() => {
                            setShowResult(false)
                            setBoard(Array(9).fill(null))
                            setIsXNext(true)
                        }}
                        className="px-6 py-3 bg-blue-500 text-white rounded-lg text-xl hover:bg-blue-600 hover:cursor-pointer"
                    >
                        Jogar Novamente
                    </button>
                    <button
                        onClick={() => {
                            setShowResult(false)
                            setGameMode(null)
                            setDifficulty(null)
                            setBoard(Array(9).fill(null))
                            setIsXNext(true)
                        }}
                        className="px-6 py-3 bg-gray-500 text-white rounded-lg text-xl hover:bg-gray-600 hover:cursor-pointer"
                    >
                        Voltar ao Menu
                    </button>
                </div>
            </div>
        )
    }

    if (!gameMode) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
                <h1 className="text-3xl font-bold mb-8">Jogo da Velha</h1>
                <div className="flex flex-col items-center md:flex-row gap-4">
                    <button
                        onClick={() => setGameMode("local")}
                        className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        2 Jogadores
                    </button>
                    <button
                        onClick={() => setGameMode("cpu")}
                        className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                    >
                        Vs. Máquina
                    </button>
                </div>
            </div>
        )
    }

    if (gameMode === "cpu" && !difficulty) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
                <h1 className="text-3xl font-bold mb-8">Escolha a Dificuldade</h1>
                <div className="flex flex-col gap-4">
                    <button
                        onClick={() => setDifficulty("easy")}
                        className="px-6 py-2 bg-gray-300 text-black rounded hover:bg-gray-400 hover:cursor-pointer"
                    >
                        Fácil
                    </button>
                    <button
                        onClick={() => setDifficulty("medium")}
                        className="px-6 py-2 bg-yellow-300 text-black rounded hover:bg-yellow-400 hover:cursor-pointer"
                    >
                        Médio
                    </button>
                    <button
                        onClick={() => setDifficulty("hard")}
                        className="px-6 py-2 bg-red-500 text-white rounded hover:bg-red-600 hover:cursor-pointer"
                    >
                        Difícil
                    </button>
                    <button
                        onClick={() => {
                            setGameMode(null)
                        }}
                        className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 hover:cursor-pointer"
                    >
                        Voltar
                    </button>
                </div>
            </div>
        )
    }

    const winner = calculateWinner(board)
    const status = winner
        ? `Vencedor: ${winner}`
        : board.every((square) => square !== null)
            ? "Empate!"
            : `Próximo jogador: ${isXNext ? "X" : "O"}`

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
            <h1 className="text-3xl font-bold mb-4">Jogo da Velha</h1>
            <p className="mb-4">{status}</p>
            <div className="grid grid-cols-3 gap-2 mb-6">
                {Array(9).fill(null).map((_, index) => (
                    <div key={index}>
                        <button
                            onClick={() => handleClick(index)}
                            className="w-16 h-16 rounded-2xl border border-gray-400 flex items-center justify-center text-3xl font-bold bg-white hover:bg-gray-100 hover:cursor-pointer"
                        >
                            {board[index]}
                        </button>
                    </div>
                ))}
            </div>
            <div className="flex flex-col items-center md:flex-row gap-4">
                <button
                    onClick={() => {
                        setBoard(Array(9).fill(null))
                        setIsXNext(true)
                    }}
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 hover:cursor-pointer"
                >
                    Reiniciar
                </button>
                <button
                    onClick={() => {
                        setGameMode(null)
                        setDifficulty(null)
                        setBoard(Array(9).fill(null))
                        setIsXNext(true)
                    }}
                    className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 hover:cursor-pointer"
                >
                    Voltar
                </button>
            </div>
        </div>
    )
}

export default JogoDaVelha