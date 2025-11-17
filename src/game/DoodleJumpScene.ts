import Phaser from 'phaser'

const GAME_WIDTH = 360

export default class DoodleJumpScene extends Phaser.Scene {
  private platforms!: Phaser.Physics.Arcade.Group
  private player!: Phaser.Physics.Arcade.Sprite
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private adKeys!: { A: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key }
  private scoreText!: Phaser.GameObjects.Text
  private score = 0
  private startY = 0
  private nextPlatformY = 0

  constructor() {
    super('doodle-jump')
  }

  preload() {
    const graphics = this.add.graphics()
    graphics.setVisible(false)

    graphics.fillStyle(0x7fc97f, 1)
    graphics.fillRoundedRect(0, 0, 90, 18, 8)
    graphics.lineStyle(2, 0x4b8b3b, 1)
    graphics.strokeRoundedRect(0, 0, 90, 18, 8)
    graphics.generateTexture('platform', 90, 18)
    graphics.clear()

    graphics.fillStyle(0xfdd835, 1)
    graphics.fillRoundedRect(0, 0, 34, 48, 10)
    graphics.lineStyle(4, 0xfff59d, 0.8)
    graphics.strokeRoundedRect(0, 0, 34, 48, 10)
    graphics.generateTexture('player', 34, 48)
    graphics.destroy()
  }

  create() {
    this.cameras.main.setBackgroundColor('#071324')
    this.add.rectangle(GAME_WIDTH / 2, 320, GAME_WIDTH, 640, 0x071324, 0.5).setScrollFactor(0)

    this.platforms = this.physics.add.group({ allowGravity: false, immovable: true })
    this.createInitialPlatforms()

    this.startY = 520
    this.player = this.physics.add.sprite(GAME_WIDTH / 2, this.startY, 'player')
    this.player.setBounce(0)
    this.player.setDepth(1)
    this.player.setCollideWorldBounds(false)

    const playerBody = this.player.body as Phaser.Physics.Arcade.Body
    playerBody.setSize(20, 42)
    playerBody.setOffset(7, 3)
    playerBody.checkCollision.up = false
    playerBody.checkCollision.left = false
    playerBody.checkCollision.right = false

    this.player.setVelocityY(-400)

    const keyboard = this.input.keyboard
    if (!keyboard) {
      throw new Error('Keyboard controls not available')
    }

    this.cursors = keyboard.createCursorKeys()
    this.adKeys = keyboard.addKeys({
      A: Phaser.Input.Keyboard.KeyCodes.A,
      D: Phaser.Input.Keyboard.KeyCodes.D
    }) as { A: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key }

    this.physics.add.collider(this.player, this.platforms, this.handlePlatformCollision, undefined, this)

    this.score = 0
    this.scoreText = this.add
      .text(12, 12, '0 m', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#8be9fd'
      })
      .setScrollFactor(0)
  }

  update() {
    const moveLeft = this.cursors.left?.isDown || this.adKeys.A.isDown
    const moveRight = this.cursors.right?.isDown || this.adKeys.D.isDown
    const horizontalSpeed = 220

    if (moveLeft) {
      this.player.setVelocityX(-horizontalSpeed)
    } else if (moveRight) {
      this.player.setVelocityX(horizontalSpeed)
    } else {
      this.player.setVelocityX(0)
    }

    if (this.player.x < -20) {
      this.player.x = GAME_WIDTH + 20
    } else if (this.player.x > GAME_WIDTH + 20) {
      this.player.x = -20
    }

    const cameraTop = this.cameras.main.scrollY
    const cameraThreshold = cameraTop + 200
    if (this.player.y < cameraThreshold) {
      this.cameras.main.scrollY = this.player.y - 200
    }

    const scrollY = this.cameras.main.scrollY
    this.cleanupPlatforms(scrollY)
    this.extendPlatforms(scrollY)

    const height = Math.max(0, Math.floor((this.startY - this.player.y) / 10))
    if (height > this.score) {
      this.score = height
      this.scoreText.setText(`${this.score} m`)
    }

    const bottomOfScreen = scrollY + this.scale.height
    if (this.player.y > bottomOfScreen + 50) {
      this.scene.restart()
    }
  }

  private createInitialPlatforms() {
    let y = 600
    while (y > -200) {
      const x = Phaser.Math.Between(40, GAME_WIDTH - 40)
      this.addPlatform(x, y)
      y -= Phaser.Math.Between(60, 100)
    }

    this.nextPlatformY = y
  }

  private extendPlatforms(scrollY: number) {
    const upperBound = scrollY - 200
    while (this.nextPlatformY > upperBound) {
      const x = Phaser.Math.Between(40, GAME_WIDTH - 40)
      this.addPlatform(x, this.nextPlatformY)
      this.nextPlatformY -= Phaser.Math.Between(60, 110)
    }
  }

  private cleanupPlatforms(scrollY: number) {
    const lowerBound = scrollY + this.scale.height + 150
    this.platforms.children.iterate((child) => {
      const platform = child as Phaser.Physics.Arcade.Sprite | undefined
      if (!platform) {
        return true
      }

      if (platform.y > lowerBound) {
        platform.destroy()
      }
      return true
    })
  }

  private addPlatform(x: number, y: number) {
    const platform = this.platforms.create(x, y, 'platform') as Phaser.Physics.Arcade.Sprite
    platform.setImmovable(true)
    const body = platform.body as Phaser.Physics.Arcade.Body
    body.setAllowGravity(false)
    body.checkCollision.down = false
    body.checkCollision.left = false
    body.checkCollision.right = false
    body.updateFromGameObject()
  }

  private handlePlatformCollision: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (obj1, obj2) => {
    const player = (obj1 === this.player ? obj1 : obj2) as Phaser.Physics.Arcade.Sprite
    if (player !== this.player) {
      return
    }

    const body = player.body as Phaser.Physics.Arcade.Body
    const isFalling = body.velocity.y >= 0
    const landing = body.blocked.down || body.touching.down

    if (isFalling && landing) {
      body.setVelocityY(-550)
    }
  }
}
