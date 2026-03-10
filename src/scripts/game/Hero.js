import * as PIXI from "pixi.js";
import * as Matter from 'matter-js';
import { App } from '../system/App';

export class Hero {
    constructor() {
        this.createSprite();
        this.createBody();
        this.update = this.update.bind(this);
        App.app.ticker.remove(this.update);
        // App.app.ticker.add(this.update);
        this.dy = App.config.hero.jumpSpeed;
        this.maxJumps = App.config.hero.maxJumps;
        this.jumpIndex = 0;
        this.score = 0;
    }

    createSprite() {
        this.sprite = new PIXI.AnimatedSprite([
            App.res("walk-alien1"),
            App.res("walk-alien2")
        ]);

        this.sprite.x = App.config.hero.position.x;
        this.sprite.y = App.config.hero.position.y;
        this.sprite.loop = true;
        this.sprite.animationSpeed = 0.1;
        this.sprite.play();
    }

    createBody() {
        this.body = Matter.Bodies.rectangle(this.sprite.x + this.sprite.width / 2, this.sprite.y + this.sprite.height / 2, this.sprite.width, this.sprite.height, {friction: 0});
        Matter.World.add(App.physics.world, this.body);
        this.body.gameHero = this;
    }

    update() {
        if (!this.sprite) return;

        this.sprite.x = this.body.position.x - this.sprite.width / 2;
        this.sprite.y = this.body.position.y - this.sprite.height / 2;
        if (this.sprite.y > window.innerHeight) {
            this.sprite.emit("die");
        }
    }

    startJump() {
        if (this.platform || this.jumpIndex < this.maxJumps) {
            ++this.jumpIndex;
            this.platform = null;
            Matter.Body.setVelocity(this.body, { x: 0, y: -this.dy });
        }
    }

    stayOnPlatform(platform) {
        this.platform = platform;
        this.jumpIndex = 0;
    }

    collectStar(star) {
        ++this.score;
        Matter.World.remove(App.physics.world, star.body);
        star.sprite.destroy();
        star.sprite = null;
        this.sprite.emit("score");
    }
    
    destroy() {
        // App.app.ticker.remove(this.update. this);
        Matter.World.remove(App.physics.world, this.body);
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
        
    }
}