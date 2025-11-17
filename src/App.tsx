import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import DoodleJumpScene from './game/DoodleJumpScene'

const GAME_WIDTH = 360
const GAME_HEIGHT = 640

export default function App() {
  return (
    <div className="app-shell">
      <PhaserCanvas />
    </div>
  )
}

function PhaserCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const gameRef = useRef<Phaser.Game | null>(null)

  useEffect(() => {
    if (!containerRef.current || gameRef.current) {
      return
    }

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      parent: containerRef.current,
      backgroundColor: '#0a192f',
      scene: [DoodleJumpScene],
      pixelArt: true,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 800 }
        }
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_WIDTH,
        height: GAME_HEIGHT
      }
    })

    return () => {
      gameRef.current?.destroy(true)
      gameRef.current = null
    }
  }, [])

  return <div className="game-wrapper" ref={containerRef} />
}
