import { App } from "../system/App";
import { Scene } from "../system/Scene";
import { Background } from './Background';
import { Hero } from './Hero';
import { Platforms } from './Platforms';
import { LabelScore } from './LabelScore';
import * as Matter from 'matter-js';

export class Game extends Scene {
    create() {
        this.createBackground();
        this.createPlatforms();
        this.createHero();

        this.onCollisionStartHandler = this.onCollisionStart.bind(this);

        this.setEvents();
        this.createUI();
    }
    createBackground() {
        this.bg = new Background();
        this.container.addChild(this.bg.container);
    }
    update(dt) {
        this.bg.update(dt);
        this.platforms.update(dt);
    }

    createHero() {
        this.hero = new Hero();
        this.container.addChild(this.hero.sprite);
        this.container.interactive = true;
        this.container.on("pointerdown", () => {
            this.hero.startJump();
        });
        this.hero.sprite.once("die", () => {
            App.scenes.start("Game");
        });
    }

    createPlatforms() {
        this.platforms = new Platforms();
        this.container.addChild(this.platforms.container);
    }

    setEvents() {
        Matter.Events.on(App.physics, 'collisionStart', this.onCollisionStartHandler);
    }

    onCollisionStart(event) {
        const colliders = [event.pairs[0].bodyA, event.pairs[0].bodyB];
        const hero = colliders.find(body => body.gameHero);
        const platform = colliders.find(body => body.gamePlatform);
        const star = colliders.find(body => body.gameStar);

        if (hero && platform) {
            console.log(hero.gameHero, platform.gamePlatform)
            this.hero.stayOnPlatform(platform.gamePlatform);
        }

        if (hero && star) {
            this.hero.collectStar(star.gameStar);
        }
    }

    createUI() {
        this.labelScore = new LabelScore();
        this.container.addChild(this.labelScore);
        this.hero.sprite.on("score", () => {
            this.labelScore.renderScore(this.hero.score);
        });
    }

    destroy() {
        Matter.Events.off(App.physics, 'collisionStart', this.onCollisionStartHandler);
        App.app.ticker.remove(this.update, this);
        App.app.ticker.add(this.update, this);
        this.bg.destroy();
        this.hero.destroy();
        this.platforms.destroy();
        this.labelScore.destroy();
    }
}
