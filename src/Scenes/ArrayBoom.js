class ArrayBoom extends Phaser.Scene {
    constructor() {
        super("arrayBoom");

        this.my = { sprite: {}, text: {} };
    }

    preload() {
        this.load.setPath("./assets/");

        // Background
        this.load.image("spaceBackground", "space_background.png");

        // Player and player health
        this.load.image("playerShip", "PNG/playerShip1_red.png");
        this.load.image("heart", "PNG/UI/playerLife1_red.png");

        // Enemy ships
        this.load.image("normalEnemy", "PNG/Enemies/enemyRed1.png");
        this.load.image("tankEnemy", "PNG/Enemies/enemyBlack4.png");
        this.load.image("quickEnemy", "PNG/Enemies/enemyGreen2.png");
        this.load.image("bossEnemy", "PNG/Enemies/enemyBlue5.png");

        // Lasers
        this.load.image("playerLaser", "PNG/Lasers/laserBlue15.png");
        this.load.image("normalLaser", "PNG/Lasers/laserRed07.png");
        this.load.image("tankLaser", "PNG/Lasers/laserRed08.png");
        this.load.image("quickLaser", "PNG/Lasers/laserGreen05.png");
        this.load.image("bossLaser", "PNG/Lasers/laserBlue13.png");

        // Audio
        this.load.audio("backgroundMusic", "background.ogg");
        this.load.audio("playerShootSound", "impactMetal_light_002.ogg");
        this.load.audio("enemyShootSound", "impactMetal_light_004.ogg");
        this.load.audio("enemyDeathSound", "jingles_HIT13.ogg");

        // Font
        this.load.bitmapFont("rocketSquare", "KennyRocketSquare_0.png", "KennyRocketSquare.fnt");
    }

    create() {
        let my = this.my;

        // Scrolling starfield background
        my.sprite.background = this.add.tileSprite(
            0,
            0,
            game.config.width,
            game.config.height,
            "spaceBackground"
        );
        my.sprite.background.setOrigin(0, 0);

        // Key objects
        this.left = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.right = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.space = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        // Speeds in pixels/second
        this.playerSpeed = 330;
        this.playerLaserSpeed = 600;
        this.enemyLaserSpeed = 230;
        this.backgroundSpeed = 60;

        this.gameState = "title";

        this.backgroundMusic = this.sound.add("backgroundMusic", {
            loop: true,
            volume: 0.4
        });

        this.backgroundMusic.play();
        this.showTitleScreen();

        document.getElementById('description').innerHTML =
            '<h2>Gallery Shooter</h2><br>A: left // D: right // Space: shoot / start';
    }

    init_game() {
        let my = this.my;

        this.clearSprites();

        my.sprite.playerBullets = [];
        my.sprite.enemyBullets = [];
        my.sprite.enemies = [];
        my.sprite.hearts = [];

        this.playerHealth = 20;
        this.myScore = 0;
        this.waveNumber = 1;
        this.levelNumber = 1;

        this.playerShootCooldown = 0;
        this.waveStartTimer = 0;

        this.gameState = "playing";

        // Player ship
        my.sprite.player = this.add.sprite(game.config.width / 2, game.config.height - 70, "playerShip");
        my.sprite.player.setScale(0.8);

        // Score text
        my.text.score = this.add.bitmapText(20, 20, "rocketSquare", "Score: " + this.myScore, 24);
        my.text.wave = this.add.bitmapText(20, 52, "rocketSquare", "Level 1  Wave 1", 20);

        // Player health hearts: 2 rows, 10 columns
        let heartStartX = game.config.width - 330;
        let heartStartY = 20;
        let heartSpacingX = 32;
        let heartSpacingY = 30;

        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 10; col++) {
                let heart = this.add.sprite(
                    heartStartX + col * heartSpacingX,
                    heartStartY + row * heartSpacingY,
                    "heart"
                );
                heart.setScale(0.8);
                my.sprite.hearts.push(heart);
            }
        }

        this.startWave();
    }

    showTitleScreen() {
        let my = this.my;

        this.clearSprites();
        this.gameState = "title";

        my.text.title = this.add.bitmapText(
            game.config.width / 2,
            250,
            "rocketSquare",
            "STARLINE DEFENSE",
            42
        );
        my.text.title.setOrigin(0.5);

        my.text.start = this.add.bitmapText(
            game.config.width / 2,
            360,
            "rocketSquare",
            "PRESS SPACE TO START",
            28
        );
        my.text.start.setOrigin(0.5);

        my.text.controls = this.add.bitmapText(
            game.config.width / 2,
            430,
            "rocketSquare",
            "A / D: MOVE     SPACE: SHOOT",
            20
        );
        my.text.controls.setOrigin(0.5);
    }

    showGameOver() {
        let my = this.my;

        this.gameState = "gameover";

        this.destroyArray(my.sprite.enemies);
        this.destroyArray(my.sprite.playerBullets);
        this.destroyArray(my.sprite.enemyBullets);

        my.text.gameOver = this.add.bitmapText(
            game.config.width / 2,
            310,
            "rocketSquare",
            "GAME OVER",
            48
        );
        my.text.gameOver.setOrigin(0.5);

        my.text.finalScore = this.add.bitmapText(
            game.config.width / 2,
            375,
            "rocketSquare",
            "Final Score: " + this.myScore,
            28
        );
        my.text.finalScore.setOrigin(0.5);

        my.text.restart = this.add.bitmapText(
            game.config.width / 2,
            440,
            "rocketSquare",
            "PRESS SPACE TO RESTART",
            24
        );
        my.text.restart.setOrigin(0.5);
    }

    clearSprites() {
        let my = this.my;

        for (let groupName of ["playerBullets", "enemyBullets", "enemies", "hearts"]) {
            if (my.sprite[groupName]) {
                this.destroyArray(my.sprite[groupName]);
            }
            my.sprite[groupName] = [];
        }

        for (let name of ["player"]) {
            if (my.sprite[name]) {
                my.sprite[name].destroy();
                my.sprite[name] = null;
            }
        }

        for (let textName in my.text) {
            if (my.text[textName]) {
                my.text[textName].destroy();
            }
        }
        my.text = {};
    }

    destroyArray(arr) {
        for (let obj of arr) {
            if (obj) {
                obj.destroy();
            }
        }
        arr.length = 0;
    }

    startWave() {
        let my = this.my;

        if (my.text.message) {
            my.text.message.destroy();
            my.text.message = null;
        }

        this.waveNumberInLevel = ((this.waveNumber - 1) % 5) + 1;
        this.levelNumber = Math.floor((this.waveNumber - 1) / 5) + 1;

        my.text.wave.setText("Level " + this.levelNumber + "  Wave " + this.waveNumberInLevel);

        if (this.waveNumberInLevel == 5) {
            this.spawnBoss();
        } else {
            this.spawnRegularWave();
        }
    }

    spawnRegularWave() {
        // Normal grows by 1 every wave, plus more growth each level.
        let normalCount = 4 + (this.waveNumber - 1) + (this.levelNumber - 1);

        // Tank grows by 1 every wave.
        let tankCount = 1 + (this.waveNumber - 1);

        // Quick grows by 2 every other wave.
        let quickCount = 2 + (Math.floor((this.waveNumber - 1) / 2) * 2);

        let enemyList = [];

        for (let i = 0; i < normalCount; i++) {
            enemyList.push("normal");
        }
        for (let i = 0; i < tankCount; i++) {
            enemyList.push("tank");
        }
        for (let i = 0; i < quickCount; i++) {
            enemyList.push("quick");
        }

        Phaser.Utils.Array.Shuffle(enemyList);

        for (let i = 0; i < enemyList.length; i++) {
            this.createEnemy(enemyList[i], i, enemyList.length);
        }
    }

    createEnemy(enemyType, index, totalEnemies) {
        let my = this.my;

        let enemyData = this.getEnemyData(enemyType);
        let startX = Phaser.Math.Between(60, game.config.width - 60);
        let startY = -100 - (index * 35);
        let targetY = enemyData.rowY;
        let spacing = game.config.width / (totalEnemies + 1);
        let targetX = spacing * (index + 1);

        // Keep enemies from getting packed too close to the edges
        targetX = Phaser.Math.Clamp(targetX, 60, game.config.width - 60);

        let enemy = this.add.sprite(startX, startY, enemyData.sprite);
        enemy.setScale(enemyData.scale);

        enemy.enemyType = enemyType;
        enemy.health = enemyData.health;
        enemy.maxHealth = enemyData.health;
        enemy.scorePoints = enemyData.points;
        enemy.damage = enemyData.damage;
        enemy.shootDelay = enemyData.shootDelay;
        enemy.shootTimer = Phaser.Math.FloatBetween(0.5, enemy.shootDelay);
        enemy.speed = enemyData.speed;
        enemy.diveSpeed = enemyData.diveSpeed;
        enemy.canDive = enemyData.canDive;
        enemy.hasDivedAtHealth = {};
        enemy.mode = "entering";
        enemy.targetX = targetX;
        enemy.targetY = targetY;
        enemy.baseX = targetX;
        enemy.baseY = targetY;
        enemy.moveDirection = Phaser.Math.Between(0, 1) == 0 ? -1 : 1;
        enemy.diveReturnY = targetY;

        my.sprite.enemies.push(enemy);
    }

    getEnemyData(enemyType) {
        if (enemyType == "tank") {
            return {
                sprite: "tankEnemy",
                scale: 1.25,
                health: 10,
                points: 250,
                damage: 3,
                rowY: 120,
                speed: 55,
                diveSpeed: 0,
                shootDelay: 2.6,
                canDive: false
            };
        }

        if (enemyType == "quick") {
            return {
                sprite: "quickEnemy",
                scale: 0.5,
                health: 3,
                points: 250,
                damage: 1,
                rowY: 260,
                speed: 130,
                diveSpeed: 340,
                shootDelay: 0.7,
                canDive: true
            };
        }

        return {
            sprite: "normalEnemy",
            scale: 0.75,
            health: 5,
            points: 100,
            damage: 2,
            rowY: 190,
            speed: 80,
            diveSpeed: 150,
            shootDelay: 1.8,
            canDive: true
        };
    }

    spawnBoss() {
        let my = this.my;

        let boss = this.add.sprite(game.config.width / 2, -120, "bossEnemy");
        boss.setScale(2);

        boss.enemyType = "boss";
        boss.health = 45 + (this.levelNumber * 10);
        boss.maxHealth = boss.health;
        boss.scorePoints = 1000;
        boss.damage = 4;
        boss.mode = "entering";
        boss.targetX = game.config.width / 2;
        boss.targetY = 135;
        boss.baseX = game.config.width / 2;
        boss.baseY = 135;
        boss.speed = 100;
        boss.moveDirection = 1;

        boss.attackPattern = "sideSpray";
        boss.attackTimer = 0;
        boss.attackShotTimer = 0;
        boss.burstShotsLeft = 0;
        boss.burstTarget = "player";
        boss.burstMoveX = boss.baseX;
        boss.diveTargetY = game.config.height - 160;

        my.sprite.enemies.push(boss);
    }

    update(time, delta) {
        let my = this.my;
        let dt = delta / 1000;

        // Scroll background downward
        if (my.sprite.background) {
            my.sprite.background.tilePositionY -= this.backgroundSpeed * dt;
        }

        if (this.gameState == "title") {
            if (Phaser.Input.Keyboard.JustDown(this.space)) {
                this.init_game();
            }
            return;
        }

        if (this.gameState == "gameover") {
            if (Phaser.Input.Keyboard.JustDown(this.space)) {
                this.init_game();
            }
            return;
        }

        if (this.gameState == "betweenWaves") {
            this.waveStartTimer -= dt;
            if (this.waveStartTimer <= 0) {
                this.startWave();
                this.gameState = "playing";
            }
            return;
        }

        if (this.gameState != "playing") {
            return;
        }

        this.updatePlayer(dt);
        this.updateEnemies(dt);
        this.updateBullets(dt);
        this.checkCollisions();

        if (this.playerHealth <= 0) {
            this.showGameOver();
            return;
        }

        if (my.sprite.enemies.length == 0) {
            this.nextWave();
        }
    }

    updatePlayer(dt) {
        let my = this.my;

        // Player movement left
        if (this.left.isDown) {
            my.sprite.player.x -= this.playerSpeed * dt;
        }

        // Player movement right
        if (this.right.isDown) {
            my.sprite.player.x += this.playerSpeed * dt;
        }

        // Keep player on screen
        if (my.sprite.player.x < my.sprite.player.displayWidth / 2) {
            my.sprite.player.x = my.sprite.player.displayWidth / 2;
        }

        if (my.sprite.player.x > game.config.width - my.sprite.player.displayWidth / 2) {
            my.sprite.player.x = game.config.width - my.sprite.player.displayWidth / 2;
        }

        this.playerShootCooldown -= dt;

        // Player shoots blue laser
        if (this.space.isDown && this.playerShootCooldown <= 0) {
            let laser = this.add.sprite(
                my.sprite.player.x,
                my.sprite.player.y - my.sprite.player.displayHeight / 2,
                "playerLaser"
            );

            laser.damage = 1;
            my.sprite.playerBullets.push(laser);

            this.sound.play("playerShootSound", { volume: 0.4 });

            this.playerShootCooldown = 0.22;
        }
    }

    updateEnemies(dt) {
        let my = this.my;

        for (let enemy of my.sprite.enemies) {
            if (enemy.enemyType == "boss") {
                this.updateBoss(enemy, dt);
            } else {
                this.updateRegularEnemy(enemy, dt);
            }
        }
    }

    updateRegularEnemy(enemy, dt) {
        if (enemy.mode == "entering") {
            enemy.y += 160 * dt;

            let moveToward = enemy.targetX - enemy.x;
            enemy.x += moveToward * 1.5 * dt;

            if (enemy.y >= enemy.targetY) {
                enemy.y = enemy.targetY;
                enemy.x = enemy.targetX;
                enemy.mode = "side";
            }
        } else if (enemy.mode == "side") {
            enemy.x += enemy.moveDirection * enemy.speed * dt;

            if (enemy.x < 40) {
                enemy.x = 40;
                enemy.moveDirection = 1;
            }
            if (enemy.x > game.config.width - 40) {
                enemy.x = game.config.width - 40;
                enemy.moveDirection = -1;
            }

            // Small up/down motion so the enemies feel less static.
            enemy.y = enemy.baseY + Math.sin(enemy.x / 50) * 10;
        } else if (enemy.mode == "dive") {
            enemy.y += enemy.diveSpeed * dt;

            if (enemy.y > game.config.height + 80) {
                enemy.y = -80;
                enemy.x = enemy.baseX;
                enemy.mode = "returning";
            }
        } else if (enemy.mode == "returning") {
            enemy.y += 180 * dt;
            if (enemy.y >= enemy.baseY) {
                enemy.y = enemy.baseY;
                enemy.mode = "side";
            }
        }

        enemy.shootTimer -= dt;
        if (enemy.shootTimer <= 0 && enemy.y > 0 && enemy.mode != "entering" && enemy.mode != "returning") {
            this.enemyShoot(enemy, enemy.damage);
            enemy.shootTimer = enemy.shootDelay + Phaser.Math.FloatBetween(0, 0.9);
        }
    }

    updateBoss(boss, dt) {
        if (boss.mode == "entering") {
            boss.y += 130 * dt;
            if (boss.y >= boss.targetY) {
                boss.y = boss.targetY;
                boss.mode = "bossFight";
                boss.attackTimer = 0;
            }
            return;
        }

        if (boss.mode == "bossDive") {
            boss.y += 350 * dt;

            // If the boss misses the player, it should not do damage.
            // It only starts returning after it finishes the dive path.
            if (boss.y >= boss.diveTargetY) {
                boss.mode = "bossReturn";
            }
            return;
        }

        if (boss.mode == "bossReturn") {
            let dx = boss.baseX - boss.x;
            let dy = boss.baseY - boss.y;

            boss.x += dx * 2.8 * dt;
            boss.y += dy * 2.8 * dt;

            if (Math.abs(dx) < 4 && Math.abs(dy) < 4) {
                boss.x = boss.baseX;
                boss.y = boss.baseY;
                boss.mode = "bossFight";
                boss.attackPattern = "sideSpray";
                boss.attackTimer = 0;
            }
            return;
        }

        // Boss fight attack loop.
        boss.attackTimer += dt;
        boss.attackShotTimer -= dt;

        if (boss.attackPattern == "sideSpray") {
            boss.x += boss.moveDirection * 240 * dt;

            if (boss.x < boss.displayWidth / 2) {
                boss.x = boss.displayWidth / 2;
                boss.moveDirection = 1;
            }
            if (boss.x > game.config.width - boss.displayWidth / 2) {
                boss.x = game.config.width - boss.displayWidth / 2;
                boss.moveDirection = -1;
            }

            // 3 laser spray across the whole x-axis, not just around the boss.
            // Only shoot if boss is not too close to the edges
            let safeEdgeSpace = 220;

            if (
                boss.attackShotTimer <= 0 &&
                boss.x > safeEdgeSpace &&
                boss.x < game.config.width - safeEdgeSpace
            ) {
                this.enemyShoot(boss, 4, -80);
                this.enemyShoot(boss, 4, 0);
                this.enemyShoot(boss, 4, 80);
                boss.attackShotTimer = 0.1;
            }

            if (boss.attackTimer > 4) {
                boss.attackPattern = "burst";
                boss.attackTimer = 0;
                boss.burstShotsLeft = 6;       // player, middle, player, middle, player, middle
                boss.burstTarget = "player";
                boss.attackShotTimer = 0;
            }
        } else if (boss.attackPattern == "burst") {
            // Move to player's x, shoot a 4 laser spray, then move to middle and shoot.
            // Repeat this pattern 3 times.
            if (boss.burstTarget == "player") {
                boss.burstMoveX = this.my.sprite.player.x;
            } else {
                boss.burstMoveX = boss.baseX;
            }

            boss.x += (boss.burstMoveX - boss.x) * 4 * dt;

            if (Math.abs(boss.x - boss.burstMoveX) < 8 && boss.attackShotTimer <= 0 && boss.burstShotsLeft > 0) {
                boss.x = boss.burstMoveX;

                this.enemyShoot(boss, 4, -60);
                this.enemyShoot(boss, 4, -20);
                this.enemyShoot(boss, 4, 20);
                this.enemyShoot(boss, 4, 60);

                boss.burstShotsLeft--;
                boss.attackShotTimer = 0.45;

                if (boss.burstTarget == "player") {
                    boss.burstTarget = "middle";
                } else {
                    boss.burstTarget = "player";
                }
            }

            if (boss.burstShotsLeft <= 0 && boss.attackTimer > 4.0) {
                boss.attackPattern = "dive";
                boss.attackTimer = 0;
            }
        } else if (boss.attackPattern == "dive") {
            boss.x = this.my.sprite.player.x;
            boss.mode = "bossDive";
            boss.attackTimer = 0;
        }
    }

    enemyShootAtX(x, y, damage, speed, laserType = "bossLaser") {
        let my = this.my;

        let laser = this.add.sprite(x, y, laserType);
        laser.damage = damage;
        laser.speed = speed;

        my.sprite.enemyBullets.push(laser);
    }

    enemyShoot(enemy, damage, xOffset = 0) {
        let my = this.my;

        let laserType = "normalLaser";

        if (enemy.enemyType == "tank") {
            laserType = "tankLaser";
        }

        if (enemy.enemyType == "quick") {
            laserType = "quickLaser";
        }

        if (enemy.enemyType == "boss") {
            laserType = "bossLaser";
        }

        let laser = this.add.sprite(
            enemy.x + xOffset,
            enemy.y + enemy.displayHeight / 2,
            laserType
        );

        laser.damage = damage;
        laser.speed = this.enemyLaserSpeed;

        if (enemy.enemyType == "quick") {
            laser.speed = 400;
        }

        if (enemy.enemyType == "tank") {
            laser.speed = 190;
        }

        if (enemy.enemyType == "boss") {
            laser.speed = 330;
        }

        my.sprite.enemyBullets.push(laser);

        this.sound.play("enemyShootSound", { volume: 0.25 });
    }

    updateBullets(dt) {
        let my = this.my;

        // Move player lasers upward
        for (let laser of my.sprite.playerBullets) {
            laser.y -= this.playerLaserSpeed * dt;
        }

        // Move enemy lasers downward
        for (let laser of my.sprite.enemyBullets) {
            laser.y += laser.speed * dt;
        }

        // Remove player lasers once they go off screen
        my.sprite.playerBullets = my.sprite.playerBullets.filter((laser) => {
            if (laser.y < -laser.displayHeight) {
                laser.destroy();
                return false;
            }
            return true;
        });

        // Remove enemy lasers once they go off screen
        my.sprite.enemyBullets = my.sprite.enemyBullets.filter((laser) => {
            if (laser.y > game.config.height + laser.displayHeight) {
                laser.destroy();
                return false;
            }
            return true;
        });
    }

    checkCollisions() {
        let my = this.my;

        // Player bullets hitting enemies
        for (let laser of my.sprite.playerBullets) {
            for (let enemy of my.sprite.enemies) {
                if (laser.active && enemy.active && this.collides(laser, enemy)) {
                    laser.destroy();
                    laser.active = false;

                    enemy.health -= laser.damage;

                    this.checkDiveChance(enemy);

                    if (enemy.health <= 0) {
                        this.myScore += enemy.scorePoints;
                        this.updateScore();
                        this.sound.play("enemyDeathSound", { volume: 0.5 });
                        enemy.destroy();
                        enemy.active = false;
                    }
                }
            }
        }

        // Remove destroyed bullets and enemies from arrays
        my.sprite.playerBullets = my.sprite.playerBullets.filter((laser) => laser.active);
        my.sprite.enemies = my.sprite.enemies.filter((enemy) => enemy.active);

        // Enemy bullets hitting player
        for (let laser of my.sprite.enemyBullets) {
            if (laser.active && this.collides(laser, my.sprite.player)) {
                this.damagePlayer(laser.damage);
                laser.destroy();
                laser.active = false;
            }
        }

        my.sprite.enemyBullets = my.sprite.enemyBullets.filter((laser) => laser.active);

        // Enemy dive hitting player
        for (let enemy of my.sprite.enemies) {
            if (!enemy.active) {
                continue;
            }

            // Boss dive only damages the player if the boss actually overlaps the player.
            if (enemy.enemyType == "boss" && enemy.mode == "bossDive" && this.collides(enemy, my.sprite.player)) {
                this.damagePlayer(5);
                enemy.mode = "bossReturn";
            }

            if (enemy.enemyType != "boss" && enemy.mode == "dive" && this.collides(enemy, my.sprite.player)) {
                if (enemy.enemyType == "quick") {
                    this.damagePlayer(1);
                } else {
                    this.damagePlayer(2);
                }

                enemy.y = -80;
                enemy.x = enemy.baseX;
                enemy.mode = "returning";
            }
        }
    }

    checkDiveChance(enemy) {
        if (!enemy.canDive || enemy.mode != "side") {
            return;
        }

        let lostHealth = enemy.maxHealth - enemy.health;

        if (enemy.enemyType == "normal") {
            if (enemy.health == 3 && !enemy.hasDivedAtHealth[3]) {
                enemy.hasDivedAtHealth[3] = true;
                if (Math.random() < 0.50) {
                    enemy.mode = "dive";
                }
            }

            if (enemy.health <= 2 && !enemy.hasDivedAtHealth[2]) {
                enemy.hasDivedAtHealth[2] = true;
                if (Math.random() < 0.65) {
                    enemy.mode = "dive";
                }
            }
        }

        if (enemy.enemyType == "quick") {
            if ((lostHealth == 1 || lostHealth == 2) && !enemy.hasDivedAtHealth[lostHealth]) {
                enemy.hasDivedAtHealth[lostHealth] = true;
                if (Math.random() < 0.75) {
                    enemy.mode = "dive";
                }
            }
        }
    }

    damagePlayer(amount) {
        this.playerHealth -= amount;

        if (this.playerHealth < 0) {
            this.playerHealth = 0;
        }

        // Lose points by losing health.
        this.myScore -= amount * 25;
        if (this.myScore < 0) {
            this.myScore = 0;
        }

        this.updateScore();
        this.updateHearts();
    }

    updateScore() {
        this.my.text.score.setText("Score: " + this.myScore);
    }

    updateHearts() {
        for (let i = 0; i < this.my.sprite.hearts.length; i++) {
            this.my.sprite.hearts[i].visible = i < this.playerHealth;
        }
    }

    nextWave() {
        let my = this.my;

        this.gameState = "betweenWaves";
        this.waveNumber++;
        this.waveStartTimer = 2.0;

        my.text.message = this.add.bitmapText(
            game.config.width / 2,
            game.config.height / 2,
            "rocketSquare",
            "WAVE CLEAR\nNEXT WAVE SOON",
            28
        );
        my.text.message.setOrigin(0.5);
        my.text.message.setCenterAlign();
    }

    // Basic collision helper
    collides(a, b) {
        if (Math.abs(a.x - b.x) > (a.displayWidth / 2 + b.displayWidth / 2)) return false;
        if (Math.abs(a.y - b.y) > (a.displayHeight / 2 + b.displayHeight / 2)) return false;
        return true;
    }
}
