import * as PIXI from "pixi.js";
import { App } from "../system/App";
import { Platform } from "./Platform";

export class Platforms {
    constructor() {
        this.platforms = [];
        this.container = new PIXI.Container();
        this.ranges = App.config.platforms.ranges;
        this.createPlatform({
            rows: 4,
            cols: 6,
            x: 200
        });
    }

    get randomData() {
        let data = { rows: 0, cols: 0, x: 0 };

        const offset = this.ranges.offset.min + Math.round(Math.random() * (this.ranges.offset.max - this.ranges.offset.min));

        data.x = this.current.container.x + this.current.container.width + offset;
        data.cols = this.ranges.cols.min + Math.round(Math.random() * (this.ranges.cols.max - this.ranges.cols.min));
        data.rows = this.ranges.rows.min + Math.round(Math.random() * (this.ranges.rows.max - this.ranges.rows.min));

        return data;
    }

    createPlatform(data) {
        const platform = new Platform(data.rows, data.cols, data.x);
        this.container.addChild(platform.container);
        this.platforms.push(platform);
        this.current = platform;
    }

    update() {
        if (!this.current) return;
        const rightEdge = this.current.container.x + this.current.container.width;
        if (rightEdge < window.innerWidth + 200) {
            this.createPlatform(this.randomData);
        }
        this.platforms.forEach(platform => platform.move());

        this.platforms = this.platforms.filter(platform => {
            if (!platform.container) return false;
            if (platform.container.x + platform.width < -200 ) {
                platform.destroy();
                return false;
            }
            return true;
        });
        if (!this.current?.container && this.platforms.length > 0) {
            this.current = this.platforms[this.platforms.length - 1];
        };
    }

    destroy() {
        this.platforms.forEach(platform => platform.destroy());
        this.platforms = [];
        if (this.container) {
            this.container.destroy({children: true});
            this.container = null;
        }
    }
}