// Gallery Shooter
// Phaser game config

"use strict"

let config = {
    parent: 'phaser-game',
    type: Phaser.CANVAS,
    render: {
        pixelArt: true
    },
    width: 794,
    height: 794,
    scene: [ArrayBoom]
}

const game = new Phaser.Game(config);
